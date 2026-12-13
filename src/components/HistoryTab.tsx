"use client";

import React, { useState, useEffect } from "react";
import { Download, Terminal, CheckCircle2, XCircle, AlertTriangle, RefreshCw, Clock, Layers } from "lucide-react";
import { Project, BuildRun } from "@/db/schema";

export const HistoryTab: React.FC = () => {
  const [projectsList, setProjectsList] = useState<Project[]>([]);
  const [runsList, setRunsList] = useState<BuildRun[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRunLog, setSelectedRunLog] = useState<BuildRun | null>(null);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();
      if (data.projects) setProjectsList(data.projects);
      if (data.buildRuns) setRunsList(data.buildRuns);
    } catch (err) {
      console.error("Geçmiş getirilemedi:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-red-950/70 bg-[#080d17] p-6 shadow-xl flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white flex items-center space-x-2">
            <span>📜 PostgreSQL Proje ve Derleme Arşivi</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Geliştirici: <strong className="text-slate-200">Nebi Özkan</strong> • Veritabanında saklanan analizler ve üretilen gerçek APK arşivi.
          </p>
        </div>

        <button
          onClick={fetchHistory}
          disabled={isLoading}
          className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition flex items-center space-x-2 text-xs font-semibold"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          <span>Yenile</span>
        </button>
      </div>

      {/* Generated APKs & Build Runs */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center space-x-2">
          <span>Üretilen APK&apos;lar ve Derleme İşlemleri ({runsList.length})</span>
        </h3>

        {runsList.length === 0 ? (
          <div className="p-8 rounded-xl bg-slate-900/60 border border-slate-800 text-center text-slate-400 text-xs">
            Henüz kayıtlı derleme çıktısı bulunamadı. &quot;Yetenek 1&quot; sekmesinden gerçek bir APK derleyebilirsiniz.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {runsList.map((run) => (
              <div
                key={run.id}
                className={`p-4 rounded-xl border flex flex-col justify-between ${
                  run.status === "success"
                    ? "bg-[#0b1322] border-emerald-900/40"
                    : run.status === "blocked_technical_constraint"
                    ? "bg-[#14121a] border-amber-900/40"
                    : "bg-[#160c0c] border-red-900/40"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-white truncate max-w-[220px]">
                      {run.apkFilename || `Derleme #${run.id}`}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded uppercase ${
                        run.status === "success"
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                          : run.status === "blocked_technical_constraint"
                          ? "bg-amber-500/20 text-amber-400 border border-amber-500/40"
                          : "bg-red-500/20 text-red-400 border border-red-500/40"
                      }`}
                    >
                      {run.status === "success" ? "Başarılı APK" : run.status === "blocked_technical_constraint" ? "Teknik Kısıt" : "Başarısız"}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-400 flex items-center space-x-3">
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>{new Date(run.createdAt).toLocaleString()}</span>
                    </span>
                    <span>•</span>
                    <span>{run.durationMs} ms</span>
                  </div>

                  {run.apkSizeBytes && (
                    <div className="text-xs text-slate-300 font-mono">
                      Boyut: <strong className="text-emerald-400">{(run.apkSizeBytes / 1024).toFixed(1)} KB</strong>
                    </div>
                  )}

                  {run.failureReason && (
                    <p className="text-[11px] text-amber-300 font-mono bg-black/40 p-2 rounded">
                      {run.failureReason.slice(0, 120)}...
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <button
                    onClick={() => setSelectedRunLog(run)}
                    className="text-xs text-slate-400 hover:text-white flex items-center space-x-1 transition"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>Logları İncele</span>
                  </button>

                  {run.status === "success" && run.apkFilename && (
                    <a
                      href={`/api/download-apk/${run.apkFilename}`}
                      download={run.apkFilename}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center space-x-1.5 transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>APK İndir</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Log Modal */}
      {selectedRunLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0b0f19] border border-slate-800 rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
              <h3 className="font-bold text-white text-sm font-mono">
                {selectedRunLog.apkFilename || `Derleme #${selectedRunLog.id}`} Günlüğü
              </h3>
              <button
                onClick={() => setSelectedRunLog(null)}
                className="text-slate-400 hover:text-white text-xs font-semibold px-2 py-1 rounded bg-slate-800"
              >
                Kapat
              </button>
            </div>
            <pre className="p-4 text-xs font-mono text-slate-300 overflow-y-auto max-h-[70vh] bg-black/80 whitespace-pre-wrap">
              {selectedRunLog.stdoutLog || selectedRunLog.stderrLog || "Log kaydı bulunamadı."}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
