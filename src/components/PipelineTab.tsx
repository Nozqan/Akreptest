"use client";

import React, { useState } from "react";
import {
  Terminal,
  Cpu,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Play,
  Copy,
  Check,
  Download,
  Info,
  Server,
  Smartphone,
} from "lucide-react";

export const PipelineTab: React.FC = () => {
  const [isRunningCheck, setIsRunningCheck] = useState(false);
  const [checkResult, setCheckResult] = useState<any>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleRunGradlePreflight = async () => {
    setIsRunningCheck(true);
    setCheckResult(null);

    try {
      const res = await fetch("/api/build-apk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "capability_2_gradle",
          packageName: "com.akrep.nativeapp",
        }),
      });
      const data = await res.json();
      setCheckResult(data);
    } catch (err: any) {
      setCheckResult({
        success: false,
        failureReason: err.message || "Ağ hatası",
      });
    } finally {
      setIsRunningCheck(false);
    }
  };

  const copyText = (txt: string, key: string) => {
    navigator.clipboard.writeText(txt);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const termuxScript = `#!/data/data/com.termux/files/usr/bin/bash
# ==============================================================================
# AKREP Android Cihaz İçi Yerel Derleme Betiği (Termux)
# Geliştirici: Nebi Özkan • Marka: AKREP
# ==============================================================================
set -e

echo "[AKREP] Termux ortamı kontrol ediliyor..."
pkg update -y
pkg install -y openjdk-17 aapt zipalign apksigner git wget unzip

echo "[AKREP] Java ve Derleyici Sürümü Doğrulanıyor..."
java -version

echo "[AKREP] Proje dizinine geçiliyor ve izinler veriliyor..."
chmod +x gradlew
./gradlew assembleRelease --stacktrace

echo "[AKREP] Derleme başarıyla tamamlandı! Üretilen APK:"
ls -lh app/build/outputs/apk/release/*.apk
`;

  const githubWorkflow = `name: AKREP Otomatik APK Derleme Pipeline
# Geliştirici: Nebi Özkan - AKREP Mimari Motoru

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    name: Android Release APK Derle ve İmzala
    runs-on: ubuntu-latest
    steps:
      - name: Kaynak Kodu Klonla
        uses: actions/checkout@v4

      - name: OpenJDK 17 Kurulumu
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'
          cache: 'gradle'

      - name: Android SDK ve Build-Tools Ayarla
        uses: android-actions/setup-android@v3

      - name: Gradle İzinlerini Ver
        run: chmod +x gradlew

      - name: Release APK Derle
        run: ./gradlew assembleRelease --no-daemon --stacktrace

      - name: Üretilen APK'yı Yükle (Artifact)
        uses: actions/upload-artifact@v4
        with:
          name: akrep-release-apk
          path: app/build/outputs/apk/**/*.apk
`;

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="rounded-2xl border border-red-950/70 bg-[#080d17] p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <Terminal className="w-5 h-5 text-red-500" />
              <h2 className="text-xl font-black text-white">
                Yetenek 2: Gradle Motoru, Teknik Kısıtlar ve CI/CD Pipeline
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
              Geliştirici: <strong className="text-slate-200">Nebi Özkan</strong> • Tam Gradle / Kotlin / C++ NDK projeleri
              için cihaz içi kısıt denetimi, şeffaf teşhis ve hazır derleme otomasyonları.
            </p>
          </div>

          <button
            onClick={handleRunGradlePreflight}
            disabled={isRunningCheck}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold text-xs flex items-center space-x-2 shadow-lg shadow-red-600/30 transition disabled:opacity-50 shrink-0"
          >
            {isRunningCheck ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Yerel Gradle Denetleniyor...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Yerel Gradle Ön Denetimini Başlat</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Check Result Banner if triggered */}
      {checkResult && (
        <div className="rounded-2xl border border-amber-900/60 bg-[#0c1220] p-6 space-y-4 shadow-xl">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="font-bold text-white text-sm flex items-center space-x-2">
                <span>Teknik Gerçeklik Raporu: {checkResult.status}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Gerçek Süre: {checkResult.durationMs} ms
                </span>
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed font-mono">
                {checkResult.failureReason}
              </p>
            </div>
          </div>

          {/* Missing dependencies */}
          {checkResult.missingDependencies && (
            <div className="p-4 rounded-xl bg-black/50 border border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-red-400 uppercase tracking-wider flex items-center space-x-2">
                <span>Eksik Gerçek Bağımlılıklar:</span>
              </div>
              <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                {checkResult.missingDependencies.map((dep: string, idx: number) => (
                  <li key={idx} className="font-mono text-slate-300">
                    {dep}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Terminal log output */}
          <div className="space-y-1">
            <div className="text-[11px] font-mono text-slate-400">Komut Satırı Ön Denetim Günlüğü:</div>
            <pre className="p-3 rounded-lg bg-black/80 border border-slate-900 font-mono text-xs text-amber-300/90 whitespace-pre-wrap max-h-48 overflow-y-auto">
              {checkResult.stdout || checkResult.stderr}
            </pre>
          </div>
        </div>
      )}

      {/* Deep Technical Explanation: The 4 Truths */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Truth 1: Android Sandbox Constraints */}
        <div className="rounded-xl border border-slate-800 bg-[#0a0f1d] p-5 space-y-3">
          <div className="flex items-center space-x-2 text-red-400 font-bold text-xs uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4" />
            <span>1. Neden Android Sandbox İçi Gradle Derlemesi Kısıtlıdır?</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Standart bir Android uygulaması kendi yalıtılmış UID sandbox&apos;ı (örn. <code>u0_a123</code>) içinde
            çalışır. SELinux güvenlik politikası gereği <code>/data/app/</code> veya <code>/data/data/</code> dizinlerindeki
            dinamik ELF ikililerinin (aapt2, javac, d8) yürütülmesi engellenir. Ayrıca Gradle daemon için gereken
            en az <strong>2.5 GB heap RAM</strong> Android işletim sistemi tarafından arka plan kısıtları nedeniyle
            sonlandırılır (OOM Killer).
          </p>
        </div>

        {/* Truth 2: What is Missing? */}
        <div className="rounded-xl border border-slate-800 bg-[#0a0f1d] p-5 space-y-3">
          <div className="flex items-center space-x-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4" />
            <span>2. Hangi Gerçek Bağımlılıklar Eksiktir?</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Genel bir Gradle derlemesi için; <strong>Android SDK Platform 34 (android.jar)</strong>,
            <strong>Build-Tools 34.0.0 (aapt2 deamon)</strong> ve <strong>Maven repository</strong> bağımlılıkları gerekir.
            Bu paketler toplamda ~4-6 GB disk alanı ve yüksek bellek tüketimi gerektirir.
          </p>
        </div>

        {/* Truth 3: Termux On-Device Native Solution */}
        <div className="rounded-xl border border-slate-800 bg-[#0a0f1d] p-5 space-y-3">
          <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <Smartphone className="w-4 h-4" />
            <span>3. Çözüm A: Termux İle Cihaz İçi Yerel Derleme</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Android cihaz üzerinde gerçek terminal erişimi sağlayan <strong>Termux</strong> uygulamasında SELinux
            kısıtlamaları proot veya dahili paket yöneticisi ile aşılır. AKREP tarafından üretilen hazır betik ile
            cihazınızda doğrudan derleme yapabilirsiniz.
          </p>
        </div>

        {/* Truth 4: Cloud CI/CD Automation */}
        <div className="rounded-xl border border-slate-800 bg-[#0a0f1d] p-5 space-y-3">
          <div className="flex items-center space-x-2 text-blue-400 font-bold text-xs uppercase tracking-wider">
            <Server className="w-4 h-4" />
            <span>4. Çözüm B: GitHub Actions / Cloud CI</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            GitHub Actions, Ubuntu koşucuları üzerinde 7GB RAM ve resmi Android SDK ile donatılmıştır. AKREP&apos;in
            hazırladığı tek dosyalık iş akışı ile reponuza her commit attığınızda gerçek signed APK otomatik üretilir.
          </p>
        </div>
      </div>

      {/* Code Blocks */}
      <div className="space-y-4">
        {/* Termux Code Card */}
        <div className="rounded-xl border border-slate-800 bg-[#090d16] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-base">📱</span>
              <h3 className="font-bold text-white text-xs">
                Termux Android Cihaz İçi Derleme Betiği (akrep-termux-build.sh)
              </h3>
            </div>
            <button
              onClick={() => copyText(termuxScript, "termux")}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center space-x-1.5 transition"
            >
              {copiedKey === "termux" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === "termux" ? "Kopyalandı" : "Betiği Kopyala"}</span>
            </button>
          </div>
          <pre className="p-3 rounded-lg bg-black/60 border border-slate-900 font-mono text-xs text-emerald-400 overflow-x-auto max-h-52">
            {termuxScript}
          </pre>
        </div>

        {/* GitHub Actions Code Card */}
        <div className="rounded-xl border border-slate-800 bg-[#090d16] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-base">☁️</span>
              <h3 className="font-bold text-white text-xs">
                GitHub Actions Otomatik CI/CD İş Akışı (.github/workflows/akrep-build.yml)
              </h3>
            </div>
            <button
              onClick={() => copyText(githubWorkflow, "github")}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center space-x-1.5 transition"
            >
              {copiedKey === "github" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === "github" ? "Kopyalandı" : "İş Akışını Kopyala"}</span>
            </button>
          </div>
          <pre className="p-3 rounded-lg bg-black/60 border border-slate-900 font-mono text-xs text-slate-300 overflow-x-auto max-h-52">
            {githubWorkflow}
          </pre>
        </div>
      </div>
    </div>
  );
};
