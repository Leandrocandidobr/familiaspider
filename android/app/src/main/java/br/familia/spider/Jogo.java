package br.familia.spider;

import android.app.Activity;
import android.graphics.Color;
import android.graphics.Typeface;
import android.media.AudioAttributes;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.content.Intent;
import android.net.Uri;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import androidx.webkit.WebViewAssetLoader;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.Consumer;

/**
 * The game, whole inside the app: it plays with no internet. With it, each
 * opening first asks the site for a later version (Atualiza), so that whoever
 * has the app plays what was last published without installing it again.
 */
public class Jogo extends Activity {
    private static final String SITE = "https://leandrocandidobr.github.io/familiaspider/";
    private static final String APP = "https://github.com/Leandrocandidobr/familiaspider/releases/download/baixar/FamiliaSpider.apk";
    private static final String DENTRO = "appassets.androidplatform.net";
    private static final int FUNDO = Color.rgb(24, 21, 47), PAPEL = Color.rgb(255, 243, 220), SOL = Color.rgb(255, 204, 141), VIVO = Color.rgb(255, 83, 103);
    // How long an opening waits for the site to answer, and how often a game
    // left open asks again.
    private static final long ESPERA = 3000, DE_NOVO = 20 * 60000;

    private FrameLayout tela;
    private WebView web;
    private ValueCallback<Uri[]> choosing;
    private Fala fala;

