"use client";

import React from "react";
import { Cpu, HardDrive, ShieldCheck, RefreshCw, Terminal, Layers } from "lucide-react";
import { SystemDiagnosticResult } from "@/server/environment";

interface HeaderProps {
  diagnostics: SystemDiagnosticResult | null;
  onRefreshDiagnostics: () => void;
  onOpenDiagnosticsModal: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  diagnostics,
  onRefreshDiagnostics,
  onOpenDiagnosticsModal,
  activeTab,
  setActiveTab,
}) => {
  return (
    <header className="border-b border-red-950/60 bg-[#070b12]/95 backdrop-blur sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand & Dev Info */}
          <div className="flex items-center space-x-4">
            <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-red-600 to-red-950 border border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.35)]">
              <span className="text-2xl select-none">🦂</span>
              <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border border-slate-900"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-black tracking-wider text-white">AKREP</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 tracking-widest uppercase">
                  v2.6 Enterprise
                </span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-slate-400">
                <span>Geliştirici:</span>
                <strong className="text-slate-200 font-semibold tracking-wide">Nebi Özkan</strong>
                <span className="text-red-500/60">•</span>
                <span className="text-slate-400 hidden sm:inline">Android Gerçek Derleme ve Analiz İstasyonu</span>
              </div>
            </div>
          </div>

          {/* Real System Telemetry Quick Bar */}
          <div className="hidden lg:flex items-center space-x-4 text-xs font-mono">
            {diagnostics ? (
              <>
                <div
                  onClick={onOpenDiagnosticsModal}
                  className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300 hover:border-red-500/40 cursor-pointer transition"
                  title="Donanım ve İşletim Sistemi Teşhisi"
                >
                  <Cpu className="w-3.5 h-3.5 text-red-400" />
                  <span>{diagnostics.arch}</span>
                  <span className="text-slate-500">|</span>
                  <HardDrive className="w-3.5 h-3.5 text-blue-400" />
                  <span>{diagnostics.memory.freeMb}M Boş</span>
                </div>

                <div
                  onClick={onOpenDiagnosticsModal}
                  className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-emerald-300 hover:border-emerald-500/50 cursor-pointer transition"
                  title="Yetenek 1: AAPT & Smali Derleyicisi Aktif"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Yetenek 1: AAPT/Smali Aktif</span>
                </div>

                <button
                  onClick={onRefreshDiagnostics}
                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition"
                  title="Teşhisi Yenile"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <div className="text-slate-500">Sistem denetleniyor...</div>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 border-t border-slate-800/80 pt-2 pb-2 overflow-x-auto text-sm font-medium scrollbar-none">
          <button
            onClick={() => setActiveTab("analyzer")}
            className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition shrink-0 ${
              activeTab === "analyzer"
                ? "bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                : "text-slate-300 hover:bg-slate-900 hover:text-white"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>1. ZIP İnceleme & Analiz</span>
          </button>

          <button
            onClick={() => setActiveTab("studio")}
            className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition shrink-0 ${
              activeTab === "studio"
                ? "bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                : "text-slate-300 hover:bg-slate-900 hover:text-white"
            }`}
          >
            <span className="text-base leading-none">⚙</span>
            <span>2. Yetenek 1: Doğrudan APK Üretimi</span>
          </button>

          <button
            onClick={() => setActiveTab("pipeline")}
            className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition shrink-0 ${
              activeTab === "pipeline"
                ? "bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                : "text-slate-300 hover:bg-slate-900 hover:text-white"
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>3. Yetenek 2: Gradle & CI/CD Pipeline</span>
          </button>

          <button
            onClick={() => setActiveTab("diagnostics")}
            className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition shrink-0 ${
              activeTab === "diagnostics"
                ? "bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                : "text-slate-300 hover:bg-slate-900 hover:text-white"
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>4. Sistem Teşhisi & Kısıtlar</span>
          </button>

          <button
            onClick={() => setActiveTab("history")}
            className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition shrink-0 ${
              activeTab === "history"
                ? "bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                : "text-slate-300 hover:bg-slate-900 hover:text-white"
            }`}
          >
            <span>📜 Proje & Çıktı Arşivi</span>
          </button>
        </div>
      </div>
    </header>
  );
};
