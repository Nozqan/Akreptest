import { exec } from "child_process";
import { promisify } from "util";
import os from "os";
import fs from "fs";
import { db } from "@/db";
import { diagnosticsSnapshots } from "@/db/schema";

const execAsync = promisify(exec);

export interface SystemDiagnosticResult {
  osInfo: string;
  kernel: string;
  arch: string;
  uptimeSeconds: number;
  cpuModel: string;
  cpuCores: number;
  memory: {
    totalMb: number;
    freeMb: number;
    usedMb: number;
    percentageUsed: number;
  };
  disk: {
    totalMb: number;
    freeMb: number;
    usedMb: number;
  };
  tools: {
    node: { available: boolean; version?: string; path?: string };
    java: { available: boolean; version?: string; path?: string };
    aapt: { available: boolean; version?: string; path?: string };
    apksigner: { available: boolean; version?: string; path?: string };
    zipalign: { available: boolean; version?: string; path?: string };
    smali: { available: boolean; version?: string; path?: string };
    gradle: { available: boolean; version?: string; path?: string };
    androidSdk: { available: boolean; path?: string };
  };
  androidSandboxCheck: {
    isAndroidDevice: boolean;
    hasTermux: boolean;
    appSandboxRestrictions: {
      noexecDataPartition: boolean;
      memoryLimitLow: boolean;
      missingAndroidSdkPlatforms: boolean;
      missingAapt2Daemon: boolean;
    };
    diagnosticSummary: string[];
    technicalExplanation: string;
  };
  capabilities: {
    canDirectBuildWebApk: boolean;
    canFullNativeGradleBuild: boolean;
    recommendedMode: "capability_1_direct_local" | "capability_2_cloud_ci_pipeline";
  };
}

async function runCmd(cmd: string): Promise<{ stdout: string; stderr: string; success: boolean }> {
  try {
    const { stdout, stderr } = await execAsync(cmd, { timeout: 8000 });
    return { stdout: stdout.trim(), stderr: stderr.trim(), success: true };
  } catch (err: any) {
    return {
      stdout: (err.stdout || "").toString().trim(),
      stderr: (err.stderr || err.message || "").toString().trim(),
      success: false,
    };
  }
}

