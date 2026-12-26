package com.gtav.codes;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.ValueCallback;

public class MainActivity extends Activity {

    private WebView web;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().setStatusBarColor(Color.parseColor("#0b0b0d"));
        getWindow().setNavigationBarColor(Color.parseColor("#0b0b0d"));

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0b0b0d"));

        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setTextZoom(100);

        web.addJavascriptInterface(new Bridge(), "Android");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return openOutside(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return openOutside(Uri.parse(url));
            }
        });

        web.loadUrl("file:///android_asset/index.html");
        setContentView(web);
    }

    private boolean openOutside(Uri uri) {
        String scheme = uri.getScheme();
        if ("file".equals(scheme)) return false;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (Exception ignored) {
            // нет приложения для ссылки — остаёмся в приложении
        }
        return true;
    }

    @Override
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        // Спрашиваем страницу: меню, настройки и избранное закрываются внутри приложения.
        web.evaluateJavascript(
                "window.__androidBack ? window.__androidBack() : false",
                new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String handled) {
                        if (!"true".equals(handled)) finish();
                    }
                });
    }

    @Override
    protected void onPause() {
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
    }

    private class Bridge {
        /** Основной цвет Material You из системы (Android 12 и выше). */
        @JavascriptInterface
        public String systemColor() {
            int color = Color.parseColor("#4a7bd0");
            if (Build.VERSION.SDK_INT >= 31) {
                try {
                    color = getResources().getColor(android.R.color.system_accent1_200, getTheme());
                } catch (Exception ignored) {
                    // нет системного цвета – остаётся цвет по умолчанию
                }
            }
            return String.format("#%06x", 0xFFFFFF & color);
        }

        @JavascriptInterface
        public void copy(String text) {
            ClipboardManager manager =
                    (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            if (manager != null) {
                manager.setPrimaryClip(ClipData.newPlainText("code", text));
            }
        }
    }
}
