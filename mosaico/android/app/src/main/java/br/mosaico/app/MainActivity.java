package br.mosaico.app;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.view.View;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebStorage;
import android.webkit.WebView;
import android.widget.FrameLayout;

import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;

/**
 * App Android do Mosaico: mostra o mesmo index.html do PC numa WebView.
 * Modo "anônimo": nada fica salvo no aparelho (dados da WebView apagados ao sair),
 * não aparece nos apps recentes e bloqueia print/miniatura da tela.
 * Os mosaicos são guardados nos arquivos .mosaico.json (Exportar/Importar).
 */
public class MainActivity extends Activity {
    private static final int ESCOLHER = 1;
    private static final String INICIO = "https://appassets.androidplatform.net/assets/index.html";

    private WebView web;
    private FrameLayout raiz;
    private View telaCheia;
    private WebChromeClient.CustomViewCallback fimTelaCheia;
    private ValueCallback<Uri[]> retornoArquivos;
    private String pendente;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        // sem miniatura nos recentes e sem prints da tela
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE);
        apagarRastros();

        raiz = new FrameLayout(this);
        web = new WebView(this);
        raiz.addView(web);
        setContentView(raiz);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        s.setSaveFormData(false);

        final WebViewAssetLoader carregador = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        web.setWebViewClient(new WebViewClientCompat() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return carregador.shouldInterceptRequest(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (!r.isForMainFrame()) return false;
                Uri u = r.getUrl();
                if ("appassets.androidplatform.net".equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (retornoArquivos != null) retornoArquivos.onReceiveValue(null);
                retornoArquivos = cb;
                ArrayList<String> tipos = new ArrayList<>();
                for (String a : p.getAcceptTypes())
                    for (String t : a.split(","))
                        if (t.trim().contains("/")) tipos.add(t.trim());
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                // arquivo .json não tem tipo confiável no Android: nesse caso mostra tudo
                if (!tipos.isEmpty() && !tipos.contains("application/json"))
                    i.putExtra(Intent.EXTRA_MIME_TYPES, tipos.toArray(new String[0]));
                i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                try { startActivityForResult(Intent.createChooser(i, "Escolher"), ESCOLHER); }
                catch (Exception e) { retornoArquivos = null; return false; }
                return true;
            }

            @Override
            public void onShowCustomView(View view, CustomViewCallback cb) {
                telaCheia = view; fimTelaCheia = cb;
                raiz.addView(view, new FrameLayout.LayoutParams(-1, -1));
                web.setVisibility(View.GONE);
            }

            @Override
            public void onHideCustomView() {
                if (telaCheia != null) raiz.removeView(telaCheia);
                telaCheia = null;
                web.setVisibility(View.VISIBLE);
                if (fimTelaCheia != null) fimTelaCheia.onCustomViewHidden();
            }
        });

        web.addJavascriptInterface(new Ponte(), "AndroidApp");
        lerArquivoRecebido(getIntent());
        web.loadUrl(INICIO);
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        lerArquivoRecebido(i);
        web.evaluateJavascript("window.abrirPendente && abrirPendente()", null);
    }

    private void lerArquivoRecebido(Intent i) {
        if (i == null) return;
        Uri u = i.getData();
        if (u == null && Intent.ACTION_SEND.equals(i.getAction())) u = i.getParcelableExtra(Intent.EXTRA_STREAM);
        if (u == null) return;
        try (InputStream in = getContentResolver().openInputStream(u)) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            pendente = out.toString("UTF-8");
        } catch (Exception ignored) { }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != ESCOLHER || retornoArquivos == null) return;
        Uri[] r = null;
        if (res == RESULT_OK && data != null) {
            if (data.getClipData() != null) {
                int n = data.getClipData().getItemCount();
                r = new Uri[n];
                for (int k = 0; k < n; k++) r[k] = data.getClipData().getItemAt(k).getUri();
            } else if (data.getData() != null) {
                r = new Uri[]{data.getData()};
            }
        }
        retornoArquivos.onReceiveValue(r);
        retornoArquivos = null;
    }

    @Override
    public void onBackPressed() {
        if (telaCheia != null) { web.getWebChromeClient().onHideCustomView(); return; }
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (web != null) { web.clearHistory(); web.clearCache(true); web.destroy(); }
        apagarRastros();
        super.onDestroy();
    }

    /** apaga tudo o que a WebView guarda (como fechar uma aba anônima) */
    private void apagarRastros() {
        try {
            WebStorage.getInstance().deleteAllData();
            CookieManager.getInstance().removeAllCookies(null);
            CookieManager.getInstance().flush();
        } catch (Exception ignored) { }
    }

    /** funções chamadas pelo index.html */
    private class Ponte {
        @JavascriptInterface
        public String pegarPendente() {
            String p = pendente;
            pendente = null;
            return p;
        }

        @JavascriptInterface
        public String salvarArquivo(String nome, String texto) {
            byte[] bytes = texto.getBytes(StandardCharsets.UTF_8);
            try {
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Downloads.DISPLAY_NAME, nome);
                    v.put(MediaStore.Downloads.MIME_TYPE, "application/json");
                    v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(bytes); }
                    return "✅ Salvo em Downloads: " + nome;
                } else {
                    File f = new File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), nome);
                    try (FileOutputStream o = new FileOutputStream(f)) { o.write(bytes); }
                    return "✅ Salvo em: " + f.getAbsolutePath();
                }
            } catch (Exception e) {
                return "❌ Não consegui salvar: " + e.getMessage();
            }
        }
    }
}
