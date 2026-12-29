#!/usr/bin/env bash
# Prumo Celular — põe o widget da tela inicial no projeto Android gerado (roda depois de "tauri android init").
set -euo pipefail
aqui="$(cd "$(dirname "$0")" && pwd)"
app="$aqui/../src-tauri/gen/android/app/src/main"
pacote="$app/java/br/prumo/celular"
mkdir -p "$pacote" "$app/res/layout" "$app/res/xml" "$app/res/drawable"
cp "$aqui/PrumoWidget.kt" "$aqui/PrumoSessao.kt" "$pacote/"
cp "$aqui/res/layout/"*.xml "$app/res/layout/"
cp "$aqui/res/xml/"*.xml "$app/res/xml/"
cp "$aqui/res/drawable/"*.xml "$app/res/drawable/"
man="$app/AndroidManifest.xml"
grep -q PrumoWidget "$man" || sed -i 's#</application>#    <receiver android:name=".PrumoWidget" android:exported="false" android:label="Prumo">\n            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>\n            <meta-data android:name="android.appwidget.provider" android:resource="@xml/prumo_widget_info" />\n        </receiver>\n    </application>#' "$man"
grep -n PrumoWidget "$man"

# Sessões do Arthur: faixa por cima dos outros apps (serviço + alarme + permissões)
# Reinício do celular / app atualizado: recria os alarmes das sessões (senão só voltavam ao abrir o app)
grep -q SessaoBoot "$man" || sed -i 's#</application>#    <receiver android:name=".SessaoBoot" android:exported="true">\n            <intent-filter>\n                <action android:name="android.intent.action.BOOT_COMPLETED" />\n                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />\n                <action android:name="android.intent.action.TIME_SET" />\n                <action android:name="android.intent.action.TIMEZONE_CHANGED" />\n            </intent-filter>\n        </receiver>\n    </application>#' "$man"
grep -q SessaoServico "$man" || sed -i 's#</application>#    <receiver android:name=".SessaoReceiver" android:exported="false" />\n        <service android:name=".SessaoServico" android:exported="false" android:foregroundServiceType="specialUse">\n            <property android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE" android:value="Lembrete visivel durante a sessao (nao entrar no quarto)" />\n        </service>\n    </application>#' "$man"
for perm in RECEIVE_BOOT_COMPLETED SYSTEM_ALERT_WINDOW FOREGROUND_SERVICE FOREGROUND_SERVICE_SPECIAL_USE USE_EXACT_ALARM SCHEDULE_EXACT_ALARM POST_NOTIFICATIONS; do
  grep -q "android.permission.$perm\"" "$man" || sed -i "s#<application#<uses-permission android:name=\"android.permission.$perm\" />\n    <application#" "$man"
done
# MainActivity: agenda as sessões ao abrir e ao sair do app
atv="$(grep -rl "class MainActivity" "$app/java")"
grep -q SessaoAgendador "$atv" || sed -i 's#class MainActivity : TauriActivity() {#class MainActivity : TauriActivity() {\n  override fun onResume() { super.onResume(); br.prumo.celular.SessaoAgendador.aoAbrir(this) }\n  override fun onPause() { super.onPause(); br.prumo.celular.SessaoAgendador.agendar(this) }#' "$atv"
grep -q SessaoAgendador "$atv" || sed -i 's#^class MainActivity : TauriActivity()[[:space:]]*$#class MainActivity : TauriActivity() {\n  override fun onResume() { super.onResume(); br.prumo.celular.SessaoAgendador.aoAbrir(this) }\n  override fun onPause() { super.onPause(); br.prumo.celular.SessaoAgendador.agendar(this) }\n}#' "$atv"
grep -q SessaoAgendador "$atv" || { echo "MainActivity não foi alterada"; cat "$atv"; exit 1; }
grep -n "Sessao\|permission" "$man" "$atv"
