package br.familia.spider;

import android.app.Activity;
import android.graphics.Color;
import android.media.AudioAttributes;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.View;
import android.view.WindowManager;
import android.content.Intent;
import android.net.Uri;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.webkit.WebViewAssetLoader;
import java.util.Locale;

/** The game, whole inside the app: it plays with no internet. */
public class Jogo extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> choosing;
    private Fala fala;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28)
            getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(24, 21, 47));
        setContentView(web);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        final WebViewAssetLoader.AssetsPathHandler assets = new WebViewAssetLoader.AssetsPathHandler(this);
        final WebViewAssetLoader files = new WebViewAssetLoader.Builder()
            .addPathHandler("/jogo/", path -> assets.handle("jogo/" + path)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return files.shouldInterceptRequest(request.getUrl());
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
        fala = new Fala();
        web.addJavascriptInterface(fala, "Voz");
        web.loadUrl("https://appassets.androidplatform.net/jogo/index.html?app=android");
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
        web.evaluateJavascript("dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}))", null);
    }

    @Override protected void onPause() { super.onPause(); fala.cala(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { fala.fecha(); super.onDestroy(); }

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
            web.post(() -> {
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
            runOnUiThread(() -> web.evaluateJavascript("window.vozFim&&vozFim(" + k + ")", null));
        }

        @Override public void onStart(String n) { }
        @Override public void onDone(String n) { fim(n); }
        @Override public void onError(String n) { fim(n); }
    }
}
