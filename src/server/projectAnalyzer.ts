import JSZip from "jszip";
import { db } from "@/db";
import { projects } from "@/db/schema";

export interface PermissionDetail {
  name: string;
  simpleName: string;
  risk: "NORMAL" | "DANGEROUS" | "SPECIAL_SYSTEM" | "UNKNOWN";
  description: string;
}

export interface SecurityVulnerability {
  title: string;
  severity: "HIGH" | "MEDIUM" | "LOW" | "INFO";
  description: string;
  recommendation: string;
}

export interface ProjectAnalysisResult {
  projectId?: number;
  name: string;
  packageName: string;
  projectType: "native_android" | "pwa_web" | "cordova_capacitor" | "flutter" | "react_native" | "unknown";
  versionName: string;
  versionCode: number;
  minSdk: number;
  targetSdk: number;
  fileCount: number;
  totalSizeBytes: number;
  files: Array<{ path: string; size: number; isText: boolean; snippet?: string }>;
  permissions: PermissionDetail[];
  dependencies: Array<{ name: string; version?: string; scope?: string }>;
  components: {
    activities: string[];
    services: string[];
    receivers: string[];
    providers: string[];
  };
  securityAudit: {
    vulnerabilities: SecurityVulnerability[];
    score: number; // 0 - 100
    riskSummary: string;
  };
  technicalReality: {
    canDirectBuildLocally: boolean;
    directBuildReason: string;
    missingDependenciesForNativeBuild: string[];
    termuxBuildScript: string;
    githubActionsWorkflow: string;
    dockerfile: string;
    rawManifestSnippet?: string;
    rawGradleSnippet?: string;
  };
}

const KNOWN_PERMISSIONS: Record<string, { risk: "NORMAL" | "DANGEROUS" | "SPECIAL_SYSTEM"; description: string }> = {
  "android.permission.INTERNET": { risk: "NORMAL", description: "İnternet ağ bağlantısı kurma izni." },
  "android.permission.ACCESS_NETWORK_STATE": { risk: "NORMAL", description: "Ağ bağlantı durumunu (WiFi/Hücresel) denetleme." },
  "android.permission.ACCESS_WIFI_STATE": { risk: "NORMAL", description: "Kablosuz ağ (Wi-Fi) durumunu sorgulama." },
  "android.permission.VIBRATE": { risk: "NORMAL", description: "Cihaz titreşim motorunu kontrol etme." },
  "android.permission.WAKE_LOCK": { risk: "NORMAL", description: "Ekranın veya işlemcinin uyku moduna geçmesini önleme." },
  "android.permission.RECEIVE_BOOT_COMPLETED": { risk: "NORMAL", description: "Cihaz açılışı tamamlandığında arka plan tetikleyicisi alma." },
  "android.permission.CAMERA": { risk: "DANGEROUS", description: "Kamera donanımına doğrudan erişim ve fotoğraf/video çekme." },
  "android.permission.ACCESS_FINE_LOCATION": { risk: "DANGEROUS", description: "Hassas GPS uydu koordinatlarına erişim." },
  "android.permission.ACCESS_COARSE_LOCATION": { risk: "DANGEROUS", description: "Yaklaşık baz istasyonu / WiFi konumuna erişim." },
  "android.permission.RECORD_AUDIO": { risk: "DANGEROUS", description: "Mikrofon ses kaydı alma (Gizlilik riski)." },
  "android.permission.READ_CONTACTS": { risk: "DANGEROUS", description: "Rehberdeki kişileri ve numaraları okuma." },
  "android.permission.WRITE_CONTACTS": { risk: "DANGEROUS", description: "Rehberdeki kayıtları değiştirme veya silme." },
  "android.permission.READ_EXTERNAL_STORAGE": { risk: "DANGEROUS", description: "Cihazın paylaşılan depolama alanındaki dosyaları okuma." },
  "android.permission.WRITE_EXTERNAL_STORAGE": { risk: "DANGEROUS", description: "Cihaz depolama alanına dosya yazma/değiştirme." },
  "android.permission.READ_MEDIA_IMAGES": { risk: "DANGEROUS", description: "Android 13+ fotoğraf ve resim galerisine erişim." },
  "android.permission.READ_MEDIA_VIDEO": { risk: "DANGEROUS", description: "Android 13+ video galerisine erişim." },
  "android.permission.SYSTEM_ALERT_WINDOW": { risk: "SPECIAL_SYSTEM", description: "Diğer uygulamaların üzerinde katman (overlay) pencere açma." },
  "android.permission.REQUEST_INSTALL_PACKAGES": { risk: "SPECIAL_SYSTEM", description: "Bilinmeyen kaynaklardan başka APK yükleme talebi başlatma." },
  "android.permission.MANAGE_EXTERNAL_STORAGE": { risk: "SPECIAL_SYSTEM", description: "Tüm dosya sistemine sınırsız tam erişim (Özel denetim)." },
};

