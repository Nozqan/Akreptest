import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { db } from "@/db";
import { buildRuns } from "@/db/schema";

const execAsync = promisify(exec);

export interface BuildApkOptions {
  projectId?: number;
  appName: string;
  packageName: string;
  versionCode?: number;
  versionName?: string;
  targetUrl?: string; // e.g. "file:///android_asset/www/index.html" or "https://..."
  permissions?: string[];
  customWebFiles?: Array<{ path: string; content: string | Buffer }>;
  iconBuffer?: Buffer;
}

export interface BuildApkResult {
  success: boolean;
  apkFilename?: string;
  downloadUrl?: string;
  apkSizeBytes?: number;
  sha256?: string;
  v1Signed?: boolean;
  v2Signed?: boolean;
  v3Signed?: boolean;
  fileEntries?: string[];
  stdout: string;
  stderr: string;
  durationMs: number;
  error?: string;
}

function sanitizePackageName(pkg: string): string {
  const cleaned = pkg.trim().toLowerCase().replace(/[^a-z0-9_.]/g, "");
  const parts = cleaned.split(".").filter(Boolean);
  if (parts.length < 2) {
    return "com.akrep.app";
  }
  return parts.join(".");
}

export async function buildDirectApk(options: BuildApkOptions): Promise<BuildApkResult> {
  const startTime = Date.now();
  const buildId = `build_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const workDir = `/tmp/${buildId}`;
  const outApkDir = path.join(process.cwd(), "public", "generated-apks");

  if (!fs.existsSync(outApkDir)) {
    fs.mkdirSync(outApkDir, { recursive: true });
  }

  const appName = (options.appName || "AKREP Uygulama").trim();
  const pkgName = sanitizePackageName(options.packageName || "com.akrep.app");
  const versionCode = options.versionCode || 1;
  const versionName = options.versionName || "1.0.0";
  const permissions = options.permissions && options.permissions.length > 0
    ? options.permissions
    : ["android.permission.INTERNET", "android.permission.ACCESS_NETWORK_STATE"];
  const targetUrl = options.targetUrl || "file:///android_asset/www/index.html";

  let stdoutAccum = "";
  let stderrAccum = "";

  try {
    fs.mkdirSync(workDir, { recursive: true });
    const resDir = path.join(workDir, "res");
    const valuesDir = path.join(resDir, "values");
    const drawableDir = path.join(resDir, "drawable");
    const assetsDir = path.join(workDir, "assets", "www");
    const smaliDir = path.join(workDir, "smali", "com", "akrep", "engine");

    fs.mkdirSync(valuesDir, { recursive: true });
    fs.mkdirSync(drawableDir, { recursive: true });
    fs.mkdirSync(assetsDir, { recursive: true });
    fs.mkdirSync(smaliDir, { recursive: true });

    // 1. AndroidManifest.xml
    const permissionTags = permissions
      .map((p) => `    <uses-permission android:name="${p}" />`)
      .join("\n");

    const manifestXml = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="${pkgName}"
    android:versionCode="${versionCode}"
    android:versionName="${versionName}">

    <uses-sdk android:minSdkVersion="21" android:targetSdkVersion="34" />

${permissionTags}

    <application
        android:label="@string/app_name"
        android:icon="@drawable/icon"
        android:hasCode="true"
        android:hardwareAccelerated="true"
        android:usesCleartextTraffic="true">
        <activity
            android:name="com.akrep.engine.MainActivity"
            android:label="@string/app_name"
            android:configChanges="orientation|screenSize|keyboardHidden|smallestScreenSize|screenLayout"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`;

    fs.writeFileSync(path.join(workDir, "AndroidManifest.xml"), manifestXml, "utf8");

    // 2. strings.xml
    const stringsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${appName.replace(/"/g, '\\"')}</string>
</resources>`;
    fs.writeFileSync(path.join(valuesDir, "strings.xml"), stringsXml, "utf8");

    // 3. icon.png
    const defaultIconPath = path.join(process.cwd(), "public", "akrep-icon.png");
    if (options.iconBuffer) {
      fs.writeFileSync(path.join(drawableDir, "icon.png"), options.iconBuffer);
    } else if (fs.existsSync(defaultIconPath)) {
      fs.copyFileSync(defaultIconPath, path.join(drawableDir, "icon.png"));
    } else {
      // Fallback 1x1 transparent png if icon missing
      fs.writeFileSync(
        path.join(drawableDir, "icon.png"),
        Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64")
      );
    }

    // 4. Web Assets
    if (options.customWebFiles && options.customWebFiles.length > 0) {
      for (const file of options.customWebFiles) {
        let cleanRelPath = file.path.replace(/^[/\\]+/, "");
        if (cleanRelPath.startsWith("www/")) {
          cleanRelPath = cleanRelPath.replace(/^www\//, "");
        }
        const filePath = path.join(assetsDir, cleanRelPath);
        fs.mkdirSync(path.dirname(filePath), { recursive: true });
        if (typeof file.content === "string") {
          fs.writeFileSync(filePath, file.content, "utf8");
        } else {
          fs.writeFileSync(filePath, file.content);
        }
      }
    } else {
      // Default Web App template
      const defaultIndexHtml = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>${appName}</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            background: linear-gradient(135deg, #090d16 0%, #030712 100%);
            color: #f3f4f6;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 24px;
            text-align: center;
        }
        .card {
            background: rgba(30, 41, 59, 0.7);
            border: 1px solid rgba(239, 68, 68, 0.3);
            border-radius: 20px;
            padding: 32px 24px;
            max-width: 420px;
            width: 100%;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
            backdrop-filter: blur(12px);
        }
        .icon {
            font-size: 56px;
            margin-bottom: 12px;
            filter: drop-shadow(0 0 12px rgba(239, 68, 68, 0.6));
        }
        h1 {
            font-size: 26px;
            font-weight: 800;
            color: #ffffff;
            margin-bottom: 8px;
            letter-spacing: -0.5px;
        }
        .badge {
            display: inline-block;
            background: rgba(220, 38, 38, 0.2);
            color: #f87171;
            border: 1px solid rgba(239, 68, 68, 0.4);
            font-size: 11px;
            font-weight: 700;
            padding: 4px 10px;
            border-radius: 999px;
            margin-bottom: 16px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        p {
            font-size: 14px;
            color: #94a3b8;
            line-height: 1.6;
            margin-bottom: 20px;
        }
        .btn {
            background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%);
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 12px;
            font-weight: 600;
            font-size: 14px;
            cursor: pointer;
            width: 100%;
            box-shadow: 0 4px 14px rgba(239, 68, 68, 0.4);
            transition: transform 0.1s ease;
        }
        .btn:active { transform: scale(0.98); }
        .meta {
            margin-top: 24px;
            padding-top: 16px;
            border-top: 1px solid rgba(255, 255, 255, 0.1);
            font-size: 12px;
            color: #64748b;
        }
    </style>
</head>
<body>
    <div class="card">
        <div class="icon">🦂</div>
        <div class="badge">AKREP Mobil Motoru</div>
        <h1>${appName}</h1>
        <p>Bu uygulama AKREP Android Derleyicisi tarafından gerçek Android APK formatında paketlenmiştir.</p>
        <button class="btn" onclick="testAction()">Durumu Doğrula</button>
        <div class="meta">
            <div>Paket: <code>${pkgName}</code></div>
            <div>Sürüm: ${versionName} (${versionCode})</div>
            <div style="margin-top: 4px;">Geliştirici: <strong>Nebi Özkan</strong></div>
        </div>
    </div>
    <script>
        function testAction() {
            alert('AKREP Android Runtime Aktif!\\nPaket: ${pkgName}\\nCihaz: ' + navigator.userAgent);
        }
    </script>
</body>
</html>`;
      fs.writeFileSync(path.join(assetsDir, "index.html"), defaultIndexHtml, "utf8");
    }

    // 5. smali MainActivity
    const smaliCode = `.class public Lcom/akrep/engine/MainActivity;
.super Landroid/app/Activity;
.source "MainActivity.java"

.field private webView:Landroid/webkit/WebView;

.method public constructor <init>()V
    .registers 1
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V
    return-void
.end method

.method protected onCreate(Landroid/os/Bundle;)V
    .registers 5
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    new-instance v0, Landroid/webkit/WebView;
    invoke-direct {v0, p0}, Landroid/webkit/WebView;-><init>(Landroid/content/Context;)V
    iput-object v0, p0, Lcom/akrep/engine/MainActivity;->webView:Landroid/webkit/WebView;

    iget-object v0, p0, Lcom/akrep/engine/MainActivity;->webView:Landroid/webkit/WebView;
    invoke-virtual {v0}, Landroid/webkit/WebView;->getSettings()Landroid/webkit/WebSettings;
    move-result-object v1
    const/4 v2, 0x1
    invoke-virtual {v1, v2}, Landroid/webkit/WebSettings;->setJavaScriptEnabled(Z)V
    invoke-virtual {v1, v2}, Landroid/webkit/WebSettings;->setDomStorageEnabled(Z)V
    invoke-virtual {v1, v2}, Landroid/webkit/WebSettings;->setDatabaseEnabled(Z)V
    invoke-virtual {v1, v2}, Landroid/webkit/WebSettings;->setAllowFileAccess(Z)V

    new-instance v1, Landroid/webkit/WebViewClient;
    invoke-direct {v1}, Landroid/webkit/WebViewClient;-><init>()V
    iget-object v0, p0, Lcom/akrep/engine/MainActivity;->webView:Landroid/webkit/WebView;
    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setWebViewClient(Landroid/webkit/WebViewClient;)V

    new-instance v1, Landroid/webkit/WebChromeClient;
    invoke-direct {v1}, Landroid/webkit/WebChromeClient;-><init>()V
    iget-object v0, p0, Lcom/akrep/engine/MainActivity;->webView:Landroid/webkit/WebView;
    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setWebChromeClient(Landroid/webkit/WebChromeClient;)V

    iget-object v0, p0, Lcom/akrep/engine/MainActivity;->webView:Landroid/webkit/WebView;
    const-string v1, "${targetUrl}"
    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V

    iget-object v0, p0, Lcom/akrep/engine/MainActivity;->webView:Landroid/webkit/WebView;
    invoke-virtual {p0, v0}, Landroid/app/Activity;->setContentView(Landroid/view/View;)V
    return-void
.end method

.method public onBackPressed()V
    .registers 2
    iget-object v0, p0, Lcom/akrep/engine/MainActivity;->webView:Landroid/webkit/WebView;
    if-eqz v0, :cond_10
    invoke-virtual {v0}, Landroid/webkit/WebView;->canGoBack()Z
    move-result v0
    if-eqz v0, :cond_10
    iget-object v0, p0, Lcom/akrep/engine/MainActivity;->webView:Landroid/webkit/WebView;
    invoke-virtual {v0}, Landroid/webkit/WebView;->goBack()V
    return-void

    :cond_10
    invoke-super {p0}, Landroid/app/Activity;->onBackPressed()V
    return-void
.end method
`;
    fs.writeFileSync(path.join(smaliDir, "MainActivity.smali"), smaliCode, "utf8");

    // 6. Run Smali -> classes.dex
    stdoutAccum += "[1/5] Dalvik bytecode derleniyor (smali -> classes.dex)...\n";
    const smaliCmd = `smali a ${path.join(workDir, "smali")} -o ${path.join(workDir, "classes.dex")}`;
    const smaliRes = await execAsync(smaliCmd);
    if (smaliRes.stdout) stdoutAccum += smaliRes.stdout + "\n";
    if (smaliRes.stderr) stderrAccum += smaliRes.stderr + "\n";

    // 7. aapt package
    stdoutAccum += "[2/5] Android kaynakları ve manifest derleniyor (aapt)...\n";
    const unalignedApk = path.join(workDir, "unaligned.apk");
    const aaptCmd = `aapt package -f -M ${path.join(workDir, "AndroidManifest.xml")} -S ${resDir} -A ${path.join(workDir, "assets")} -I /usr/share/android-framework-res/framework-res.apk -F ${unalignedApk}`;
    const aaptRes = await execAsync(aaptCmd);
    if (aaptRes.stdout) stdoutAccum += aaptRes.stdout + "\n";
    if (aaptRes.stderr) stderrAccum += aaptRes.stderr + "\n";

    // 8. Add classes.dex into unaligned.apk
    stdoutAccum += "[3/5] classes.dex APK arşivine ekleniyor...\n";
    const zipCmd = `cd ${workDir} && zip -u unaligned.apk classes.dex`;
    const zipRes = await execAsync(zipCmd);
    if (zipRes.stdout) stdoutAccum += zipRes.stdout + "\n";
    if (zipRes.stderr) stderrAccum += zipRes.stderr + "\n";

    // 9. zipalign 4
    stdoutAccum += "[4/5] 4-byte bellek hizalaması yapılıyor (zipalign -p 4)...\n";
    const alignedApk = path.join(workDir, "aligned.apk");
    const zipalignCmd = `zipalign -v -p 4 ${unalignedApk} ${alignedApk}`;
    const zipalignRes = await execAsync(zipalignCmd);
    if (zipalignRes.stdout) stdoutAccum += zipalignRes.stdout.split("\n").slice(-3).join("\n") + "\n";

    // 10. apksigner
    stdoutAccum += "[5/5] APK dijital olarak imzalanıyor (apksigner v1 + v2 + v3)...\n";
    const keystorePath = "/app/keystore/akrep.keystore";
    const signCmd = `apksigner sign --ks ${keystorePath} --ks-pass pass:akrep2026 --ks-key-alias akrep_key ${alignedApk}`;
    const signRes = await execAsync(signCmd);
    if (signRes.stdout) stdoutAccum += signRes.stdout + "\n";
    if (signRes.stderr) stderrAccum += signRes.stderr + "\n";

    // 11. Verify APK
    const verifyCmd = `apksigner verify -v ${alignedApk}`;
    const verifyRes = await execAsync(verifyCmd);
    stdoutAccum += "--- Doğrulama Çıktısı ---\n" + verifyRes.stdout + "\n";

    const v1Signed = verifyRes.stdout.includes("Verified using v1 scheme (JAR signing): true");
    const v2Signed = verifyRes.stdout.includes("Verified using v2 scheme (APK Signature Scheme v2): true");
    const v3Signed = verifyRes.stdout.includes("Verified using v3 scheme (APK Signature Scheme v3): true");

    // File entries in APK
    const unzipListRes = await execAsync(`unzip -l ${alignedApk}`);
    const fileEntries = unzipListRes.stdout
      .split("\n")
      .map((l) => l.trim().split(/\s+/).pop() || "")
      .filter((n) => n && !n.includes("Name") && !n.includes("---") && !n.includes("files"));

    // Copy to public directory
    const safePkg = pkgName.replace(/[^a-zA-Z0-9]/g, "_");
    const finalApkName = `akrep_${safePkg}_v${versionName}_${Date.now()}.apk`;
    const finalApkPath = path.join(outApkDir, finalApkName);
    fs.copyFileSync(alignedApk, finalApkPath);

    const stats = fs.statSync(finalApkPath);
    const fileBuf = fs.readFileSync(finalApkPath);
    const sha256 = crypto.createHash("sha256").update(fileBuf).digest("hex");
    const durationMs = Date.now() - startTime;

    stdoutAccum += `\n✓ APK başarıyla üretildi!\nDosya: ${finalApkName}\nBoyut: ${stats.size} bayt\nSHA-256: ${sha256}\n`;

    // Save build run in database
    if (options.projectId) {
      await db.insert(buildRuns).values({
        projectId: options.projectId,
        capabilityType: "direct_local_apk",
        status: "success",
        exitCode: 0,
        apkFilename: finalApkName,
        apkSizeBytes: stats.size,
        apkSha256: sha256,
        apkV1Signed: v1Signed,
        apkV2Signed: v2Signed,
        stdoutLog: stdoutAccum,
        stderrLog: stderrAccum,
        durationMs,
      });
    }

    return {
      success: true,
      apkFilename: finalApkName,
      downloadUrl: `/generated-apks/${finalApkName}`,
      apkSizeBytes: stats.size,
      sha256,
      v1Signed,
      v2Signed,
      v3Signed,
      fileEntries,
      stdout: stdoutAccum,
      stderr: stderrAccum,
      durationMs,
    };
  } catch (err: any) {
    const durationMs = Date.now() - startTime;
    const errorMsg = err.message || String(err);
    stderrAccum += `\n[HATA]: ${errorMsg}\n`;

    if (options.projectId) {
      await db.insert(buildRuns).values({
        projectId: options.projectId,
        capabilityType: "direct_local_apk",
        status: "failed",
        exitCode: 1,
        stdoutLog: stdoutAccum,
        stderrLog: stderrAccum,
        failureReason: errorMsg,
        durationMs,
      });
    }

    return {
      success: false,
      stdout: stdoutAccum,
      stderr: stderrAccum,
      durationMs,
      error: errorMsg,
    };
  } finally {
    // Clean up temporary workspace
    try {
      if (fs.existsSync(workDir)) {
        fs.rmSync(workDir, { recursive: true, force: true });
      }
    } catch {
      // ignore cleanup errors
    }
  }
}
