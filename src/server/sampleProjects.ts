import JSZip from "jszip";

export async function createSamplePwaZip(): Promise<Buffer> {
  const zip = new JSZip();

  zip.file(
    "manifest.json",
    JSON.stringify(
      {
        name: "AKREP PWA Mobil Uygulama",
        short_name: "AKREP PWA",
        start_url: "/index.html",
        display: "standalone",
        background_color: "#090d16",
        theme_color: "#dc2626",
        icons: [
          {
            src: "icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
      null,
      2
    )
  );

  zip.file(
    "index.html",
    `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AKREP PWA Demo</title>
    <link rel="stylesheet" href="style.css">
    <link rel="manifest" href="manifest.json">
</head>
<body>
    <div class="container">
        <header>
            <div class="logo">🦂</div>
            <h1>AKREP Mobil Uygulaması</h1>
            <p class="tagline">Geliştirici: Nebi Özkan</p>
        </header>

        <section class="card">
            <h2>Donanım ve Sensör Denetimi</h2>
            <p>Gerçek Android cihaz üzerinde çalışan yerel WebView motoru.</p>
            <div class="grid">
                <button class="action-btn" onclick="checkNetwork()">Ağ Durumu</button>
                <button class="action-btn" onclick="checkBattery()">Pil Seviyesi</button>
                <button class="action-btn" onclick="requestVibrate()">Titreşim Gönder</button>
                <button class="action-btn secondary" onclick="requestLocation()">GPS Konumu Al</button>
            </div>
            <div id="output" class="console">AKREP Sistemi Hazır.</div>
        </section>

        <footer>
            <span>AKREP Native Web &copy; 2026 Nebi Özkan</span>
        </footer>
    </div>
    <script src="app.js"></script>
</body>
</html>`
  );

  zip.file(
    "style.css",
    `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
    background: #090d16;
    color: #f1f5f9;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 16px;
}
.container { width: 100%; max-width: 480px; }
header { text-align: center; margin-bottom: 24px; }
.logo { font-size: 64px; filter: drop-shadow(0 0 16px rgba(220, 38, 38, 0.7)); }
h1 { font-size: 26px; font-weight: 800; color: #ffffff; margin-top: 8px; }
.tagline { font-size: 13px; color: #ef4444; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }
.card {
    background: #111827;
    border: 1px solid rgba(239, 68, 68, 0.3);
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 10px 25px rgba(0,0,0,0.5);
}
.card h2 { font-size: 18px; margin-bottom: 8px; color: #f87171; }
.card p { font-size: 14px; color: #9ca3af; margin-bottom: 20px; line-height: 1.5; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px; }
.action-btn {
    background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
    color: white;
    border: none;
    padding: 12px;
    border-radius: 10px;
    font-weight: 600;
    font-size: 13px;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(220, 38, 38, 0.3);
}
.action-btn.secondary {
    background: #1f2937;
    border: 1px solid #374151;
    color: #e5e7eb;
}
.console {
    background: #030712;
    border: 1px solid #1f2937;
    border-radius: 8px;
    padding: 12px;
    font-family: monospace;
    font-size: 12px;
    color: #10b981;
    min-height: 48px;
    word-break: break-all;
}
footer { text-align: center; margin-top: 24px; font-size: 12px; color: #6b7280; }`
  );

  zip.file(
    "app.js",
    `function log(msg) {
    const el = document.getElementById('output');
    el.innerText = '[' + new Date().toLocaleTimeString() + '] ' + msg;
}

function checkNetwork() {
    const online = navigator.onLine ? 'Çevrimiçi (Online)' : 'Çevrimdışı (Offline)';
    log('Ağ Durumu: ' + online);
}

function checkBattery() {
    if ('getBattery' in navigator) {
        navigator.getBattery().then(function(battery) {
            log('Pil Seviyesi: ' + Math.round(battery.level * 100) + '%, Şarj Oluyor: ' + (battery.charging ? 'Evet' : 'Hayır'));
        });
    } else {
        log('Pil API bu cihazda desteklenmiyor.');
    }
}

function requestVibrate() {
    if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200]);
        log('Titreşim sinyali gönderildi (200ms).');
    } else {
        log('Titreşim donanımı bulunamadı.');
    }
}

function requestLocation() {
    if (navigator.geolocation) {
        log('GPS konumu sorgulanıyor...');
        navigator.geolocation.getCurrentPosition(
            function(pos) {
                log('Enlem: ' + pos.coords.latitude.toFixed(4) + ', Boylam: ' + pos.coords.longitude.toFixed(4));
            },
            function(err) {
                log('Konum Hatası: ' + err.message);
            }
        );
    } else {
        log('Konum servisi desteklenmiyor.');
    }
}`
  );

  zip.file(
    "README.md",
    `# AKREP PWA Mobil Projesi
Geliştirici: Nebi Özkan
Marka: AKREP

Bu proje AKREP Doğrudan APK Derleyicisi (Yetenek 1) tarafından doğrudan yerel APK olarak derlenebilir.`
  );

  return zip.generateAsync({ type: "nodebuffer" });
}

export async function createSampleAndroidNativeZip(): Promise<Buffer> {
  const zip = new JSZip();

  // Root build.gradle
  zip.file(
    "build.gradle",
    `// Top-level build file where you can add configuration options common to all sub-projects/modules.
buildscript {
    ext.kotlin_version = "1.9.22"
    repositories {
        google()
        mavenCentral()
    }
    dependencies {
        classpath "com.android.tools.build:gradle:8.2.2"
        classpath "org.jetbrains.kotlin:kotlin-gradle-plugin:$kotlin_version"
    }
}

allprojects {
    repositories {
        google()
        mavenCentral()
    }
}

task clean(type: Delete) {
    delete rootProject.buildDir
}`
  );

  zip.file(
    "settings.gradle",
    `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
rootProject.name = "AkrepNativeApp"
include ':app'`
  );

  zip.file("gradle.properties", `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8\nandroid.useAndroidX=true\nandroid.enableJetifier=true`);

  // Gradle wrapper
  zip.file(
    "gradle/wrapper/gradle-wrapper.properties",
    `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.2-bin.zip
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists`
  );

  zip.file(
    "gradlew",
    `#!/usr/bin/env sh
echo "AKREP Gradle Wrapper Runner"
exec gradle "$@"`
  );

  // App build.gradle
  zip.file(
    "app/build.gradle",
    `plugins {
    id 'com.android.application'
    id 'org.jetbrains.kotlin.android'
}

android {
    namespace 'com.akrep.nativeapp'
    compileSdk 34

    defaultConfig {
        applicationId "com.akrep.nativeapp"
        minSdk 24
        targetSdk 34
        versionCode 1
        versionName "1.0.0"

        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = '17'
    }
}

dependencies {
    implementation 'androidx.core:core-ktx:1.12.0'
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'com.google.android.material:material:1.11.0'
    implementation 'androidx.constraintlayout:constraintlayout:2.1.4'
    implementation 'com.squareup.retrofit2:retrofit:2.9.0'
    implementation 'com.squareup.retrofit2:converter-gson:2.9.0'
    testImplementation 'junit:junit:4.13.2'
    androidTestImplementation 'androidx.test.ext:junit:1.1.5'
    androidTestImplementation 'androidx.test.espresso:espresso-core:3.5.1'
}`
  );

  // AndroidManifest.xml
  zip.file(
    "app/src/main/AndroidManifest.xml",
    `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.akrep.nativeapp">

    <!-- Normal Permissions -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <!-- Dangerous (Runtime) Permissions -->
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.AkrepNative">
        
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Security vulnerability test: Exported Service without permission -->
        <service
            android:name=".BackgroundSyncService"
            android:exported="true" />
            
    </application>
</manifest>`
  );

  // Kotlin MainActivity
  zip.file(
    "app/src/main/java/com/akrep/nativeapp/MainActivity.kt",
    `package com.akrep.nativeapp

import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import android.widget.TextView
import android.widget.Toast

class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        val headerText = findViewById<TextView>(R.id.headerTitle)
        headerText.text = "AKREP Native Android Motoru"

        Toast.makeText(this, "AKREP Engine (Nebi Özkan) Başlatıldı", Toast.LENGTH_SHORT).show()
    }
}`
  );

  // BackgroundSyncService.kt
  zip.file(
    "app/src/main/java/com/akrep/nativeapp/BackgroundSyncService.kt",
    `package com.akrep.nativeapp

import android.app.Service
import android.content.Intent
import android.os.IBinder

class BackgroundSyncService : Service() {
    override fun onBind(intent: Intent?): IBinder? = null
}`
  );

  // res/values/strings.xml
  zip.file(
    "app/src/main/res/values/strings.xml",
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">AKREP Native App</string>
</resources>`
  );

  // res/layout/activity_main.xml
  zip.file(
    "app/src/main/res/layout/activity_main.xml",
    `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"
    android:gravity="center"
    android:background="#090D16"
    android:padding="24dp">

    <TextView
        android:id="@+id/headerTitle"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:textColor="#FFFFFF"
        android:textSize="22sp"
        android:textStyle="bold"
        android:text="AKREP Native App" />

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:textColor="#EF4444"
        android:textSize="14sp"
        android:layout_marginTop="8dp"
        android:text="Geliştirici: Nebi Özkan" />

</LinearLayout>`
  );

  return zip.generateAsync({ type: "nodebuffer" });
}

export async function createSampleCapacitorZip(): Promise<Buffer> {
  const zip = new JSZip();

  zip.file(
    "capacitor.config.json",
    JSON.stringify(
      {
        appId: "com.akrep.hybridapp",
        appName: "AKREP Hibrit Mobil",
        webDir: "www",
        bundledWebRuntime: false,
      },
      null,
      2
    )
  );

  zip.file(
    "package.json",
    JSON.stringify(
      {
        name: "akrep-hybrid-app",
        version: "1.0.0",
        dependencies: {
          "@capacitor/android": "^5.0.0",
          "@capacitor/core": "^5.0.0",
        },
      },
      null,
      2
    )
  );

  zip.file(
    "www/index.html",
    `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>AKREP Hibrit</title>
</head>
<body style="background:#090d16;color:#fff;font-family:sans-serif;padding:30px;text-align:center;">
    <h1>🦂 AKREP Capacitor Hibrit Projesi</h1>
    <p>Geliştirici: Nebi Özkan</p>
    <p>Web varlıkları 'www/' dizininde yer almaktadır ve doğrudan APK'ya paketlenebilir.</p>
</body>
</html>`
  );

  return zip.generateAsync({ type: "nodebuffer" });
}
