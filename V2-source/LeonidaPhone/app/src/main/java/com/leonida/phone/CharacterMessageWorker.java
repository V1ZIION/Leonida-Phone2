package com.leonida.phone;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

import androidx.work.Worker;
import androidx.work.WorkerParameters;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.Random;

public class CharacterMessageWorker extends Worker {
    public static final String PREFS = "leonida_phone";
    public static final String CHANNEL_ID = "character_messages";
    private static final String[] NAMES = {
        "Jason Duval", "Lucia Caminos", "Cal Hampton", "Brian Heder",
        "Boobie Ike", "Dre’Quan Priest", "Real Dimez", "Raul Bautista"
    };
    private static final String[][] MESSAGES = {
        {"You around later?", "Found something worth checking out.", "Vice City is busy tonight."},
        {"You still coming by?", "I just got back. Call me when you can.", "This city never slows down."},
        {"You seen the forecast?", "Got a weird feeling about tonight.", "Send me a pin when you are free."},
        {"Need to talk business soon.", "The marina is looking good today."},
        {"Got a minute? There might be an opportunity.", "Keep your eyes open out there."},
        {"Studio is sounding good tonight.", "I have something new for you to hear."},
        {"We just posted something. Go check the feed.", "Vice City, you already know!"},
        {"Stay sharp. Things are moving.", "We should catch up soon."}
    };

    public CharacterMessageWorker(Context context, WorkerParameters params) {
        super(context, params);
    }

    @Override
    public Result doWork() {
        Context context = getApplicationContext();
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (!prefs.getBoolean("background_messages_enabled", true)) return Result.success();

        Random random = new Random();
        int person = random.nextInt(NAMES.length);
        String name = NAMES[person];
        boolean isCall = random.nextInt(5) == 0;
        String message = isCall ? "Tap to answer your incoming call." : MESSAGES[person][random.nextInt(MESSAGES[person].length)];
        long now = System.currentTimeMillis();

        try {
            JSONArray pending = new JSONArray(prefs.getString("pending_messages", "[]"));
            JSONObject item = new JSONObject();
            item.put("name", name);
            item.put("text", message);
            item.put("type", isCall ? "call" : "message");
            item.put("time", now);
            pending.put(item);
            while (pending.length() > 20) pending.remove(0);
            prefs.edit().putString("pending_messages", pending.toString()).apply();
        } catch (JSONException ignored) { }

        long lastActive = prefs.getLong("last_active_ms", 0L);
        if (now - lastActive < 120000L) return Result.success();

        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return Result.success();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID, "Character messages", NotificationManager.IMPORTANCE_DEFAULT
            );
            channel.setDescription("Fictional messages from Leonida Phone characters");
            manager.createNotificationChannel(channel);
        }

        if (Build.VERSION.SDK_INT >= 33 &&
            context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            return Result.success();
        }

        Intent launch = new Intent(context, MainActivity.class);
        launch.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
            context, 7001, launch,
            PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0)
        );

        Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
            ? new Notification.Builder(context, CHANNEL_ID)
            : new Notification.Builder(context);
        Notification notification = builder
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle(isCall ? name + " is calling" : name + " · WhatUp")
            .setContentText(isCall ? "Incoming call · Tap to answer" : message)
            .setStyle(new Notification.BigTextStyle().bigText(isCall ? "Incoming call · Tap to answer" : message))
            .setContentIntent(pendingIntent)
            .setAutoCancel(true)
            .setCategory(isCall ? Notification.CATEGORY_CALL : Notification.CATEGORY_MESSAGE)
            .setVisibility(Notification.VISIBILITY_PRIVATE)
            .build();

        manager.notify((int) (now & 0x7fffffff), notification);
        return Result.success();
    }
}
