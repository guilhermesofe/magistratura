#!/usr/bin/env bash
# Prumo Celular — põe o widget da tela inicial no projeto Android gerado (roda depois de "tauri android init").
set -euo pipefail
aqui="$(cd "$(dirname "$0")" && pwd)"
app="$aqui/../src-tauri/gen/android/app/src/main"
pacote="$app/java/br/prumo/celular"
mkdir -p "$pacote" "$app/res/layout" "$app/res/xml" "$app/res/drawable"
cp "$aqui/PrumoWidget.kt" "$pacote/"
cp "$aqui/res/layout/"*.xml "$app/res/layout/"
cp "$aqui/res/xml/"*.xml "$app/res/xml/"
cp "$aqui/res/drawable/"*.xml "$app/res/drawable/"
man="$app/AndroidManifest.xml"
grep -q PrumoWidget "$man" || sed -i 's#</application>#    <receiver android:name=".PrumoWidget" android:exported="false" android:label="Prumo">\n            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>\n            <meta-data android:name="android.appwidget.provider" android:resource="@xml/prumo_widget_info" />\n        </receiver>\n    </application>#' "$man"
grep -n PrumoWidget "$man"