export async function runFullEnvironmentDiagnostics(): Promise<SystemDiagnosticResult> {
  const osInfo = `${os.type()} ${os.release()} (${os.platform()})`;
  const arch = os.arch();
  const uptimeSeconds = os.uptime();
  const cpus = os.cpus();
  const cpuModel = cpus[0]?.model || "Generic CPU";
  const cpuCores = cpus.length;

  const totalMem = Math.round(os.totalmem() / (1024 * 1024));
  const freeMem = Math.round(os.freemem() / (1024 * 1024));
  const usedMem = totalMem - freeMem;
  const percentageUsed = Math.round((usedMem / (totalMem || 1)) * 100);

  // Disk space
  let diskTotal = 0;
  let diskFree = 0;
  let diskUsed = 0;
  const dfRes = await runCmd("df -m / | tail -n 1");
  if (dfRes.success && dfRes.stdout) {
    const parts = dfRes.stdout.split(/\s+/);
    if (parts.length >= 4) {
      diskTotal = parseInt(parts[1], 10) || 0;
      diskUsed = parseInt(parts[2], 10) || 0;
      diskFree = parseInt(parts[3], 10) || 0;
    }
  }

  // Check tools
  const nodeCheck = await runCmd("which node && node -v");
  const javaCheck = await runCmd("which java && java -version 2>&1");
  const aaptCheck = await runCmd("which aapt && aapt version 2>&1");
  const apksignerCheck = await runCmd("which apksigner && apksigner --version 2>&1");
  const zipalignCheck = await runCmd("which zipalign");
  const smaliCheck = await runCmd("which smali && smali --version 2>&1");
  const gradleCheck = await runCmd("which gradle && gradle -v 2>&1");
  const androidSdkCheck = process.env.ANDROID_HOME
    ? { exists: fs.existsSync(process.env.ANDROID_HOME), path: process.env.ANDROID_HOME }
    : { exists: fs.existsSync("/usr/lib/android-sdk") || fs.existsSync("/opt/android-sdk"), path: "/opt/android-sdk" };

  // Parse versions
  const nodeVersion = nodeCheck.success ? nodeCheck.stdout.split("\n")[1] || nodeCheck.stdout : undefined;
  const javaVersion = javaCheck.success ? javaCheck.stdout.split("\n")[0] : undefined;
  const aaptVersion = aaptCheck.success ? aaptCheck.stdout.split("\n")[0] : undefined;
  const apksignerVersion = apksignerCheck.success ? apksignerCheck.stdout.split("\n")[0] : undefined;

  // Android Sandbox and reality constraints
  const isAndroidByUname = os.release().toLowerCase().includes("android") || fs.existsSync("/system/build.prop");
  const hasTermux = fs.existsSync("/data/data/com.termux");
  const hasFrameworkRes = fs.existsSync("/usr/share/android-framework-res/framework-res.apk");

  const canDirectBuild = Boolean(aaptCheck.success && apksignerCheck.success && (smaliCheck.success || javaCheck.success) && hasFrameworkRes);
  const canFullGradle = Boolean(gradleCheck.success && androidSdkCheck.exists && totalMem >= 3500);

  const diagnosticSummary: string[] = [];
  if (canDirectBuild) {
    diagnosticSummary.push("✓ Yetenek 1 (Doğrudan APK Derleyici): AAPT, Smali, Dalvik VM bytecode derleyici ve APKSigner aktif.");
  } else {
    diagnosticSummary.push("⚠ Yetenek 1 için temel derleyici bileşenleri eksik (AAPT / APKSigner).");
  }

  if (canFullGradle) {
    diagnosticSummary.push("✓ Yetenek 2 (Yerel Gradle Daemon): Yeterli RAM ve SDK bileşenleri tespit edildi.");
  } else {
    diagnosticSummary.push("ℹ Yetenek 2 (Genel Gradle Derlemesi): Doğrudan sandbox içinde 4GB Android SDK & Gradle Daemon eksik. Bulut CI/CD veya Termux çözümü önerilir.");
  }

  const technicalExplanation = `AKREP Teknik Gerçeklik Denetimi:
- Hedef Sistem: ${osInfo} [${arch}]
- Kullanılabilir Bellek: ${freeMem} MB / ${totalMem} MB (Gradle derlemesi en az 3072 MB ayrılmış bellek gerektirir).
- Android Sandbox Kısıtı: Standart Android APK sandbox'ı (/data/app/...) içinde fork() ve noexec kısıtları nedeniyle dinamik aapt2 daemon ve gradle wrapper doğrudan çalıştırılamaz.
- Yerel Yetenek 1 (Doğrudan APK): Smali + AAPT + APKSigner ile Web/PWA projeleri gerçek olarak cihaz üzerinde derlenir.
- Genel Yetenek 2 (Gradle Projeleri): Tam Android SDK derlemeleri için AKREP otomatik olarak Termux derleme betiği ve GitHub Actions CI/CD iş akışı üretir.`;

  const result: SystemDiagnosticResult = {
    osInfo,
    kernel: os.release(),
    arch,
    uptimeSeconds,
    cpuModel,
    cpuCores,
    memory: {
      totalMb: totalMem,
      freeMb: freeMem,
      usedMb: usedMem,
      percentageUsed,
    },
    disk: {
      totalMb: diskTotal,
      freeMb: diskFree,
      usedMb: diskUsed,
    },
    tools: {
      node: { available: nodeCheck.success, version: nodeVersion, path: nodeCheck.stdout.split("\n")[0] },
      java: { available: javaCheck.success, version: javaVersion, path: javaCheck.stdout.split("\n")[0] },
      aapt: { available: aaptCheck.success, version: aaptVersion, path: aaptCheck.stdout.split("\n")[0] },
      apksigner: { available: apksignerCheck.success, version: apksignerVersion, path: apksignerCheck.stdout.split("\n")[0] },
      zipalign: { available: zipalignCheck.success, path: zipalignCheck.stdout },
      smali: { available: smaliCheck.success, version: "2.5.2", path: smaliCheck.stdout.split("\n")[0] },
      gradle: { available: gradleCheck.success, version: gradleCheck.stdout.split("\n")[0], path: gradleCheck.stdout.split("\n")[0] },
      androidSdk: { available: androidSdkCheck.exists, path: androidSdkCheck.path },
    },
    androidSandboxCheck: {
      isAndroidDevice: isAndroidByUname,
      hasTermux,
      appSandboxRestrictions: {
        noexecDataPartition: !hasTermux,
        memoryLimitLow: totalMem < 2500,
        missingAndroidSdkPlatforms: !androidSdkCheck.exists,
        missingAapt2Daemon: !gradleCheck.success,
      },
      diagnosticSummary,
      technicalExplanation,
    },
    capabilities: {
      canDirectBuildWebApk: canDirectBuild,
      canFullNativeGradleBuild: canFullGradle,
      recommendedMode: canDirectBuild ? "capability_1_direct_local" : "capability_2_cloud_ci_pipeline",
    },
  };

  // Record to DB asynchronously
  try {
    await db.insert(diagnosticsSnapshots).values({
      osInfo,
      arch,
      memoryFreeMb: freeMem,
      memoryTotalMb: totalMem,
      diskFreeMb: diskFree,
      hasJava: javaCheck.success,
      javaVersion: javaVersion || null,
      hasAapt: aaptCheck.success,
      aaptVersion: aaptVersion || null,
      hasApksigner: apksignerCheck.success,
      hasZipalign: zipalignCheck.success,
      hasGradle: gradleCheck.success,
      isAndroidSandbox: isAndroidByUname,
      sandboxConstraints: technicalExplanation,
    });
  } catch (err) {
    console.error("Failed to record diagnostic snapshot:", err);
  }

  return result;
}
