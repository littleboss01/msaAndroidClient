package com.msa.client;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.util.Locale;

public class MainActivity extends Activity {
    private static final int CAMERA_REQUEST_CODE = 1001;
    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        webView = new WebView(this);
        setContentView(webView);
        configureWebView();
        webView.loadUrl("file:///android_asset/index.html");
    }

    private void configureWebView() {
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");
        webView.setWebViewClient(new WebViewClient());
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest request) {
                request.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
            }
        });
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode == CAMERA_REQUEST_CODE && results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) {
            runJs("window.MobileNative && window.MobileNative.onCameraGranted && window.MobileNative.onCameraGranted()");
        }
    }

    private void runJs(String script) {
        webView.post(() -> webView.evaluateJavascript(script, null));
    }

    public class AndroidBridge {
        @JavascriptInterface
        public String getLanguage() {
            String lang = Locale.getDefault().getLanguage();
            if ("zh".equals(lang)) return "zh";
            if ("ms".equals(lang) || "may".equals(lang)) return "ms";
            return "en";
        }

        @JavascriptInterface
        public boolean hasCameraPermission() {
            return checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
        }

        @JavascriptInterface
        public void requestCamera() {
            if (hasCameraPermission()) {
                runJs("window.MobileNative && window.MobileNative.onCameraGranted && window.MobileNative.onCameraGranted()");
                return;
            }
            requestPermissions(new String[]{Manifest.permission.CAMERA}, CAMERA_REQUEST_CODE);
        }

        @JavascriptInterface
        public void openAppSettings() {
            Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.parse("package:" + getPackageName()));
            startActivity(intent);
        }
    }
}
