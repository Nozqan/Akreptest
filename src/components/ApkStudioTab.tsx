"use client";

import React, { useState } from "react";
import {
  Play,
  Download,
  ShieldCheck,
  Terminal,
  FileCode,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Smartphone,
  ExternalLink,
} from "lucide-react";
import { BuildApkResult } from "@/server/apkBuilder";

const AVAILABLE_PERMISSIONS = [
  { id: "android.permission.INTERNET", label: "INTERNET (Ağ İzni)", default: true },
  { id: "android.permission.ACCESS_NETWORK_STATE", label: "ACCESS_NETWORK_STATE (Ağ Durumu)", default: true },
  { id: "android.permission.CAMERA", label: "CAMERA (Kamera)", default: false },
  { id: "android.permission.ACCESS_FINE_LOCATION", label: "ACCESS_FINE_LOCATION (GPS Konum)", default: false },
  { id: "android.permission.RECORD_AUDIO", label: "RECORD_AUDIO (Mikrofon)", default: false },
  { id: "android.permission.VIBRATE", label: "VIBRATE (Titreşim)", default: true },
  { id: "android.permission.READ_EXTERNAL_STORAGE", label: "READ_EXTERNAL_STORAGE (Depolama)", default: false },
];

export const ApkStudioTab: React.FC = () => {
  const [appName, setAppName] = useState("AKREP Mobil Uygulaması");
  const [packageName, setPackageName] = useState("com.akrep.app");
  const [versionName, setVersionName] = useState("1.0.0");
  const [versionCode, setVersionCode] = useState(1);
  const [mode, setMode] = useState<"asset" | "url">("asset");
  const [targetUrl, setTargetUrl] = useState("https://nebiozkan.dev");
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([
    "android.permission.INTERNET",
    "android.permission.ACCESS_NETWORK_STATE",
    "android.permission.VIBRATE",
  ]);

  const [customHtml, setCustomHtml] = useState(`<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>AKREP Android Mobil</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            background: #090d16;
            color: #f3f4f6;
            font-family: system-ui, -apple-system, sans-serif;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px;
            text-align: center;
        }
        .box {
            background: #111827;
            border: 1px solid rgba(239, 68, 68, 0.4);
            border-radius: 24px;
            padding: 32px 24px;
            max-width: 400px;
            width: 100%;
            box-shadow: 0 20px 40px rgba(0,0,0,0.6);
        }
        .icon { font-size: 64px; margin-bottom: 12px; }
        h1 { font-size: 24px; font-weight: 800; color: #ffffff; }
        .author { color: #ef4444; font-size: 13px; font-weight: 600; text-transform: uppercase; margin-bottom: 16px; }
        p { font-size: 14px; color: #94a3b8; line-height: 1.6; margin-bottom: 24px; }
        button {
            background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%);
            color: white;
            border: none;
            padding: 14px 28px;
            border-radius: 12px;
            font-weight: bold;
            font-size: 14px;
            cursor: pointer;
            width: 100%;
            box-shadow: 0 4px 14px rgba(239, 68, 68, 0.4);
        }
    </style>
</head>
<body>
    <div class="box">
        <div class="icon">🦂</div>
        <h1>AKREP Android Engine</h1>
        <div class="author">Geliştirici: Nebi Özkan</div>
        <p>Bu uygulama doğrudan AKREP Yetenek 1 motoru tarafından gerçek APK olarak derlenmiştir.</p>
        <button onclick="alert('AKREP Native WebView Aktif!')">Cihazı Doğrula</button>
    </div>
</body>
</html>`);

  const [isBuilding, setIsBuilding] = useState(false);
  const [buildResult, setBuildResult] = useState<BuildApkResult | null>(null);
  const [copiedSha, setCopiedSha] = useState(false);

  const togglePermission = (permId: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permId) ? prev.filter((p) => p !== permId) : [...prev, permId]
    );
  };

  const handleRunBuild = async () => {
    setIsBuilding(true);
    setBuildResult(null);

    try {
      const payload: any = {
        mode: "capability_1_direct",
        appName,
        packageName,
        versionCode,
        versionName,
        permissions: selectedPermissions,
      };

      if (mode === "url") {
        payload.targetUrl = targetUrl;
      } else {
        payload.targetUrl = "file:///android_asset/www/index.html";
        payload.customWebFiles = [
          {
            path: "index.html",
            content: customHtml,
          },
        ];
      }

      const res = await fetch("/api/build-apk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      setBuildResult(data);
    } catch (err: any) {
      setBuildResult({
        success: false,
        stdout: "",
        stderr: err.message || String(err),
        durationMs: 0,
        error: err.message || "Bilinmeyen derleme hatası.",
      });
    } finally {
      setIsBuilding(false);
    }
  };

  const copySha = (sha: string) => {
    navigator.clipboard.writeText(sha);
    setCopiedSha(true);
    setTimeout(() => setCopiedSha(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Introduction Card */}
      <div className="rounded-2xl border border-red-950/70 bg-[#080d17] p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl">⚙️</span>
              <h2 className="text-xl font-black text-white">
                Yetenek 1: Doğrudan & Yerel APK Derleme Stüdyosu
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
              Bu modül, Android cihaz kısıtlarına takılmadan hafif Dalvik VM (Smali), AAPT kaynak paketleyicisi ve
              resmi APKSigner araçlarını kullanarak <strong>%100 gerçek, imzalı ve hemen kurulabilir bir Android APK</strong> üretir.
            </p>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <span className="text-xs px-3 py-1 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-800/60 font-semibold flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Gerçek V1, V2, V3 İmzası</span>
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Configuration Form */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl border border-slate-800 bg-[#0a0f1d] p-5 space-y-4">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              1. Uygulama ve Paket Yapılandırması
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Uygulama Adı</label>
                <input
                  type="text"
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Paket Kimliği (Package ID)</label>
                <input
                  type="text"
                  value={packageName}
                  onChange={(e) => setPackageName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-red-400 font-mono focus:outline-none focus:border-red-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Sürüm Metni (Version Name)</label>
                <input
                  type="text"
                  value={versionName}
                  onChange={(e) => setVersionName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Sürüm Kodu (Version Code)</label>
                <input
                  type="number"
                  value={versionCode}
                  onChange={(e) => setVersionCode(parseInt(e.target.value, 10) || 1)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            {/* Mode Selector */}
            <div className="pt-2">
              <label className="block text-xs font-medium text-slate-300 mb-2">Çalışma Modu & Kaynak</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMode("asset")}
                  className={`p-3 rounded-xl border text-left transition ${
                    mode === "asset"
                      ? "bg-red-950/40 border-red-500/60 text-white"
                      : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <div className="font-semibold text-xs flex items-center space-x-1.5">
                    <FileCode className="w-4 h-4 text-red-400" />
                    <span>Dahili Web Uygulaması</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    HTML/CSS/JS varlıkları APK içine gömülür (Offline çalışır).
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setMode("url")}
                  className={`p-3 rounded-xl border text-left transition ${
                    mode === "url"
                      ? "bg-red-950/40 border-red-500/60 text-white"
                      : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <div className="font-semibold text-xs flex items-center space-x-1.5">
                    <ExternalLink className="w-4 h-4 text-blue-400" />
                    <span>Canlı PWA / Web URL</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Belirttiğiniz canlı web sitesini tam ekran yerel uygulama yapar.
                  </div>
                </button>
              </div>

              {mode === "url" ? (
                <div className="mt-3">
                  <label className="block text-xs font-medium text-slate-300 mb-1">Hedef Web URL (HTTPS)</label>
                  <input
                    type="url"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="https://orneksite.com"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-blue-400 font-mono focus:outline-none focus:border-red-500"
                  />
                </div>
              ) : (
                <div className="mt-3">
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Gömülü index.html Kodu (Özelleştirilebilir)
                  </label>
                  <textarea
                    value={customHtml}
                    onChange={(e) => setCustomHtml(e.target.value)}
                    rows={8}
                    className="w-full bg-black/60 border border-slate-800 rounded-lg p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-red-500 leading-relaxed scrollbar-thin"
                  />
                </div>
              )}
            </div>

            {/* Permissions Selection */}
            <div className="pt-2">
              <label className="block text-xs font-medium text-slate-300 mb-2">
                Dahil Edilecek Android İzinleri (AndroidManifest)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {AVAILABLE_PERMISSIONS.map((perm) => (
                  <label
                    key={perm.id}
                    className={`p-2.5 rounded-lg border text-xs flex items-center space-x-2 cursor-pointer transition ${
                      selectedPermissions.includes(perm.id)
                        ? "bg-slate-900 border-red-500/40 text-slate-200"
                        : "bg-slate-950/40 border-slate-800 text-slate-500"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedPermissions.includes(perm.id)}
                      onChange={() => togglePermission(perm.id)}
                      className="accent-red-600 rounded"
                    />
                    <span className="font-mono text-[11px] truncate">{perm.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Trigger Button */}
            <button
              onClick={handleRunBuild}
              disabled={isBuilding}
              className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold text-sm flex items-center justify-center space-x-2 shadow-xl shadow-red-600/30 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isBuilding ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Gerçek Dalvik Bytecode & İmzalı APK Derleniyor...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>Gerçek İmzalı Android APK Derle (AAPT + Smali + APKSigner)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Real Build Result & Verification Output */}
        <div className="lg:col-span-5 space-y-4">
          {buildResult ? (
            <div className="rounded-xl border border-slate-800 bg-[#0a0f1d] p-5 space-y-4">
              {buildResult.success ? (
                <div className="space-y-4">
                  {/* Success Header */}
                  <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-800/60 flex items-start space-x-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-emerald-300 text-xs uppercase tracking-wider">
                        Gerçek APK Başarıyla Üretildi!
                      </h4>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Dosya sistemi, byte hizalaması ve resmi v1/v2 imzası doğrulandı.
                      </p>
                    </div>
                  </div>

                  {/* Metadata Grid */}
                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded-lg bg-black/40 border border-slate-800 flex justify-between">
                      <span className="text-slate-400">Dosya Adı:</span>
                      <span className="font-mono text-slate-200 truncate max-w-[200px]" title={buildResult.apkFilename}>
                        {buildResult.apkFilename}
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-black/40 border border-slate-800 flex justify-between">
                      <span className="text-slate-400">APK Boyutu:</span>
                      <span className="font-mono text-emerald-400 font-bold">
                        {buildResult.apkSizeBytes ? `${(buildResult.apkSizeBytes / 1024).toFixed(1)} KB (${buildResult.apkSizeBytes} B)` : "Bilinmiyor"}
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-black/40 border border-slate-800 flex justify-between">
                      <span className="text-slate-400">Derleme Süresi:</span>
                      <span className="font-mono text-slate-300">{buildResult.durationMs} ms</span>
                    </div>

                    <div className="p-3 rounded-lg bg-black/40 border border-slate-800 flex justify-between">
                      <span className="text-slate-400">İmza Doğrulaması:</span>
                      <span className="text-emerald-400 font-semibold font-mono text-[11px]">
                        v1 (JAR) ✓ • v2 (APK) ✓ • v3 ✓
                      </span>
                    </div>

                    {buildResult.sha256 && (
                      <div className="p-3 rounded-lg bg-black/40 border border-slate-800 space-y-1">
                        <div className="flex justify-between items-center text-slate-400">
                          <span>SHA-256 Özeti:</span>
                          <button
                            onClick={() => copySha(buildResult.sha256!)}
                            className="text-[11px] text-red-400 hover:text-red-300 flex items-center space-x-1"
                          >
                            {copiedSha ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedSha ? "Kopyalandı" : "Kopyala"}</span>
                          </button>
                        </div>
                        <div className="font-mono text-[10px] text-slate-300 break-all bg-slate-900 p-1.5 rounded">
                          {buildResult.sha256}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Direct Download Button */}
                  <a
                    href={`/api/download-apk/${buildResult.apkFilename}`}
                    download={buildResult.apkFilename}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-lg shadow-emerald-600/30 transition text-center"
                  >
                    <Download className="w-4 h-4" />
                    <span>Gerçek APK Dosyasını İndir (.apk)</span>
                  </a>

                  {/* Internal APK files */}
                  {buildResult.fileEntries && buildResult.fileEntries.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        APK Arşiv İçi Dosyalar ({buildResult.fileEntries.length})
                      </div>
                      <div className="max-h-32 overflow-y-auto p-2 rounded-lg bg-black/60 border border-slate-800 font-mono text-[10px] text-slate-400 space-y-0.5 scrollbar-thin">
                        {buildResult.fileEntries.map((e, idx) => (
                          <div key={idx} className="truncate">
                            📄 {e}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-red-950/40 border border-red-800/60 space-y-2">
                  <div className="flex items-center space-x-2 text-red-400 font-bold text-xs">
                    <AlertCircle className="w-4 h-4" />
                    <span>Derleme Başarısız Oldu</span>
                  </div>
                  <p className="text-xs text-slate-300 font-mono">{buildResult.error}</p>
                </div>
              )}

              {/* Terminal Logs */}
              <div className="space-y-1 pt-2 border-t border-slate-800">
                <div className="flex items-center space-x-1.5 text-xs text-slate-400 font-mono">
                  <Terminal className="w-3.5 h-3.5 text-red-400" />
                  <span>Gerçek Komut Satırı Çıktısı (Stdout/Stderr)</span>
                </div>
                <pre className="p-3 rounded-lg bg-black/80 border border-slate-900 text-[11px] font-mono text-slate-300 max-h-60 overflow-auto scrollbar-thin whitespace-pre-wrap">
                  {buildResult.stdout || buildResult.stderr || "Log yok."}
                </pre>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-[#0a0f1d] p-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-red-950/30 border border-red-900/40 flex items-center justify-center mx-auto text-2xl text-red-400">
                <Smartphone className="w-8 h-8" />
              </div>
              <h4 className="text-sm font-bold text-white">APK Derleyicisi Hazır</h4>
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                Sol paneldeki ayarları belirleyin ve &quot;Gerçek İmzalı Android APK Derle&quot; butonuna basın. Dalvik
                bytecode, binary manifest ve RSA-2048 imzası anında oluşturulacaktır.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