    // One thing at a time about the versions, off the main thread.
    private final ExecutorService fila = Executors.newSingleThreadExecutor();
    private final Handler depois = new Handler(Looper.getMainLooper());
    private volatile Atualiza casa;
    private volatile boolean comecou, baixando;
    private volatile long feito, total, perguntou;
    private volatile String convite = "";
    private LinearLayout capa;
    private TextView diz, qual;
    private ProgressBar barra;
    private Button jogar;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        WindowManager.LayoutParams janela = getWindow().getAttributes();
        if (Build.VERSION.SDK_INT >= 28)
            janela.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        // Sixty even frames a second, where a faster screen would have the
        // phone run hot after more than it can draw.
        janela.preferredRefreshRate = 60f;
        getWindow().setAttributes(janela);
        tela = new FrameLayout(this);
        tela.setBackgroundColor(FUNDO);
        setContentView(tela);
        fala = new Fala();
        convite = convite(getIntent());
        monta();
        cobre();
        // Whatever becomes of the asking, the game opens.
        depois.postDelayed(() -> { if (!comecou && !baixando) fala("Procurando novidades…"); }, 700);
        depois.postDelayed(() -> { if (!baixando) comeca(); }, ESPERA);
        fila.execute(this::prepara);
    }

    // --- The version to play ----------------------------------------------------

    /** Off the main thread: what is here, then whether the site has something later. */
    private void prepara() {
        try {
            casa = new Atualiza(new File(getNoBackupFilesDir(), "atualiza"), c -> getAssets().open("jogo/" + c), SITE, BuildConfig.CASCA);
            atualiza();
        } catch (RuntimeException sem) { /* Then the version the app brought. */ }
        runOnUiThread(this::comeca);
    }

    /** Off the main thread: asks, and fetches what is new. */
    private void atualiza() {
        Atualiza a = casa;
        perguntou = SystemClock.elapsedRealtime();
        try {
            if (a.procura(2500)) {
                feito = total = 0;
                baixando = true;
                avisa();
                final long[] visto = new long[1];
                a.baixa((f, t) -> {
                    feito = f;
                    total = t;
                    long agora = SystemClock.elapsedRealtime();
                    synchronized (visto) { if (agora - visto[0] < 120 && f < t) return; visto[0] = agora; }
                    avisa();
                });
            }
        } catch (IOException | RuntimeException sem) {
            // No network, or cut half way: what is here is played, and the rest comes another time.
        } finally {
            baixando = false;
            avisa();
        }
    }

    /** How it goes, on the cover while it is there and to the page once it is open. */
    private void avisa() {
        runOnUiThread(() -> {
            if (capa != null && !comecou && baixando) {
                fala(total > 0 ? String.format(new Locale("pt", "BR"), "Atualizando o jogo: %.1f de %.1f MB", feito / 1e6, total / 1e6) : "Tem novidade! Atualizando o jogo…");
                barra.setVisibility(View.VISIBLE);
                barra.setIndeterminate(total <= 0);
                if (total > 0) barra.setProgress((int) (1000 * feito / total));
                jogar.setVisibility(View.VISIBLE);
                Atualiza a = casa;
                if (qual != null && a != null) qual.setText(quando("Versão nova: ", a.achada()));
            }
            if (comecou && web != null) web.evaluateJavascript("window.casaAviso&&casaAviso()", null);
        });
    }

    /** Opens the page, in the latest version that is whole here. */
    private void comeca() {
        if (comecou || web == null || isFinishing()) return;
        comecou = true;
        jogar.setVisibility(View.GONE);
        barra.setVisibility(View.GONE);
        diz(Atualiza::escolhe);
        mostra();
        web.loadUrl("https://" + DENTRO + "/jogo/index.html?app=android" + (convite.isEmpty() ? "" : "&" + convite));
        convite = "";
    }

    /** From the page: over to the version that is waiting. */
    private void recomeca() {
        if (casa == null || web == null) return;
        comecou = false;
        web.clearCache(true);
        cobre();
        comeca();
    }

    private void fala(String texto) { if (diz != null) diz.setText(texto); }

    /** A version's number is the second it was published: here as that day and time, after `antes`. */
    private static String quando(String antes, long n) {
        return n > 0 ? antes + new java.text.SimpleDateFormat("dd/MM · HH:mm", new Locale("pt", "BR")).format(new java.util.Date(n * 1000L)) : "";
    }

    /**
     * On the cover, below all: which version opens, while one comes the one
     * that is coming (avisa), and the first time a later one opens the cover
     * says the game has changed.
     */
    private void mostra() {
        Atualiza a = casa;
        long n = a == null ? 0 : a.numero();
        android.content.SharedPreferences visto = getPreferences(MODE_PRIVATE);
        long antes = visto.getLong("versao", 0);
        if (n > 0 && n != antes) visto.edit().putLong("versao", n).apply();
        fala(antes > 0 && n > antes ? "Jogo atualizado!" : "");
        if (qual != null) qual.setText(quando("Versão ", n));
    }
    /** Something for whoever keeps the versions, if there is one. Nothing it does may stop the game. */
    private void diz(Consumer<Atualiza> o) {
        Atualiza a = casa;
        if (a != null) try { o.accept(a); } catch (RuntimeException sem) { /* The page goes on. */ }
    }

    /** What is seen until the page paints, every line in the middle: the name, how the update goes, a way round it, and which version opens. */
    private void cobre() {
        descobre();
        float d = getResources().getDisplayMetrics().density;
        capa = new LinearLayout(this);
        capa.setOrientation(LinearLayout.VERTICAL);
        capa.setGravity(Gravity.CENTER);
        capa.setBackgroundColor(FUNDO);
        capa.setClickable(true);
        TextView nome = new TextView(this);
        nome.setText("Família Spider");
        nome.setTextColor(SOL);
        nome.setTextSize(36);
        nome.setTypeface(Typeface.create("sans-serif-condensed", Typeface.BOLD_ITALIC));
        nome.setGravity(Gravity.CENTER);
        diz = new TextView(this);
        diz.setTextColor(PAPEL);
        diz.setTextSize(17);
        diz.setGravity(Gravity.CENTER);
        diz.setMinLines(2);
        barra = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        barra.setMax(1000);
        barra.setProgressTintList(android.content.res.ColorStateList.valueOf(SOL));
        barra.setVisibility(View.GONE);
        jogar = new Button(this);
        jogar.setText("Jogar agora e atualizar depois");
        jogar.setAllCaps(false);
        jogar.setTextSize(17);
        jogar.setTextColor(FUNDO);
        jogar.setBackgroundTintList(android.content.res.ColorStateList.valueOf(VIVO));
        jogar.setVisibility(View.GONE);
        jogar.setOnClickListener(v -> comeca());
        qual = new TextView(this);
        qual.setTextColor(PAPEL);
        qual.setAlpha(.7f);
        qual.setTextSize(14);
        qual.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        p.setMargins(0, Math.round(10 * d), 0, Math.round(10 * d));
        capa.addView(nome);
        capa.addView(diz, p);
        capa.addView(barra, new LinearLayout.LayoutParams(Math.round(260 * d), ViewGroup.LayoutParams.WRAP_CONTENT));
        capa.addView(jogar, p);
        capa.addView(qual, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        tela.addView(capa, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    }
    private void descobre() {
        if (capa != null) tela.removeView(capa);
        capa = null;
    }

    // --- The page -------------------------------------------------------------------

    private void monta() {
        web = new WebView(this);
        web.setBackgroundColor(FUNDO);
        tela.addView(web, 0, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        final WebViewAssetLoader.AssetsPathHandler assets = new WebViewAssetLoader.AssetsPathHandler(this);
        final WebViewAssetLoader files = new WebViewAssetLoader.Builder()
            .addPathHandler("/jogo/", path -> assets.handle("jogo/" + (path.isEmpty() ? "index.html" : path))).build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                Atualiza a = casa;
                String c = u.getPath();
                if (a == null || !a.trocada() || !DENTRO.equals(u.getHost()) || c == null || !c.startsWith("/jogo/")) return files.shouldInterceptRequest(u);
                c = c.length() == 6 ? "index.html" : c.substring(6);
                InputStream i = null;
                try { i = a.abre(c); } catch (IOException sem) { /* Told as not there. */ }
                if (i == null) return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
                return new WebResourceResponse(Atualiza.tipo(c), null, i);
            }
            // What is not the game opens in its own app: a message, a page.
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (DENTRO.equals(request.getUrl().getHost())) return false;
                fora(new Intent(Intent.ACTION_VIEW, request.getUrl()));
                return true;
            }
            @Override
            public void onPageCommitVisible(WebView view, String url) { if (comecou) descobre(); }
            // The page's process, let go by a phone short of memory, would
            // take the whole app with it. The game opens again instead.
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                if (view != web) return true;
                tela.removeView(web);
                web.destroy();
                web = null;
                comecou = false;
                choosing = null;
                diz(Atualiza::falhou);
                cobre();
                fala("O celular ficou sem memória. Abrindo de novo…");
                depois.postDelayed(() -> { if (web == null && !isFinishing()) { monta(); comeca(); } }, 900);
                return true;
            }
        });
        // The family's own songs, picked from the phone.
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> found, FileChooserParams wanted) {
                if (choosing != null) choosing.onReceiveValue(null);
                choosing = found;
                Intent pick = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                pick.addCategory(Intent.CATEGORY_OPENABLE);
                pick.setType("audio/*");
                pick.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, wanted.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                try {
                    startActivityForResult(pick, 7);
                } catch (Exception none) {
                    choosing = null;
                    return false;
                }
                return true;
            }
        });
        web.addJavascriptInterface(fala, "Voz");
        web.addJavascriptInterface(new Casa(), "Casa");
    }

    private void fora(Intent o) {
        try { startActivity(o); } catch (RuntimeException ninguem) { /* No app for it. */ }
    }

    /** An invitation to a game, as the link that opened the app brings it. */
    private static String convite(Intent o) {
        Uri u = o == null || !Intent.ACTION_VIEW.equals(o.getAction()) ? null : o.getData();
        String q = u == null ? null : u.getEncodedQuery();
        return q != null && q.matches("[A-Za-z0-9=&_-]{1,120}") ? q : "";
    }

    /** What the page asks of the app, as window.Casa (src/atualiza.js). */
    private final class Casa {
        /** number of the version, whether a later one waits, whether there is a later app, whether one is coming, and how much of it is here. */
        @JavascriptInterface public String estado() {
            Atualiza a = casa;
            return a == null ? "" : a.numero() + " " + (a.pronta() ? 1 : 0) + " " + (a.appNovo() ? 1 : 0) + " " + (baixando ? 1 : 0) + " " + feito + " " + total + " " + BuildConfig.CASCA;
        }
        @JavascriptInterface public void procura() { if (!baixando && casa != null) fila.execute(Jogo.this::atualiza); }
        @JavascriptInterface public void troca() { runOnUiThread(() -> { if (casa != null && casa.pronta()) recomeca(); }); }
        // How the opening goes. A version whose page never gets as far as
        // comecou, or says falhou, a few times over is given up for the one before.
        @JavascriptInterface public void comecou() { fila.execute(() -> diz(Atualiza::perdoa)); }
        @JavascriptInterface public void falhou() { fila.execute(() -> diz(Atualiza::falhou)); }
        @JavascriptInterface public void roda() { fila.execute(() -> diz(Atualiza::confirma)); }
        @JavascriptInterface public void baixaApp() { runOnUiThread(() -> fora(new Intent(Intent.ACTION_VIEW, Uri.parse(APP)))); }
        /** The phone's own way to send something: WhatsApp and the others. */
        @JavascriptInterface public void manda(String texto) {
            if (texto == null || texto.isEmpty() || texto.length() > 2000) return;
            Intent o = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, texto);
            runOnUiThread(() -> fora(Intent.createChooser(o, "Chamar alguém")));
        }
    }

    @Override
    protected void onNewIntent(Intent o) {
        super.onNewIntent(o);
        String q = convite(o);
        if (q.isEmpty()) return;
        if (comecou && web != null) web.evaluateJavascript("window.casaConvite&&casaConvite('" + q + "')", null);
        else convite = q;
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != 7 || choosing == null) return;
        Uri[] files = null;
        if (result == RESULT_OK && data != null) {
            if (data.getClipData() != null) {
                files = new Uri[data.getClipData().getItemCount()];
                for (int i = 0; i < files.length; i++) files[i] = data.getClipData().getItemAt(i).getUri();
            } else if (data.getData() != null) files = new Uri[] {data.getData()};
        }
        choosing.onReceiveValue(files);
        choosing = null;
    }

    @Override
    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    // Back is the game's own pause.
    @Override
    public void onBackPressed() {
        if (web != null) web.evaluateJavascript("dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}))", null);
    }

    @Override protected void onPause() { super.onPause(); fala.cala(); if (web != null) web.onPause(); }
    @Override protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
        if (comecou && casa != null && !baixando && SystemClock.elapsedRealtime() - perguntou > DE_NOVO) fila.execute(this::atualiza);
    }
    @Override protected void onDestroy() { fala.fecha(); fila.shutdown(); super.onDestroy(); }

    /**
     * What is said over the radio, aloud, for whoever cannot read yet: the
     * telephone's own voice, in Portuguese. The page asks for it as window.Voz
     * and is told by vozFim(n) when a line is over.
     */
    private final class Fala extends UtteranceProgressListener implements TextToSpeech.OnInitListener {
        private volatile TextToSpeech motor;
        private volatile boolean pronta;

        Fala() { motor = new TextToSpeech(Jogo.this, this); }

        @Override public void onInit(int status) {
            // On the main thread, once the engine is there; posted, so that the field is set.
            depois.post(() -> {
                TextToSpeech m = motor;
                if (status != TextToSpeech.SUCCESS || m == null) return;
                if (m.setLanguage(new Locale("pt", "BR")) < TextToSpeech.LANG_AVAILABLE) return;
                m.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
                m.setOnUtteranceProgressListener(this);
                pronta = true;
            });
        }

        @JavascriptInterface public boolean tem() { return pronta; }

        @JavascriptInterface public void fala(String texto, float tom, float passo, int n) {
            TextToSpeech m = motor;
            if (!pronta || m == null || texto == null) { fim(String.valueOf(n)); return; }
            m.setPitch(Math.max(.3f, Math.min(2f, tom)));
            m.setSpeechRate(Math.max(.5f, Math.min(1.8f, passo)));
            String dito = texto.length() > 400 ? texto.substring(0, 400) : texto;
            if (m.speak(dito, TextToSpeech.QUEUE_FLUSH, null, String.valueOf(n)) != TextToSpeech.SUCCESS) fim(String.valueOf(n));
        }

        @JavascriptInterface public void cala() { TextToSpeech m = motor; if (pronta && m != null) m.stop(); }

        void fecha() { pronta = false; TextToSpeech m = motor; motor = null; if (m != null) m.shutdown(); }

        private void fim(String n) {
            final int k;
            try { k = Integer.parseInt(n); } catch (NumberFormatException none) { return; }
            runOnUiThread(() -> { if (web != null) web.evaluateJavascript("window.vozFim&&vozFim(" + k + ")", null); });
        }

        @Override public void onStart(String n) { }
        @Override public void onDone(String n) { fim(n); }
        @Override public void onError(String n) { fim(n); }
    }
}
