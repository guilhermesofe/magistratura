package br.prumo.celular

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.provider.Settings
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.TextView
import org.json.JSONObject
import java.io.File
import java.util.Calendar

/**
 * Sessões do Arthur: faixa vermelha fixa por cima de todos os apps durante a sessão (mesmo com o Prumo fechado: alarme → serviço → janela).
 * As sessões vêm do prumo-widget.json ("sessoes": [{ini, fim}] em milissegundos), gravado pelo app.
 */
object SessaoAgendador {
    private fun sessoes(context: Context): List<Pair<Long, Long>> {
        val arq = context.dataDir.walkTopDown().maxDepth(4).firstOrNull { it.name == "prumo-widget.json" } ?: return emptyList()
        return try {
            val l = JSONObject(File(arq.path).readText()).optJSONArray("sessoes") ?: return emptyList()
            (0 until l.length()).map { Pair(l.getJSONObject(it).getLong("ini"), l.getJSONObject(it).getLong("fim")) }
        } catch (e: Exception) { emptyList() }
    }

    /** Agenda o início de cada sessão; se uma já está em andamento, mostra a faixa agora. */
    fun agendar(context: Context) {
        val am = context.getSystemService(AlarmManager::class.java) ?: return
        val agora = System.currentTimeMillis()
        sessoes(context).filter { it.second + FOLGA > agora }.take(20).forEachIndexed { i, (ini, fim) ->
            if (ini <= agora) { iniciar(context, fim); return@forEachIndexed }
            val pi = PendingIntent.getBroadcast(context, 7100 + i,
                Intent(context, SessaoReceiver::class.java).putExtra("fim", fim),
                PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
            try {
                if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, ini, pi)
                else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, ini, pi)
            } catch (e: Exception) { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, ini, pi) }
        }
    }

    /** Depois do fim a faixa fica amarela mais 15 min: a sessão pode atrasar. */
    const val FOLGA = 15 * 60_000L

    fun iniciar(context: Context, fim: Long) {
        if (fim + FOLGA <= System.currentTimeMillis()) return
        val i = Intent(context, SessaoServico::class.java).putExtra("fim", fim)
        try { if (Build.VERSION.SDK_INT >= 26) context.startForegroundService(i) else context.startService(i) } catch (e: Exception) { }
    }

    /** Ao abrir o app: agenda (a permissão "Aparecer sobre outros apps" o usuário liga à mão, uma vez). */
    fun aoAbrir(context: Context) = agendar(context)
}

/** Depois de reiniciar o celular (ou atualizar o app / mudar a hora), os alarmes se perdem: aqui eles voltam, mesmo com o Prumo fechado. */
class SessaoBoot : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) { SessaoAgendador.agendar(context) }
}

class SessaoReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        SessaoAgendador.iniciar(context, intent.getLongExtra("fim", 0))
    }
}

class SessaoServico : Service() {
    private var faixa: View? = null
    private val relogio = Handler(Looper.getMainLooper())
    private var fimAtual = 0L
    private var ultima: Triple<String, Int, Int>? = null
    /** A faixa não pode sumir enquanto vale: a cada 15 s confere se ela ainda está na tela e, se o sistema a tirou, põe de volta. */
    private val vigia = object : Runnable {
        override fun run() {
            val u = ultima
            if (u != null && faixa?.isAttachedToWindow != true) mostrar(u.first, u.second, u.third)
            relogio.postDelayed(this, 15_000)
        }
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val fim = intent?.getLongExtra("fim", 0) ?: 0
        fimAtual = fim
        val c = Calendar.getInstance().apply { timeInMillis = fim }
        val ate = String.format("%02dh%02d", c.get(Calendar.HOUR_OF_DAY), c.get(Calendar.MINUTE))
        relogio.removeCallbacksAndMessages(null)
        val agora = System.currentTimeMillis()
        if (agora < fim) {
            primeiroPlano("🚪 SESSÃO DO ARTHUR até $ate", "NÃO ENTRE NO QUARTO", 0xFFB3261E.toInt())
            mostrar("🚪 SESSÃO DO ARTHUR até $ate — NÃO ENTRE NO QUARTO", 0xFFB3261E.toInt(), 0xFFFFFFFF.toInt())
            relogio.postDelayed({ atraso(ate) }, maxOf(1000L, fim - agora))
        } else atraso(ate)
        relogio.postDelayed({ stopSelf() }, maxOf(1000L, fim + SessaoAgendador.FOLGA - agora))
        relogio.postDelayed(vigia, 15_000)
        return START_REDELIVER_INTENT // se o sistema matar o serviço, ele volta com o mesmo fim
    }

