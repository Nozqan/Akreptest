"use client";

import React from "react";
import { Cpu, HardDrive, CheckCircle2, XCircle, AlertTriangle, Shield, RefreshCw } from "lucide-react";
import { SystemDiagnosticResult } from "@/server/environment";

interface DiagnosticsTabProps {
  diagnostics: SystemDiagnosticResult | null;
  onRefresh: () => void;
}

export const DiagnosticsTab: React.FC<DiagnosticsTabProps> = ({ diagnostics, onRefresh }) => {
  if (!diagnostics) {
    return (
      <div className="p-12 text-center text-slate-400 font-mono text-xs">
        Sistem donanım ve araç teşhisi taranıyor...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-red-950/70 bg-[#080d17] p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Cpu className="w-5 h-5 text-red-500" />
            <h2 className="text-xl font-black text-white">Sistem Teşhisi & Android Kısıt Değerlendirmesi</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Geliştirici: <strong className="text-slate-200">Nebi Özkan</strong> • Gerçek Linux & Android OS çekirdek, bellek ve derleyici telemetrisi.
          </p>
        </div>

        <button
          onClick={onRefresh}
          className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 hover:text-white font-semibold text-xs flex items-center space-x-2 transition shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Canlı Teşhisi Yenile</span>
        </button>
      </div>

      {/* Hardware & OS Telemetry */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#0a0f1d] border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-500 uppercase tracking-wider">İşletim Sistemi Çekirdeği</div>
          <div className="font-mono text-xs text-slate-200 font-bold">{diagnostics.osInfo}</div>
          <div className="text-[10px] text-slate-500 truncate">Kernel: {diagnostics.kernel}</div>
        </div>

        <div className="p-4 rounded-xl bg-[#0a0f1d] border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-500 uppercase tracking-wider">İşlemci (CPU) & Mimari</div>
          <div className="font-mono text-xs text-red-400 font-bold">{diagnostics.arch} ({diagnostics.cpuCores} Çekirdek)</div>
          <div className="text-[10px] text-slate-500 truncate">{diagnostics.cpuModel}</div>
        </div>

        <div className="p-4 rounded-xl bg-[#0a0f1d] border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-500 uppercase tracking-wider">RAM Bellek Durumu</div>
          <div className="font-mono text-xs text-emerald-400 font-bold">
            {diagnostics.memory.freeMb} MB Boş / {diagnostics.memory.totalMb} MB
          </div>
          <div className="text-[10px] text-slate-500">
            %{diagnostics.memory.percentageUsed} kullanımda ({diagnostics.memory.usedMb} MB)
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0a0f1d] border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-500 uppercase tracking-wider">Kök Disk Alanı</div>
          <div className="font-mono text-xs text-blue-400 font-bold">
            {Math.round(diagnostics.disk.freeMb / 1024)} GB Boş / {Math.round(diagnostics.disk.totalMb / 1024)} GB
          </div>
          <div className="text-[10px] text-slate-500">Kullanılan: {Math.round(diagnostics.disk.usedMb / 1024)} GB</div>
        </div>
      </div>

      {/* Toolchain Table */}
      <div className="rounded-xl border border-slate-800 bg-[#0a0f1d] p-5 space-y-4">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Derleme Araçları Durum Tablosu (Toolchain Matrix)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* AAPT */}
          <div className="p-3 rounded-lg bg-black/40 border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-white">AAPT (Android Asset Tool)</div>
              <div className="text-[11px] text-slate-400 font-mono truncate max-w-[140px]">
                {diagnostics.tools.aapt.version || "Yok"}
              </div>
            </div>
            {diagnostics.tools.aapt.available ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <XCircle className="w-5 h-5 text-red-400" />
            )}
          </div>

          {/* Smali */}
          <div className="p-3 rounded-lg bg-black/40 border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-white">Smali (Dalvik VM Bytecode)</div>
              <div className="text-[11px] text-slate-400 font-mono truncate max-w-[140px]">
                {diagnostics.tools.smali.version || "Aktif"}
              </div>
            </div>
            {diagnostics.tools.smali.available ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <XCircle className="w-5 h-5 text-red-400" />
            )}
          </div>

          {/* APKSigner */}
          <div className="p-3 rounded-lg bg-black/40 border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-white">APKSigner (v1/v2/v3)</div>
              <div className="text-[11px] text-slate-400 font-mono truncate max-w-[140px]">
                {diagnostics.tools.apksigner.version || "Aktif"}
              </div>
            </div>
            {diagnostics.tools.apksigner.available ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <XCircle className="w-5 h-5 text-red-400" />
            )}
          </div>

          {/* Zipalign */}
          <div className="p-3 rounded-lg bg-black/40 border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-white">Zipalign 4-Byte</div>
              <div className="text-[11px] text-slate-400 font-mono">Bellek Hizalayıcı</div>
            </div>
            {diagnostics.tools.zipalign.available ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <XCircle className="w-5 h-5 text-red-400" />
            )}
          </div>

          {/* Java */}
          <div className="p-3 rounded-lg bg-black/40 border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-white">OpenJDK 17</div>
              <div className="text-[11px] text-slate-400 font-mono truncate max-w-[140px]">
                {diagnostics.tools.java.version || "Yok"}
              </div>
            </div>
            {diagnostics.tools.java.available ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <XCircle className="w-5 h-5 text-red-400" />
            )}
          </div>

          {/* Node */}
          <div className="p-3 rounded-lg bg-black/40 border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-white">Node.js Motoru</div>
              <div className="text-[11px] text-slate-400 font-mono">{diagnostics.tools.node.version}</div>
            </div>
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>

          {/* Gradle */}
          <div className="p-3 rounded-lg bg-black/40 border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-white">Gradle Daemon</div>
              <div className="text-[11px] text-slate-400 font-mono">
                {diagnostics.tools.gradle.available ? "Kurulu" : "Yok (Yetenek 2 Bulut CI)"}
              </div>
            </div>
            {diagnostics.tools.gradle.available ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            )}
          </div>

          {/* Android SDK */}
          <div className="p-3 rounded-lg bg-black/40 border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-white">ANDROID_HOME SDK</div>
              <div className="text-[11px] text-slate-400 font-mono">
                {diagnostics.tools.androidSdk.available ? "Mevcut" : "Tanımlı Değil"}
              </div>
            </div>
            {diagnostics.tools.androidSdk.available ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            )}
          </div>
        </div>
      </div>

      {/* Android Sandbox Reality Statement */}
      <div className="rounded-xl border border-red-900/60 bg-[#0c1220] p-6 space-y-3">
        <h3 className="text-xs font-semibold text-red-400 uppercase tracking-wider flex items-center space-x-2">
          <Shield className="w-4 h-4" />
          <span>Nebi Özkan — AKREP Mimari & Android Sandbox Beyanı</span>
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed font-mono whitespace-pre-wrap bg-black/60 p-4 rounded-xl border border-slate-800">
          {diagnostics.androidSandboxCheck.technicalExplanation}
        </p>
      </div>
    </div>
  );
};
