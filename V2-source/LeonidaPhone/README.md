# Leonida Phone — Android project

A fan-made, GTA-inspired smartphone simulator. It is an original interface and does not include Rockstar assets or connect to Rockstar services.

## Included in this first build
- Home screen with 14 app tiles
- Snapmatic-style fictional social feed (create posts and like)
- WhatUp-style fictional chats and contacts
- Contact profiles with fictional phone numbers
- BuckMe fictional wallet and transaction history
- RydeMe ride request simulation
- Scooter Bros rental simulation
- WAiNK fictional vehicle lookup
- Camera photo picker and local Gallery
- Fictional news, weather, stylised map, external-link browser
- Settings, wallpaper choices and local reset
- Local data saved on device; core app works offline

## Build an APK
This source project is ready to open in Android Studio:
1. Install Android Studio (current stable) with Android SDK Platform 35.
2. Open the `LeonidaPhone` folder.
3. Allow Gradle sync to finish (internet is needed the first time to download Android Gradle Plugin).
4. Select **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
5. Android Studio will show the APK location, usually `app/build/outputs/apk/debug/app-debug.apk`.

For a shareable release APK, use **Build > Generate Signed Bundle / APK > APK**, create a signing key, and keep it safe. Share the resulting signed APK with friends, or publish the project through a trusted app-distribution service. Friends may need to allow installation from the source they choose.

## Current limitations
This is version 1.0.0, a local simulator. Ride, scooter, banking, vehicle lookup, weather and map functions are fictional demos, not real services. Calls are not placed. Browser links open in the device browser. The Camera screen uses the Android photo picker rather than a live camera preview. Chat and feed data are stored locally and are not synchronised between friends. Online multi-user accounts, push notifications, live maps/weather, server hosting and a signed APK still need separate backend/hosting and release setup.

## Branding and rights
Leonida Phone is an unofficial fan-made project, not affiliated with or endorsed by Rockstar Games. It uses original UI styling and fictional demo data. Use only assets you own or have permission to distribute.