export async function analyzeZipBuffer(zipBuffer: Buffer, projectNameHint = "akrep_project"): Promise<ProjectAnalysisResult> {
  const zip = await JSZip.loadAsync(zipBuffer);

  const fileEntries: Array<{ path: string; size: number; isText: boolean; content?: string }> = [];
  let totalBytes = 0;

  // Extract file list
  const entries = Object.keys(zip.files);
  for (const relPath of entries) {
    const entry = zip.files[relPath];
    if (entry.dir) continue;

    const data = await entry.async("nodebuffer");
    totalBytes += data.length;

    const isText = /\.(xml|gradle|kts|java|kt|json|html|css|js|ts|tsx|md|txt|properties)$/i.test(relPath);
    let textContent: string | undefined = undefined;

    if (isText && data.length < 500000) {
      textContent = data.toString("utf8");
    }

    fileEntries.push({
      path: relPath,
      size: data.length,
      isText,
      content: textContent,
    });
  }

  // Detect Project Type
  let projectType: ProjectAnalysisResult["projectType"] = "unknown";
  const hasBuildGradle = fileEntries.some((f) => f.path.endsWith("build.gradle") || f.path.endsWith("build.gradle.kts"));
  const hasAndroidManifest = fileEntries.some((f) => f.path.endsWith("AndroidManifest.xml"));
  const hasPubspec = fileEntries.some((f) => f.path.endsWith("pubspec.yaml"));
  const hasCapacitorConfig = fileEntries.some((f) => f.path.endsWith("capacitor.config.json"));
  const hasPackageJson = fileEntries.some((f) => f.path.endsWith("package.json"));
  const hasIndexHtml = fileEntries.some((f) => f.path.endsWith("index.html"));
  const hasManifestJson = fileEntries.some((f) => f.path.endsWith("manifest.json"));

  if (hasPubspec) {
    projectType = "flutter";
  } else if (hasCapacitorConfig) {
    projectType = "cordova_capacitor";
  } else if (hasBuildGradle || hasAndroidManifest) {
    projectType = "native_android";
  } else if (hasPackageJson && !hasBuildGradle) {
    const pkgEntry = fileEntries.find((f) => f.path.endsWith("package.json"));
    if (pkgEntry?.content && pkgEntry.content.includes("react-native")) {
      projectType = "react_native";
    } else {
      projectType = "pwa_web";
    }
  } else if (hasIndexHtml || hasManifestJson) {
    projectType = "pwa_web";
  }

  // Find and parse AndroidManifest.xml
  const manifestFile = fileEntries.find((f) => f.path.endsWith("AndroidManifest.xml"));
  const rawManifest = manifestFile?.content || "";

  let appPackageName = "com.akrep.app";
  let appVersionName = "1.0.0";
  let appVersionCode = 1;
  let minSdk = 21;
  let targetSdk = 34;

  const permissions: PermissionDetail[] = [];
  const activities: string[] = [];
  const services: string[] = [];
  const receivers: string[] = [];
  const providers: string[] = [];
  const vulnerabilities: SecurityVulnerability[] = [];

  // Parse Manifest
  if (rawManifest) {
    // Package name
    const pkgMatch = rawManifest.match(/package\s*=\s*["']([^"']+)["']/);
    if (pkgMatch) appPackageName = pkgMatch[1];

    // Version name / code
    const vNameMatch = rawManifest.match(/android:versionName\s*=\s*["']([^"']+)["']/);
    if (vNameMatch) appVersionName = vNameMatch[1];
    const vCodeMatch = rawManifest.match(/android:versionCode\s*=\s*["']([^"']+)["']/);
    if (vCodeMatch) appVersionCode = parseInt(vCodeMatch[1], 10) || 1;

    // SDK
    const minSdkMatch = rawManifest.match(/android:minSdkVersion\s*=\s*["']?(\d+)["']?/);
    if (minSdkMatch) minSdk = parseInt(minSdkMatch[1], 10);
    const targetSdkMatch = rawManifest.match(/android:targetSdkVersion\s*=\s*["']?(\d+)["']?/);
    if (targetSdkMatch) targetSdk = parseInt(targetSdkMatch[1], 10);

    // Permissions
    const permMatches = rawManifest.matchAll(/<uses-permission[^>]+android:name\s*=\s*["']([^"']+)["'][^>]*\/?>/g);
    for (const match of permMatches) {
      const pName = match[1];
      if (!permissions.some((p) => p.name === pName)) {
        const known = KNOWN_PERMISSIONS[pName];
        permissions.push({
          name: pName,
          simpleName: pName.replace("android.permission.", ""),
          risk: known ? known.risk : "UNKNOWN",
          description: known ? known.description : "Özel veya üçüncü parti izin tanımı.",
        });
      }
    }

    // Activities
    const actMatches = rawManifest.matchAll(/<activity[^>]+android:name\s*=\s*["']([^"']+)["']/g);
    for (const match of actMatches) activities.push(match[1]);

    // Services
    const srvMatches = rawManifest.matchAll(/<service[^>]+android:name\s*=\s*["']([^"']+)["']/g);
    for (const match of srvMatches) services.push(match[1]);

    // Receivers
    const recMatches = rawManifest.matchAll(/<receiver[^>]+android:name\s*=\s*["']([^"']+)["']/g);
    for (const match of recMatches) receivers.push(match[1]);

    // Providers
    const prvMatches = rawManifest.matchAll(/<provider[^>]+android:name\s*=\s*["']([^"']+)["']/g);
    for (const match of prvMatches) providers.push(match[1]);

    // Security check 1: Cleartext Traffic
    if (rawManifest.includes('android:usesCleartextTraffic="true"')) {
      vulnerabilities.push({
        title: "Şifrelenmemiş HTTP Trafiği Açık (Cleartext Traffic)",
        severity: "MEDIUM",
        description: "Uygulama HTTPS yerine düz metin HTTP isteklerine izin veriyor. Bu durum ağ dinleme (MITM) saldırılarına kapı aralayabilir.",
        recommendation: "AndroidManifest.xml içinde android:usesCleartextTraffic='false' yapın veya network_security_config tanımlayın.",
      });
    }

    // Security check 2: Exported components without permission
    const exportedWithoutPermMatch = rawManifest.match(/<(activity|service|receiver)[^>]+android:exported\s*=\s*["']true["'][^>]*>/g);
    if (exportedWithoutPermMatch) {
      for (const comp of exportedWithoutPermMatch) {
        if (!comp.includes("android:permission")) {
          const nameMatch = comp.match(/android:name\s*=\s*["']([^"']+)["']/);
          const name = nameMatch ? nameMatch[1] : "Bileşen";
          vulnerabilities.push({
            title: `Açık Dış Bileşen (Exported Component): ${name}`,
            severity: "HIGH",
            description: `Bileşen dış uygulamalara açılmış (exported=true) ancak koruyucu izin (android:permission) atanmamış. Kötü amaçlı uygulamalar bu bileşeni tetikleyebilir.`,
            recommendation: "Bileşene erişim izni ekleyin ya da sadece dahili kullanım için android:exported='false' yapın.",
          });
        }
      }
    }

    // Security check 3: AllowBackup
    if (rawManifest.includes('android:allowBackup="true"')) {
      vulnerabilities.push({
        title: "ADB Yedekleme İzni Açık (allowBackup=true)",
        severity: "LOW",
        description: "Geliştirici modunda ADB üzerinden uygulamanın özel veri dizini yedeklenebilir. Hassas oturum anahtarları şifrelenmemişse risk oluşturur.",
        recommendation: "Hassas veri barındırılıyorsa android:allowBackup='false' olarak ayarlayın.",
      });
    }
  }

  // Parse Gradle dependencies
  const dependencies: Array<{ name: string; version?: string; scope?: string }> = [];
  const gradleFile = fileEntries.find((f) => f.path.includes("app/build.gradle") || f.path.endsWith("build.gradle"));
  const rawBuildGradle = gradleFile?.content || "";

  if (rawBuildGradle) {
    // If package name wasn't in manifest, check applicationId / namespace in build.gradle
    const nsMatch = rawBuildGradle.match(/namespace\s*['"]([^'"]+)['"]/);
    if (nsMatch && appPackageName === "com.akrep.app") appPackageName = nsMatch[1];
    const appIdMatch = rawBuildGradle.match(/applicationId\s*['"]([^'"]+)['"]/);
    if (appIdMatch && appPackageName === "com.akrep.app") appPackageName = appIdMatch[1];

    const cSdkMatch = rawBuildGradle.match(/compileSdk\s*=?\s*(\d+)/);
    if (cSdkMatch) targetSdk = parseInt(cSdkMatch[1], 10);
    const mSdkMatch = rawBuildGradle.match(/minSdk\s*=?\s*(\d+)/);
    if (mSdkMatch) minSdk = parseInt(mSdkMatch[1], 10);

    // Extract dependencies
    const depMatches = rawBuildGradle.matchAll(/(implementation|api|kapt|testImplementation)\s*['"]([^:'"]+):([^:'"]+):?([^'"]*)['"]/g);
    for (const match of depMatches) {
      const scope = match[1];
      const group = match[2];
      const artifact = match[3];
      const version = match[4] || "latest";
      dependencies.push({
        name: `${group}:${artifact}`,
        version,
        scope,
      });
    }
  }

  // Security score calculation (0 - 100)
  let score = 100;
  for (const v of vulnerabilities) {
    if (v.severity === "HIGH") score -= 25;
    if (v.severity === "MEDIUM") score -= 15;
    if (v.severity === "LOW") score -= 5;
  }
  const dangerousPermCount = permissions.filter((p) => p.risk === "DANGEROUS").length;
  score -= dangerousPermCount * 5;
  if (score < 10) score = 10;

  let riskSummary = "Düşük Risk: Güvenlik yapılandırması genel standartlara uygundur.";
  if (score < 50) {
    riskSummary = "Yüksek Risk: Dışa açık bileşenler veya tehlikeli izinler acil inceleme gerektirir.";
  } else if (score < 80) {
    riskSummary = "Orta Risk: Bazı izinler ve ağ güvenlik ayarları gözden geçirilmelidir.";
  }

  // Technical Reality & Automation generation
  const canDirectBuild = projectType === "pwa_web" || projectType === "cordova_capacitor" || fileEntries.some((f) => f.path.endsWith("index.html"));

  const directBuildReason = canDirectBuild
    ? "Bu proje Web / PWA / Hibrit varlıkları içeriyor. AKREP Yetenek 1 Motoru ile doğrudan yerel olarak gerçek imzalı APK üretilebilir."
    : "Bu proje tam yerel Gradle / Kotlin mimarisine sahip. Android işletim sistemi korumalı sandbox'ında 4GB Android SDK ve Gradle Daemon doğrudan çalıştırılamadığı için Yetenek 2 (CI/CD veya Termux Pipeline) devreye alınmalıdır.";

  const missingDepsForNative: string[] = [];
  if (!canDirectBuild) {
    missingDepsForNative.push("Android SDK Platform 34 (android.jar)");
    missingDepsForNative.push("Android Build-Tools 34.0.0 (aapt2 daemon)");
    missingDepsForNative.push("Gradle Daemon 8.2+ (JVM 17 / en az 3072MB RAM)");
    missingDepsForNative.push("Android NDK (Projede C/C++ yerel kütüphanesi varsa)");
  }

  // Tailored Termux Build Script
  const termuxBuildScript = `#!/data/data/com.termux/files/usr/bin/bash
# ==============================================================================
# AKREP Android Cihaz İçi Yerel Derleme Betiği (Termux)
# Geliştirici: Nebi Özkan
# Paket: ${appPackageName}
# ==============================================================================
set -e

echo "[AKREP] Termux ortamı hazırlanıyor..."
pkg update -y
pkg install -y openjdk-17 aapt zipalign apksigner git wget unzip

echo "[AKREP] Java ve Derleyici Sürümü Doğrulanıyor..."
java -version

echo "[AKREP] Proje derlemesi başlatılıyor..."
chmod +x gradlew
./gradlew assembleRelease --stacktrace

echo "[AKREP] Derleme tamamlandı! Üretilen APK:"
ls -lh app/build/outputs/apk/release/*.apk
`;

  // Tailored GitHub Actions Workflow
  const githubActionsWorkflow = `name: AKREP Otomatik APK Derleme Pipeline
# Geliştirici: Nebi Özkan - AKREP Mimari Motoru
# Hedef Proje: ${appPackageName}

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    name: Android Release APK Derle ve İmzala
    runs-on: ubuntu-latest
    steps:
      - name: Kodu Klonla
        uses: actions/checkout@v4

      - name: JDK 17 Hazırla
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'
          cache: 'gradle'

      - name: Android SDK ve Build-Tools Ayarla
        uses: android-actions/setup-android@v3

      - name: Gradle İzinlerini Ver
        run: chmod +x gradlew

      - name: APK Derle (Release / Debug)
        run: ./gradlew assembleRelease --no-daemon --stacktrace

      - name: Üretilen APK'yı Yükle (Artifact)
        uses: actions/upload-artifact@v4
        with:
          name: akrep-${appPackageName}-apk
          path: app/build/outputs/apk/**/*.apk
`;

  // Dockerfile
  const dockerfile = `# AKREP Bağımsız Docker Derleme Ortamı
# Geliştirici: Nebi Özkan
FROM ubuntu:22.04

ENV DEBIAN_FRONTEND=noninteractive
ENV ANDROID_HOME=/opt/android-sdk
ENV PATH=\${PATH}:\${ANDROID_HOME}/cmdline-tools/latest/bin:\${ANDROID_HOME}/platform-tools

RUN apt-get update && apt-get install -y \\
    openjdk-17-jdk-headless \\
    wget unzip git curl && \\
    rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY . /app
RUN chmod +x gradlew || true

CMD ["./gradlew", "assembleRelease"]
`;

  const result: ProjectAnalysisResult = {
    name: projectNameHint,
    packageName: appPackageName,
    projectType,
    versionName: appVersionName,
    versionCode: appVersionCode,
    minSdk,
    targetSdk,
    fileCount: fileEntries.length,
    totalSizeBytes: totalBytes,
    files: fileEntries.map((f) => ({
      path: f.path,
      size: f.size,
      isText: f.isText,
      snippet: f.content ? f.content.slice(0, 1500) : undefined,
    })),
    permissions,
    dependencies,
    components: {
      activities,
      services,
      receivers,
      providers,
    },
    securityAudit: {
      vulnerabilities,
      score,
      riskSummary,
    },
    technicalReality: {
      canDirectBuildLocally: canDirectBuild,
      directBuildReason,
      missingDependenciesForNativeBuild: missingDepsForNative,
      termuxBuildScript,
      githubActionsWorkflow,
      dockerfile,
      rawManifestSnippet: rawManifest ? rawManifest.slice(0, 2000) : undefined,
      rawGradleSnippet: rawBuildGradle ? rawBuildGradle.slice(0, 2000) : undefined,
    },
  };

  // Save to PostgreSQL DB
  try {
    const inserted = await db
      .insert(projects)
      .values({
        name: projectNameHint,
        packageName: appPackageName,
        projectType,
        versionName: appVersionName,
        versionCode: appVersionCode,
        minSdk,
        targetSdk,
        fileCount: fileEntries.length,
        totalSizeBytes: totalBytes,
        permissions: permissions as any,
        dependencies: dependencies as any,
        components: { activities, services, receivers, providers } as any,
        rawManifest: rawManifest || null,
        rawBuildGradle: rawBuildGradle || null,
        summaryNotes: directBuildReason,
      })
      .returning({ id: projects.id });

    if (inserted && inserted[0]) {
      result.projectId = inserted[0].id;
    }
  } catch (err) {
    console.error("Failed to save project record to DB:", err);
  }

  return result;
}
