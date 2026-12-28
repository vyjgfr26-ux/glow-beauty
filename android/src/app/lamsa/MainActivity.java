package app.lamsa;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START = "https://" + HOST + "/index.html";
    private static final int PICK_IMAGE = 100;
    private WebView web;
    private ValueCallback<Uri[]> pendingImage;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(255, 243, 247));
        getWindow().setNavigationBarColor(Color.rgb(255, 243, 247));
        getWindow().getDecorView().setSystemUiVisibility(0x2000 | (android.os.Build.VERSION.SDK_INT >= 26 ? 0x10 : 0));
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(255, 243, 247));
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        setContentView(web);

        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (!localOrigin(url)) return null;
                String path = url.getPath();
                if (path == null || path.contains("..") || !path.matches("/[A-Za-z0-9._/-]*")) return missing();
                if (path.equals("/")) path = "/index.html";
                String type = mime(path);
                if (type == null) return missing();
                try {
                    return new WebResourceResponse(type, type.equals("font/ttf") ? null : "UTF-8",
                        getAssets().open("site" + path, AssetManager.ACCESS_STREAMING));
                } catch (IOException e) {
                    return missing();
                }
            }

            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (localOrigin(url) && ("/index.html".equals(url.getPath()) || "/".equals(url.getPath()))) return false;
                if (request.isForMainFrame() && request.hasGesture() && "https".equals(url.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, url)); }
                    catch (ActivityNotFoundException ignored) { }
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (pendingImage != null) pendingImage.onReceiveValue(null);
                pendingImage = callback;
                Intent picker = new Intent(Intent.ACTION_GET_CONTENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE);
                try { startActivityForResult(picker, PICK_IMAGE); }
                catch (ActivityNotFoundException e) { pendingImage = null; callback.onReceiveValue(null); }
                return true;
            }
        });
        if (state == null || web.restoreState(state) == null) web.loadUrl(START);
    }

    private static boolean localOrigin(Uri url) {
        return "https".equals(url.getScheme()) && HOST.equals(url.getHost()) && url.getPort() == -1;
    }

    private static String mime(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".js")) return "application/javascript";
        if (path.endsWith(".ttf")) return "font/ttf";
        return null;
    }

    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", Collections.emptyMap(),
            new ByteArrayInputStream(new byte[0]));
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != PICK_IMAGE || pendingImage == null) return;
        ValueCallback<Uri[]> callback = pendingImage;
        pendingImage = null;
        Uri image = resultCode == RESULT_OK && data != null ? data.getData() : null;
        callback.onReceiveValue(image != null && "content".equals(image.getScheme()) ? new Uri[]{image} : null);
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        web.saveState(state);
        super.onSaveInstanceState(state);
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("(() => { if(typeof APP_DISTRIBUTION==='undefined')return false;"
            + "if(APP_DISTRIBUTION==='admin'&&(ADMIN.editing||ADMIN.confirm)){ADMIN.editing=null;ADMIN.confirm=null;renderAdmin();return true;}"
            + "if(APP_DISTRIBUTION==='store'){if(ui.sheet){closeSheet();return true;}if(ui.screen!=='home'){go('home');return true;}}return false;})()",
            result -> { if (!"true".equals(result)) super.onBackPressed(); });
    }
}
