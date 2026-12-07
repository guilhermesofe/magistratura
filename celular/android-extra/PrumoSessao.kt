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
import android.net.Uri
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
 * Sessões do Arthur: uma faixa pequena e discreta por cima de todos os apps durante a sessão.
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
        sessoes(context).filter { it.second > agora }.take(20).forEachIndexed { i, (ini, fim) ->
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

    fun iniciar(context: Context, fim: Long) {
        if (fim <= System.currentTimeMillis()) return
        val i = Intent(context, SessaoServico::class.java).putExtra("fim", fim)
        try { if (Build.VERSION.SDK_INT >= 26) context.startForegroundService(i) else context.startService(i) } catch (e: Exception) { }
    }

    /** Ao abrir o app: agenda e, uma vez, pede a permissão "Aparecer sobre outros apps". */
    fun aoAbrir(context: Context) {
        agendar(context)
        val prefs = context.getSharedPreferences("prumo", Context.MODE_PRIVATE)
        if (Build.VERSION.SDK_INT >= 23 && !Settings.canDrawOverlays(context) && !prefs.getBoolean("pediu_sobrepor", false) && sessoes(context).isNotEmpty()) {
            prefs.edit().putBoolean("pediu_sobrepor", true).apply()
            try {
                context.startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + context.packageName)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            } catch (e: Exception) { }
        }
    }
}

class SessaoReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        SessaoAgendador.iniciar(context, intent.getLongExtra("fim", 0))
    }
}

class SessaoServico : Service() {
    private var faixa: View? = null
    private val relogio = Handler(Looper.getMainLooper())

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val fim = intent?.getLongExtra("fim", 0) ?: 0
        val c = Calendar.getInstance().apply { timeInMillis = fim }
        val ate = String.format("%02dh%02d", c.get(Calendar.HOUR_OF_DAY), c.get(Calendar.MINUTE))
        primeiroPlano(ate)
        mostrar("🚪  Sessão do Arthur até $ate · não entre no quarto")
        relogio.removeCallbacksAndMessages(null)
        relogio.postDelayed({ stopSelf() }, maxOf(1000L, fim - System.currentTimeMillis()))
        return START_NOT_STICKY
    }

    private fun primeiroPlano(ate: String) {
        val nm = getSystemService(NotificationManager::class.java)
        if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(NotificationChannel("sessao", "Sessão do Arthur", NotificationManager.IMPORTANCE_LOW))
        val abrir = packageManager.getLaunchIntentForPackage(packageName)?.let { PendingIntent.getActivity(this, 0, it, PendingIntent.FLAG_IMMUTABLE) }
        val n = (if (Build.VERSION.SDK_INT >= 26) Notification.Builder(this, "sessao") else @Suppress("DEPRECATION") Notification.Builder(this))
            .setSmallIcon(android.R.drawable.ic_lock_idle_lock)
            .setContentTitle("Sessão do Arthur até $ate")
            .setContentText("Não entre no quarto.")
            .setOngoing(true)
            .setContentIntent(abrir)
            .build()
        if (Build.VERSION.SDK_INT >= 34) startForeground(7099, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
        else startForeground(7099, n)
    }

    /** Pílula pequena no topo, abaixo da barra de status: vinho translúcido, texto branco de 12sp, não bloqueia toques. */
    private fun mostrar(texto: String) {
        if (Build.VERSION.SDK_INT >= 23 && !Settings.canDrawOverlays(this)) return
        val wm = getSystemService(WindowManager::class.java) ?: return
        faixa?.let { try { wm.removeView(it) } catch (e: Exception) { } }
        val dp = { v: Float -> TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, resources.displayMetrics).toInt() }
        val v = TextView(this).apply {
            text = texto
            setTextColor(0xFFFFFFFF.toInt())
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
            setPadding(dp(14f), dp(5f), dp(14f), dp(5f))
            background = GradientDrawable().apply { cornerRadius = dp(20f).toFloat(); setColor(0xD98E1F1F.toInt()) }
            elevation = dp(3f).toFloat()
        }
        val tipo = if (Build.VERSION.SDK_INT >= 26) WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY else @Suppress("DEPRECATION") WindowManager.LayoutParams.TYPE_PHONE
        val lp = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT, WindowManager.LayoutParams.WRAP_CONTENT, tipo,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT).apply { gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL; y = dp(30f) }
        try { wm.addView(v, lp); faixa = v } catch (e: Exception) { }
    }

    override fun onDestroy() {
        relogio.removeCallbacksAndMessages(null)
        faixa?.let { try { getSystemService(WindowManager::class.java)?.removeView(it) } catch (e: Exception) { } }
        faixa = null
        super.onDestroy()
    }
}
