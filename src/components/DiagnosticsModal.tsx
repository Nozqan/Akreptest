"use client";

import React from "react";
import { X, CheckCircle2, XCircle, AlertTriangle, Cpu, Terminal, Shield, HardDrive, Info } from "lucide-react";
import { SystemDiagnosticResult } from "@/server/environment";

interface DiagnosticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  diagnostics: SystemDiagnosticResult | null;
  onRefresh: () => void;
}

export const DiagnosticsModal: React.FC<DiagnosticsModalProps> = ({
  isOpen,
  onClose,
  diagnostics,
  onRefresh,
}) => {
  if (!isOpen || !diagnostics) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#0b0f19] border border-red-950/80 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-[0_0_50px_rgba(220,38,38,0.25)]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                <span>Teknik Gerçeklik ve Sistem Teşhisi</span>
                <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  AKREP Engine
                </span>
              </h2>
              <p className="text-xs text-slate-400">Geliştirici: Nebi Özkan • Gerçek Sistem Doğrulaması</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-300">
          {/* Zero Simulation Integrity Banner */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-red-950/40 via-slate-900 to-slate-900 border border-red-500/30 flex items-start space-x-3">
            <Shield className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-white text-xs uppercase tracking-wider mb-1">
                Sıfır Simülasyon ve Şeffaflık İlkesi
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                AKREP, Android cihazlar üzerindeki dosya sistemi kısıtlarını, hafıza limitlerini ve araç
                yoksunluklarını gizlemez. Yalnızca gerçek dosya ve gerçek derleme çıktıları &quot;Başarılı&quot; olarak
                raporlanır. Eksik araçlar ve Android sandbox kısıtları aşağıda ayrıntılı listelenmiştir.
              </p>
            </div>
          </div>

          {/* OS & Hardware Grid */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Donanım ve İşletim Sistemi
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-xs text-slate-500 mb-1">İşletim Sistemi</div>
                <div className="font-mono text-xs text-slate-200 truncate">{diagnostics.osInfo}</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-xs text-slate-500 mb-1">İşlemci Mimarisi</div>
                <div className="font-mono text-xs text-red-400 font-bold">
                  {diagnostics.arch} ({diagnostics.cpuCores} Çekirdek)
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-xs text-slate-500 mb-1">Kullanılabilir RAM</div>
                <div className="font-mono text-xs text-emerald-400 font-bold">
                  {diagnostics.memory.freeMb} MB / {diagnostics.memory.totalMb} MB (%{diagnostics.memory.percentageUsed} kullanımda)
                </div>
              </div>
            </div>
          </div>

          {/* Compiler Toolchain Status */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Android Derleme Araç Zinciri (Toolchain)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {/* Java */}
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">OpenJDK 17</div>
                  <div className="text-[11px] font-mono text-slate-500 truncate max-w-[130px]">
                    {diagnostics.tools.java.version || "Yok"}
                  </div>
                </div>
                {diagnostics.tools.java.available ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                )}
              </div>

              {/* AAPT */}
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">AAPT Kaynak Derleyici</div>
                  <div className="text-[11px] font-mono text-slate-500 truncate max-w-[130px]">
                    {diagnostics.tools.aapt.version || "Yok"}
                  </div>
                </div>
                {diagnostics.tools.aapt.available ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                )}
              </div>

              {/* APKSigner */}
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">APKSigner (v1/v2/v3)</div>
                  <div className="text-[11px] font-mono text-slate-500 truncate max-w-[130px]">
                    {diagnostics.tools.apksigner.version || "Aktif"}
                  </div>
                </div>
                {diagnostics.tools.apksigner.available ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                )}
              </div>

              {/* Smali */}
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">Smali Dalvik VM</div>
                  <div className="text-[11px] font-mono text-slate-500 truncate max-w-[130px]">
                    {diagnostics.tools.smali.version || "Aktif"}
                  </div>
                </div>
                {diagnostics.tools.smali.available ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                )}
              </div>
            </div>
          </div>

          {/* Android Sandbox Evaluation */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
            <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Android Sandbox ve Mimari Değerlendirmesi</span>
            </h4>
            <div className="text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed bg-black/50 p-3 rounded-lg border border-slate-800">
              {diagnostics.androidSandboxCheck.technicalExplanation}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <span className="text-xs text-slate-500 font-mono">
            Rapor Zamanı: {new Date().toLocaleTimeString()}
          </span>
          <div className="flex space-x-2">
            <button
              onClick={onRefresh}
              className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white text-xs font-medium transition"
            >
              Yenile
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 text-xs font-semibold transition"
            >
              Kapat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
