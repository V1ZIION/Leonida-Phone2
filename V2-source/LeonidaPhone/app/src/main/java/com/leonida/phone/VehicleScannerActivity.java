package com.leonida.phone;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.PorterDuff;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.activity.ComponentActivity;
import androidx.camera.core.CameraSelector;
import androidx.camera.core.ImageAnalysis;
import androidx.camera.core.ImageCapture;
import androidx.camera.core.ImageCaptureException;
import androidx.camera.core.Preview;
import androidx.camera.lifecycle.ProcessCameraProvider;
import androidx.camera.view.PreviewView;
import androidx.core.content.ContextCompat;

import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.label.ImageLabel;
import com.google.mlkit.vision.label.ImageLabeling;
import com.google.mlkit.vision.label.ImageLabeler;
import com.google.mlkit.vision.label.defaults.ImageLabelerOptions;

import org.json.JSONObject;

import java.io.InputStream;
import java.io.File;
import java.io.ByteArrayOutputStream;
import java.net.HttpURLConnection;
import android.util.Base64;
import java.net.URL;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

public class VehicleScannerActivity extends ComponentActivity {
    private PreviewView previewView;
    private TextView status;
    private ImageView logo;
    private Button scanButton;
    private ImageLabeler labeler;
    private ImageCapture imageCapture;
    private String serverUrl = "";
    private String accessCode = "";
    private ExecutorService cameraExecutor;
    private final AtomicBoolean processing = new AtomicBoolean(false);
    private volatile boolean carReady = false;
    private int consecutiveCarFrames = 0;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.BLACK);
        getWindow().setNavigationBarColor(Color.BLACK);
        cameraExecutor = Executors.newSingleThreadExecutor();
        serverUrl = getIntent().getStringExtra("vehicle_server_url");
        accessCode = getIntent().getStringExtra("vehicle_access_code");
        labeler = ImageLabeling.getClient(new ImageLabelerOptions.Builder().setConfidenceThreshold(0.65f).build());
        buildUi();
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
            startCamera();
        } else {
            requestPermissions(new String[]{Manifest.permission.CAMERA}, 74);
        }
        loadWainkLogo();
    }

    private void buildUi() {
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        previewView = new PreviewView(this);
        previewView.setScaleType(PreviewView.ScaleType.FILL_CENTER);
        root.addView(previewView, new FrameLayout.LayoutParams(-1, -1));

        LinearLayout centre = new LinearLayout(this);
        centre.setOrientation(LinearLayout.VERTICAL);
        centre.setGravity(Gravity.CENTER);
        logo = new ImageView(this);
        logo.setImageResource(android.R.drawable.ic_menu_search);
        logo.setScaleType(ImageView.ScaleType.FIT_CENTER);
        logo.setAlpha(0.38f);
        LinearLayout.LayoutParams logoParams = new LinearLayout.LayoutParams(150, 150);
        centre.addView(logo, logoParams);
        TextView logoText = new TextView(this);
        logoText.setText("WAiNK");
        logoText.setTextColor(0xCCFFFFFF);
        logoText.setTextSize(16);
        logoText.setLetterSpacing(0.24f);
        logoText.setGravity(Gravity.CENTER);
        centre.addView(logoText);
        FrameLayout.LayoutParams centreParams = new FrameLayout.LayoutParams(-2, -2, Gravity.CENTER);
        root.addView(centre, centreParams);

        LinearLayout bottom = new LinearLayout(this);
        bottom.setOrientation(LinearLayout.VERTICAL);
        bottom.setPadding(22, 18, 22, 24);
        bottom.setGravity(Gravity.CENTER);
        bottom.setBackgroundColor(0xCC090B12);
        status = new TextView(this);
        status.setText("Looking for a car…");
        status.setTextColor(Color.WHITE);
        status.setTextSize(14);
        status.setGravity(Gravity.CENTER);
        bottom.addView(status, new LinearLayout.LayoutParams(-1, -2));
        scanButton = new Button(this);
        scanButton.setText("SCAN VEHICLE");
        scanButton.setEnabled(false);
        scanButton.setAlpha(0.42f);
        scanButton.setOnClickListener(v -> finishScan());
        LinearLayout.LayoutParams buttonParams = new LinearLayout.LayoutParams(-1, -2);
        buttonParams.topMargin = 10;
        bottom.addView(scanButton, buttonParams);
        Button cancel = new Button(this);
        cancel.setText("CANCEL");
        cancel.setOnClickListener(v -> { setResult(RESULT_CANCELED); finish(); });
        bottom.addView(cancel, new LinearLayout.LayoutParams(-1, -2));
        FrameLayout.LayoutParams bottomParams = new FrameLayout.LayoutParams(-1, -2, Gravity.BOTTOM);
        root.addView(bottom, bottomParams);
        setContentView(root);
    }

    private void loadWainkLogo() {
        Executors.newSingleThreadExecutor().execute(() -> {
            try {
                URL url = new URL("https://six.mics.dev/explorer/assets/ui_art/phone_apps/blip_app_ai_assistant.webp");
                InputStream stream = url.openStream();
                Bitmap bitmap = BitmapFactory.decodeStream(stream);
                stream.close();
                if (bitmap != null) runOnUiThread(() -> {
                    logo.setImageBitmap(bitmap);
                    logo.setAlpha(carReady ? 0.95f : 0.38f);
                    if (carReady) logo.setColorFilter(0x88000000, PorterDuff.Mode.SRC_ATOP);
                });
            } catch (Exception ignored) { }
        });
    }

    private void startCamera() {
        final com.google.common.util.concurrent.ListenableFuture<ProcessCameraProvider> future =
            ProcessCameraProvider.getInstance(this);
        future.addListener(() -> {
            try {
                ProcessCameraProvider provider = future.get();
                Preview preview = new Preview.Builder().build();
                imageCapture = new ImageCapture.Builder().setCaptureMode(ImageCapture.CAPTURE_MODE_MINIMIZE_LATENCY).build();
                preview.setSurfaceProvider(previewView.getSurfaceProvider());
                ImageAnalysis analysis = new ImageAnalysis.Builder()
                    .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
                    .build();
                analysis.setAnalyzer(cameraExecutor, imageProxy -> {
                    if (!processing.compareAndSet(false, true)) { imageProxy.close(); return; }
                    android.media.Image mediaImage = imageProxy.getImage();
                    if (mediaImage == null) {
                        processing.set(false);
                        imageProxy.close();
                        return;
                    }
                    InputImage input = InputImage.fromMediaImage(mediaImage, imageProxy.getImageInfo().getRotationDegrees());
                    labeler.process(input)
                        .addOnSuccessListener(this::handleLabels)
                        .addOnFailureListener(error -> { })
                        .addOnCompleteListener(task -> {
                            imageProxy.close();
                            processing.set(false);
                        });
                });
                provider.unbindAll();
                provider.bindToLifecycle(this, CameraSelector.DEFAULT_BACK_CAMERA, preview, analysis, imageCapture);
            } catch (Exception error) {
                status.setText("Camera could not start. Check camera permission.");
            }
        }, ContextCompat.getMainExecutor(this));
    }

    private void handleLabels(List<ImageLabel> labels) {
        boolean foundCar = false;
        for (ImageLabel label : labels) {
            String value = label.getText().toLowerCase();
            if ((value.equals("car") || value.equals("automobile") || value.equals("sports car") || value.equals("motor car"))
                    && label.getConfidence() >= 0.70f) {
                foundCar = true;
                break;
            }
        }
        if (foundCar) consecutiveCarFrames = Math.min(consecutiveCarFrames + 1, 5);
        else consecutiveCarFrames = 0;
        boolean ready = consecutiveCarFrames >= 3;
        if (ready != carReady) {
            carReady = ready;
            runOnUiThread(() -> {
                scanButton.setEnabled(ready);
                scanButton.setAlpha(ready ? 1f : 0.42f);
                status.setText(ready ? "CAR DETECTED · READY TO SCAN" : "Looking for a car…");
                logo.setAlpha(ready ? 0.95f : 0.38f);
                if (ready) logo.setColorFilter(0x88000000, PorterDuff.Mode.SRC_ATOP);
                else logo.clearColorFilter();
            });
        }
    }

    private void finishScan() {
        if (!carReady || imageCapture == null) return;
        if (serverUrl == null || !serverUrl.startsWith("https://") || accessCode == null || accessCode.trim().isEmpty()) {
            status.setText("Add your AI server URL and access code in Settings first."); return;
        }
        scanButton.setEnabled(false); status.setText("Capturing vehicle…");
        File photo = new File(getCacheDir(), "waink_scan.jpg");
        ImageCapture.OutputFileOptions options = new ImageCapture.OutputFileOptions.Builder(photo).build();
        imageCapture.takePicture(options, cameraExecutor, new ImageCapture.OnImageSavedCallback() {
            @Override public void onImageSaved(ImageCapture.OutputFileResults output) {
                try {
                    Bitmap source = BitmapFactory.decodeFile(photo.getAbsolutePath());
                    if (source == null) throw new Exception("Image read failed");
                    int w = source.getWidth(), h = source.getHeight();
                    float scale = Math.min(1f, 1280f / Math.max(w, h));
                    Bitmap resized = Bitmap.createScaledBitmap(source, Math.round(w * scale), Math.round(h * scale), true);
                    ByteArrayOutputStream bytes = new ByteArrayOutputStream(); resized.compress(Bitmap.CompressFormat.JPEG, 78, bytes);
                    if (resized != source) resized.recycle(); source.recycle();
                    JSONObject body = new JSONObject(); body.put("image", Base64.encodeToString(bytes.toByteArray(), Base64.NO_WRAP));
                    runOnUiThread(() -> status.setText("Identifying make and model…"));
                    HttpURLConnection conn = (HttpURLConnection) new URL(serverUrl + "/api/vehicle-identify").openConnection();
                    conn.setRequestMethod("POST"); conn.setConnectTimeout(15000); conn.setReadTimeout(45000); conn.setDoOutput(true);
                    conn.setRequestProperty("Content-Type", "application/json"); conn.setRequestProperty("x-leonida-access-code", accessCode);
                    conn.getOutputStream().write(body.toString().getBytes("UTF-8"));
                    int code = conn.getResponseCode(); InputStream in = code >= 200 && code < 300 ? conn.getInputStream() : conn.getErrorStream();
                    ByteArrayOutputStream response = new ByteArrayOutputStream(); byte[] buffer = new byte[4096]; int n;
                    while ((n = in.read(buffer)) != -1) response.write(buffer, 0, n); in.close();
                    JSONObject result = new JSONObject(response.toString("UTF-8"));
                    if (code < 200 || code >= 300) throw new Exception(result.optString("error", "Recognition failed"));
                    result.put("detected", true); result.put("source", "online_vehicle_recognition");
                    Intent data = new Intent(); data.putExtra("vehicle_scan_result", result.toString()); setResult(RESULT_OK, data); conn.disconnect();
                    runOnUiThread(() -> finish());
                } catch (Exception error) { runOnUiThread(() -> { status.setText("Could not identify the car. Check your connection and try again."); scanButton.setEnabled(true); scanButton.setAlpha(1f); }); }
                finally { photo.delete(); }
            }
            @Override public void onError(ImageCaptureException error) { runOnUiThread(() -> { status.setText("Camera capture failed. Try again."); scanButton.setEnabled(true); scanButton.setAlpha(1f); }); }
        });
    }
    @Override public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode == 74 && results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) startCamera();
        else if (requestCode == 74) status.setText("Camera permission is required to scan vehicles.");
    }

    @Override protected void onDestroy() {
        if (cameraExecutor != null) cameraExecutor.shutdown();
        if (labeler != null) labeler.close();
        super.onDestroy();
    }
}
