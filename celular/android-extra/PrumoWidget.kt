package br.prumo.celular

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.widget.RemoteViews
import org.json.JSONObject
import java.io.File
import java.util.Calendar

/** Widget da tela inicial: o próximo item da rotina e a aula do dia. Lê o arquivo que o app grava (prumo-widget.json). */
class PrumoWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        SessaoAgendador.agendar(context) // reforço: o widget atualiza sozinho de tempos em tempos
        val dados = ler(context)
        val (hora, titulo) = proximo(dados)
        for (id in ids) {
            val v = RemoteViews(context.packageName, R.layout.prumo_widget)
            v.setTextViewText(R.id.prumo_hora, hora)
            v.setTextViewText(R.id.prumo_titulo, titulo)
            v.setTextViewText(R.id.prumo_aula, dados?.optString("aula", "") ?: "Abra o Prumo uma vez")
            context.packageManager.getLaunchIntentForPackage(context.packageName)?.let {
                v.setOnClickPendingIntent(R.id.prumo_widget_raiz, PendingIntent.getActivity(context, 0, it, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
            }
            manager.updateAppWidget(id, v)
        }
    }

    private fun ler(context: Context): JSONObject? {
        val arq = context.dataDir.walkTopDown().maxDepth(4).firstOrNull { it.name == "prumo-widget.json" } ?: return null
        return try { JSONObject(File(arq.path).readText()) } catch (e: Exception) { null }
    }

    /** Próximo item (hoje ou nos próximos dias): dias 0 = domingo … 6 = sábado. */
    private fun proximo(d: JSONObject?): Pair<String, String> {
        val itens = d?.optJSONArray("itens") ?: return Pair("--:--", "Prumo")
        val agora = Calendar.getInstance()
        val agoraMin = agora.get(Calendar.HOUR_OF_DAY) * 60 + agora.get(Calendar.MINUTE)
        val hoje = agora.get(Calendar.DAY_OF_WEEK) - 1
        for (k in 0..7) {
            val dia = (hoje + k) % 7
            var melhor: Pair<Int, JSONObject>? = null
            for (i in 0 until itens.length()) {
                val it = itens.getJSONObject(i)
                val dias = it.getJSONArray("d")
                if ((0 until dias.length()).none { j -> dias.getInt(j) == dia }) continue
                val p = it.getString("h").split(":")
                val m = p[0].toInt() * 60 + p[1].toInt()
                if (k == 0 && m <= agoraMin) continue
                if (melhor == null || m < melhor.first) melhor = Pair(m, it)
            }
            melhor?.let { return Pair(it.second.getString("h"), it.second.getString("t")) }
        }
        return Pair("--:--", "Nada agendado")
    }
}