    /** Passou da hora: amarela por mais 15 min (a sessão pode ter atrasado). */
    private fun atraso(ate: String) {
        primeiroPlano("⚠️ Sessão do Arthur terminou às $ate", "Pode ter atrasado: confira antes de entrar no quarto", 0xFFF4C542.toInt())
        mostrar("⚠️ Sessão do Arthur terminou às $ate — pode ter atrasado: confira antes de entrar", 0xFFF4C542.toInt(), 0xFF3A2A00.toInt())
    }

    private fun primeiroPlano(titulo: String, texto: String, cor: Int) {
        val nm = getSystemService(NotificationManager::class.java)
        if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(NotificationChannel("sessao2", "Sessão do Arthur (aviso vermelho)", NotificationManager.IMPORTANCE_HIGH))
        val abrir = packageManager.getLaunchIntentForPackage(packageName)?.let { PendingIntent.getActivity(this, 0, it, PendingIntent.FLAG_IMMUTABLE) }
        val n = (if (Build.VERSION.SDK_INT >= 26) Notification.Builder(this, "sessao2") else @Suppress("DEPRECATION") Notification.Builder(this))
            .setSmallIcon(android.R.drawable.ic_lock_idle_lock)
            .setContentTitle(titulo)
            .setContentText(texto)
            .setColor(cor)
            .setOngoing(true)
            .setCategory(Notification.CATEGORY_ALARM)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setDeleteIntent(PendingIntent.getBroadcast(this, 7098, Intent(this, SessaoReceiver::class.java).putExtra("fim", fimAtual), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)) // dispensou a notificação (o Android 14 deixa): volta na hora
            .setContentIntent(abrir)
            .build()
        if (Build.VERSION.SDK_INT >= 34) startForeground(7099, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
        else startForeground(7099, n)
    }

    /** Faixa vermelha de ponta a ponta no alto da tela, por cima de todos os apps: fixa, vermelha, não bloqueia toques. */
    private fun mostrar(texto: String, fundo: Int, letra: Int) {
        if (Build.VERSION.SDK_INT >= 23 && !Settings.canDrawOverlays(this)) return
        ultima = Triple(texto, fundo, letra)
        val wm = getSystemService(WindowManager::class.java) ?: return
        faixa?.let { try { wm.removeView(it) } catch (e: Exception) { } }
        val dp = { v: Float -> TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, resources.displayMetrics).toInt() }
        val barra = resources.getIdentifier("status_bar_height", "dimen", "android").let { if (it > 0) resources.getDimensionPixelSize(it) else dp(24f) }
        val v = TextView(this).apply {
            text = texto
            gravity = Gravity.CENTER
            setTextColor(letra)
            setTypeface(typeface, android.graphics.Typeface.BOLD)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
            setPadding(dp(14f), barra + dp(6f), dp(14f), dp(8f))
            setBackgroundColor(fundo)
            elevation = dp(4f).toFloat()
        }
        val tipo = if (Build.VERSION.SDK_INT >= 26) WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY else @Suppress("DEPRECATION") WindowManager.LayoutParams.TYPE_PHONE
        val lp = WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT, tipo,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            PixelFormat.TRANSLUCENT).apply { gravity = Gravity.TOP or Gravity.START; y = 0 }
        try { wm.addView(v, lp); faixa = v } catch (e: Exception) { }
    }

    override fun onDestroy() {
        relogio.removeCallbacksAndMessages(null)
        faixa?.let { try { getSystemService(WindowManager::class.java)?.removeView(it) } catch (e: Exception) { } }
        faixa = null
        super.onDestroy()
    }
}
