package com.leonida.phone;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.graphics.Color;

import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.ExistingWorkPolicy;
import androidx.work.OneTimeWorkRequest;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;

import org.json.JSONArray;

import java.util.concurrent.TimeUnit;

public class MainActivity extends Activity {
    private static final int FILE_CHOOSER_REQUEST = 41;
    private static final int VEHICLE_SCANNER_REQUEST = 73;
    private static final int NOTIFICATION_PERMISSION_REQUEST = 62;
    private static final String BACKGROUND_WORK_NAME = "leonida-character-messages";
    private WebView webView;
    private ValueCallback<Uri[]> fileCallback;

    @Override public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.rgb(16,17,26));
        getWindow().setNavigationBarColor(Color.rgb(9,10,16));
        createNotificationChannel();
        SharedPreferences prefs = getSharedPreferences(CharacterMessageWorker.PREFS, MODE_PRIVATE);
        boolean enabled = prefs.getBoolean("background_messages_enabled", true);
        if (enabled) scheduleBackgroundMessages();
        if (Build.VERSION.SDK_INT >= 33 &&
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTIFICATION_PERMISSION_REQUEST);
        }

        webView = new WebView(this);
        webView.setBackgroundColor(Color.rgb(9,10,16));
        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setAllowFileAccess(true);
        webView.getSettings().setMediaPlaybackRequiresUserGesture(true);
        webView.addJavascriptInterface(new PhoneBridge(), "LeonidaNative");
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("image/*");
                startActivityForResult(Intent.createChooser(intent, "Choose a photo"), FILE_CHOOSER_REQUEST);
                return true;
            }
        });
        webView.setWebViewClient(new WebViewClient());
        setContentView(webView);
        webView.loadUrl("file:///android_asset/index.html");
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) {
                NotificationChannel channel = new NotificationChannel(
                    CharacterMessageWorker.CHANNEL_ID,
                    "Character messages",
                    NotificationManager.IMPORTANCE_DEFAULT
                );
                channel.setDescription("Fictional messages from Leonida Phone characters");
                manager.createNotificationChannel(channel);
            }
        }
    }

    private void scheduleBackgroundMessages() {
        SharedPreferences prefs = getSharedPreferences(CharacterMessageWorker.PREFS, MODE_PRIVATE);
        if (!prefs.getBoolean("initial_message_scheduled", false)) {
            OneTimeWorkRequest firstMessage = new OneTimeWorkRequest.Builder(CharacterMessageWorker.class)
                .setInitialDelay(4, TimeUnit.MINUTES)
                .build();
            WorkManager.getInstance(this).enqueueUniqueWork(
                "leonida-first-character-message", ExistingWorkPolicy.KEEP, firstMessage
            );
            prefs.edit().putBoolean("initial_message_scheduled", true).apply();
        }
        PeriodicWorkRequest request = new PeriodicWorkRequest.Builder(
            CharacterMessageWorker.class, 30, TimeUnit.MINUTES
        ).build();
        WorkManager.getInstance(this).enqueueUniquePeriodicWork(
            BACKGROUND_WORK_NAME, ExistingPeriodicWorkPolicy.KEEP, request
        );
    }

    private void setBackgroundMessagesEnabled(boolean enabled) {
        getSharedPreferences(CharacterMessageWorker.PREFS, MODE_PRIVATE)
            .edit().putBoolean("background_messages_enabled", enabled).apply();
        if (enabled) {
            scheduleBackgroundMessages();
            if (Build.VERSION.SDK_INT >= 33 &&
                checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTIFICATION_PERMISSION_REQUEST);
            }
        } else {
            WorkManager.getInstance(this).cancelUniqueWork(BACKGROUND_WORK_NAME);
        }
    }

    public class PhoneBridge {
        @JavascriptInterface
        public void openVehicleScanner(String serverUrl, String accessCode) {
            runOnUiThread(() -> { Intent intent = new Intent(MainActivity.this, VehicleScannerActivity.class); intent.putExtra("vehicle_server_url", serverUrl); intent.putExtra("vehicle_access_code", accessCode); startActivityForResult(intent, VEHICLE_SCANNER_REQUEST); });
        }

        @JavascriptInterface
        public String takePendingMessages() {
            SharedPreferences prefs = getSharedPreferences(CharacterMessageWorker.PREFS, MODE_PRIVATE);
            String pending = prefs.getString("pending_messages", "[]");
            prefs.edit().putString("pending_messages", "[]").apply();
            try {
                new JSONArray(pending);
                return pending;
            } catch (Exception error) {
                return "[]";
            }
        }

        @JavascriptInterface
        public void setBackgroundMessagesEnabled(boolean enabled) {
            runOnUiThread(() -> MainActivity.this.setBackgroundMessagesEnabled(enabled));
        }

        @JavascriptInterface
        public boolean areBackgroundMessagesEnabled() {
            return getSharedPreferences(CharacterMessageWorker.PREFS, MODE_PRIVATE)
                .getBoolean("background_messages_enabled", true);
        }
    }

    @Override protected void onResume() {
        super.onResume();
        getSharedPreferences(CharacterMessageWorker.PREFS, MODE_PRIVATE)
            .edit().putBoolean("app_in_foreground", true).apply();
    }

    @Override protected void onStop() {
        getSharedPreferences(CharacterMessageWorker.PREFS, MODE_PRIVATE)
            .edit().putBoolean("app_in_foreground", false).apply();
        super.onStop();
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == VEHICLE_SCANNER_REQUEST) {
            if (resultCode == RESULT_OK && data != null) {
                String result = data.getStringExtra("vehicle_scan_result");
                if (result != null) webView.evaluateJavascript("window.onWainkVehicleScanResult && window.onWainkVehicleScanResult(" + org.json.JSONObject.quote(result) + ")", null);
            }
        }
        if (requestCode == FILE_CHOOSER_REQUEST && fileCallback != null) {
            Uri[] results = (resultCode == RESULT_OK && data != null && data.getData() != null)
                    ? new Uri[]{data.getData()} : null;
            fileCallback.onReceiveValue(results);
            fileCallback = null;
        }
    }

    @Override public void onBackPressed() {
        webView.evaluateJavascript("home()", null);
    }
}