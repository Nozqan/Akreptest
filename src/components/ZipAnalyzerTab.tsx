"use client";

import React, { useState } from "react";
import {
  UploadCloud,
  FileArchive,
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  FolderTree,
  Code2,
  Terminal,
  Download,
  Play,
  CheckCircle2,
  XCircle,
  FileText,
  Copy,
  Check,
} from "lucide-react";
import { ProjectAnalysisResult } from "@/server/projectAnalyzer";
import { CodeViewer } from "./CodeViewer";

interface ZipAnalyzerTabProps {
  onAnalyzeSample: (key: "pwa" | "native" | "capacitor") => void;
  onAnalyzeFile: (file: File) => void;
  isLoading: boolean;
  analysis: ProjectAnalysisResult | null;
  onBuildDirectFromProject: (analysis: ProjectAnalysisResult) => void;
  onAttemptGradleBuild: (analysis: ProjectAnalysisResult) => void;
}

export const ZipAnalyzerTab: React.FC<ZipAnalyzerTabProps> = ({
  onAnalyzeSample,
  onAnalyzeFile,
  isLoading,
  analysis,
  onBuildDirectFromProject,
  onAttemptGradleBuild,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<"security" | "files" | "dependencies" | "automation">("security");
  const [selectedFilePath, setSelectedFilePath] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedAction, setCopiedAction] = useState<string | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith(".zip")) {
        onAnalyzeFile(file);
      } else {
        alert("Lütfen geçerli bir .zip arşivi seçin.");
      }
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onAnalyzeFile(e.target.files[0]);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAction(label);
    setTimeout(() => setCopiedAction(null), 2000);
  };

  // Find currently selected file for CodeViewer
  const currentFile = analysis?.files.find((f) => f.path === selectedFilePath) || analysis?.files.find((f) => f.isText && f.snippet);

  return (
    <div className="space-y-6">
      {/* Upload & Sample Selector Hero */}
      <div className="rounded-2xl border border-red-950/70 bg-[#080d17] p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-black text-white flex items-center space-x-2">
              <FileArchive className="w-6 h-6 text-red-500" />
              <span>Android ZIP Proje İnceleme & Sınıflandırma</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Geliştirici: <strong className="text-slate-200">Nebi Özkan</strong> • Gerçek dosya sistemi analizi, Manifest & Gradle AST denetimi.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400">Örnek Proje Seçin:</span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => onAnalyzeSample("pwa")}
                disabled={isLoading}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 text-xs font-medium hover:bg-emerald-900/60 transition flex items-center space-x-1.5"
              >
                <span>🌐 PWA WebApp</span>
              </button>
              <button
                onClick={() => onAnalyzeSample("native")}
                disabled={isLoading}
                className="px-2.5 py-1.5 rounded-lg bg-amber-950/60 border border-amber-800/60 text-amber-300 text-xs font-medium hover:bg-amber-900/60 transition flex items-center space-x-1.5"
              >
                <span>🤖 Android Native Gradle</span>
              </button>
              <button
                onClick={() => onAnalyzeSample("capacitor")}
                disabled={isLoading}
                className="px-2.5 py-1.5 rounded-lg bg-blue-950/60 border border-blue-800/60 text-blue-300 text-xs font-medium hover:bg-blue-900/60 transition flex items-center space-x-1.5"
              >
                <span>⚡ Capacitor Hibrit</span>
              </button>
            </div>
          </div>
        </div>

        {/* Drag & Drop Box */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-8 text-center transition ${
            isDragging
              ? "border-red-500 bg-red-950/20"
              : "border-slate-800 hover:border-red-500/50 bg-slate-950/40"
          }`}
        >
          <UploadCloud className="w-12 h-12 text-red-500 mx-auto mb-3 animate-pulse" />
          <p className="text-sm font-semibold text-slate-200">
            ZIP Proje Dosyasını Buraya Sürükleyin veya Dosya Seçin
          </p>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Desteklenenler: Native Android Gradle, Flutter, React Native, PWA & HTML5, Capacitor (.zip)
          </p>
          <label className="inline-flex items-center px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs cursor-pointer shadow-lg shadow-red-600/30 transition">
            <span>Bilgisayardan veya Cihazdan ZIP Seç</span>
            <input
              type="file"
              accept=".zip"
              onChange={handleFileInput}
              className="hidden"
              disabled={isLoading}
            />
          </label>
        </div>

        {isLoading && (
          <div className="mt-4 p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center space-x-3 text-slate-300">
            <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-xs font-mono">Gerçek ZIP arşivi taranıyor ve AST analizi yapılıyor...</span>
          </div>
        )}
      </div>

      {/* Analysis Output Section */}
      {analysis && (
        <div className="space-y-6">
          {/* Metrics Overview Bar */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="p-4 rounded-xl bg-[#0a0f1d] border border-slate-800">
              <div className="text-[11px] text-slate-500 uppercase tracking-wider mb-1">Proje Tipi</div>
              <div className="font-bold text-white text-sm capitalize flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                <span>{analysis.projectType.replace("_", " ")}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0a0f1d] border border-slate-800">
              <div className="text-[11px] text-slate-500 uppercase tracking-wider mb-1">Paket Adı</div>
              <div className="font-mono text-xs text-red-400 truncate font-semibold" title={analysis.packageName}>
                {analysis.packageName}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0a0f1d] border border-slate-800">
              <div className="text-[11px] text-slate-500 uppercase tracking-wider mb-1">Sürüm & Hedef SDK</div>
              <div className="text-xs font-mono text-slate-300">
                v{analysis.versionName} ({analysis.versionCode}) • SDK {analysis.targetSdk}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0a0f1d] border border-slate-800">
              <div className="text-[11px] text-slate-500 uppercase tracking-wider mb-1">Dosya & Boyut</div>
              <div className="text-xs font-mono text-slate-300">
                {analysis.fileCount} dosya • {Math.round(analysis.totalSizeBytes / 1024)} KB
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0a0f1d] border border-slate-800">
              <div className="text-[11px] text-slate-500 uppercase tracking-wider mb-1">Güvenlik Skoru</div>
              <div className="flex items-center space-x-2">
                <div
                  className={`text-sm font-bold ${
                    analysis.securityAudit.score >= 80
                      ? "text-emerald-400"
                      : analysis.securityAudit.score >= 50
                      ? "text-amber-400"
                      : "text-red-400"
                  }`}
                >
                  {analysis.securityAudit.score}/100
                </div>
                <span className="text-[10px] text-slate-500">
                  ({analysis.permissions.filter((p) => p.risk === "DANGEROUS").length} Tehlikeli İzin)
                </span>
              </div>
            </div>
          </div>

          {/* Technical Reality & Build Decision Banner */}
          <div className="p-5 rounded-2xl bg-[#0d1424] border border-red-900/60 shadow-xl">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/40 text-xs font-bold uppercase tracking-wider">
                    Teknik Gerçeklik Değerlendirmesi
                  </span>
                  {analysis.technicalReality.canDirectBuildLocally ? (
                    <span className="text-xs text-emerald-400 flex items-center space-x-1 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Yetenek 1 Doğrudan Derlenebilir</span>
                    </span>
                  ) : (
                    <span className="text-xs text-amber-400 flex items-center space-x-1 font-semibold">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Yetenek 2 (Gradle / CI Pipeline) Gerektirir</span>
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                  {analysis.technicalReality.directBuildReason}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2 shrink-0">
                {analysis.technicalReality.canDirectBuildLocally ? (
                  <button
                    onClick={() => onBuildDirectFromProject(analysis)}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold text-xs flex items-center space-x-2 shadow-lg shadow-red-600/30 transition"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>Gerçek İmzalı APK Derle (Yetenek 1)</span>
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => onAttemptGradleBuild(analysis)}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center space-x-2 transition"
                    >
                      <Terminal className="w-3.5 h-3.5 text-amber-400" />
                      <span>Yerel Gradle Denetimi Çalıştır</span>
                    </button>

                    <button
                      onClick={() => onBuildDirectFromProject(analysis)}
                      className="px-4 py-2 rounded-xl bg-red-600/90 hover:bg-red-600 text-white font-semibold text-xs flex items-center space-x-2 shadow-lg shadow-red-600/20 transition"
                      title="Proje arayüzünü doğrudan WebView mimarisiyle APK'ya dönüştürür"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Web Motoruyla APK Paketle</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* If native project has technical constraints, show explicit breakdown */}
            {!analysis.technicalReality.canDirectBuildLocally && (
              <div className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-black/40 border border-slate-800">
                  <div className="font-semibold text-red-400 mb-1 flex items-center space-x-1.5">
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Eksik Gerçek Bağımlılıklar:</span>
                  </div>
                  <ul className="list-disc list-inside text-slate-400 space-y-0.5">
                    {analysis.technicalReality.missingDependenciesForNativeBuild.map((dep, i) => (
                      <li key={i}>{dep}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 rounded-lg bg-black/40 border border-slate-800">
                  <div className="font-semibold text-emerald-400 mb-1 flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>AKREP Çözüm Seçenekleri:</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed">
                    1. <strong>Termux Betiği</strong> ile cihaz üzerinde yerel derleme.<br />
                    2. <strong>GitHub Actions</strong> ile sıfır konfigürasyonlu bulut derleme.<br />
                    3. <strong>Web Motoru</strong> ile tek tıkla doğrudan signed APK üretimi.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Sub Navigation Bar for Deep Analysis */}
          <div className="flex border-b border-slate-800 space-x-4 text-xs font-semibold">
            <button
              onClick={() => setActiveSubTab("security")}
              className={`pb-3 flex items-center space-x-2 border-b-2 transition ${
                activeSubTab === "security"
                  ? "border-red-500 text-white"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Shield className="w-4 h-4 text-red-400" />
              <span>Güvenlik & İzin Matrisi ({analysis.permissions.length})</span>
            </button>

            <button
              onClick={() => setActiveSubTab("files")}
              className={`pb-3 flex items-center space-x-2 border-b-2 transition ${
                activeSubTab === "files"
                  ? "border-red-500 text-white"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <FolderTree className="w-4 h-4 text-blue-400" />
              <span>Dosya Gezgini & Kod Önizleme</span>
            </button>

            <button
              onClick={() => setActiveSubTab("dependencies")}
              className={`pb-3 flex items-center space-x-2 border-b-2 transition ${
                activeSubTab === "dependencies"
                  ? "border-red-500 text-white"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Code2 className="w-4 h-4 text-emerald-400" />
              <span>Gradle Bağımlılıkları ({analysis.dependencies.length})</span>
            </button>

            <button
              onClick={() => setActiveSubTab("automation")}
              className={`pb-3 flex items-center space-x-2 border-b-2 transition ${
                activeSubTab === "automation"
                  ? "border-red-500 text-white"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Terminal className="w-4 h-4 text-purple-400" />
              <span>CI/CD & Termux Çözüm Kodları</span>
            </button>
          </div>

          {/* SubTab 1: Security & Permissions */}
          {activeSubTab === "security" && (
            <div className="space-y-4">
              {/* Vulnerabilities Alerts */}
              {analysis.securityAudit.vulnerabilities.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Tespit Edilen Güvenlik Açıkları & Riskler
                  </h3>
                  {analysis.securityAudit.vulnerabilities.map((v, i) => (
                    <div
                      key={i}
                      className={`p-4 rounded-xl border ${
                        v.severity === "HIGH"
                          ? "bg-red-950/30 border-red-800/60"
                          : v.severity === "MEDIUM"
                          ? "bg-amber-950/30 border-amber-800/60"
                          : "bg-slate-900 border-slate-800"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-slate-100 text-xs flex items-center space-x-2">
                          <AlertTriangle
                            className={`w-4 h-4 ${
                              v.severity === "HIGH"
                                ? "text-red-400"
                                : v.severity === "MEDIUM"
                                ? "text-amber-400"
                                : "text-blue-400"
                            }`}
                          />
                          <span>{v.title}</span>
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                            v.severity === "HIGH"
                              ? "bg-red-500/20 text-red-400 border border-red-500/40"
                              : "bg-amber-500/20 text-amber-400 border border-amber-500/40"
                          }`}
                        >
                          {v.severity}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mb-2">{v.description}</p>
                      <div className="text-xs text-emerald-400/90 font-mono bg-black/40 p-2 rounded">
                        💡 Öneri: {v.recommendation}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Permissions List */}
              <div>
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                  AndroidManifest İzin Bildirimleri ({analysis.permissions.length})
                </h3>
                {analysis.permissions.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-900/60 text-slate-400 text-xs">
                    Bu projede özel bir Android izni talep edilmemiş.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {analysis.permissions.map((p, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-xl border flex items-start justify-between ${
                          p.risk === "DANGEROUS"
                            ? "bg-red-950/20 border-red-900/50"
                            : p.risk === "SPECIAL_SYSTEM"
                            ? "bg-amber-950/20 border-amber-900/50"
                            : "bg-slate-900/60 border-slate-800"
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="font-mono text-xs font-bold text-white flex items-center space-x-2">
                            <span>{p.simpleName}</span>
                          </div>
                          <p className="text-[11px] text-slate-400">{p.description}</p>
                          <div className="text-[10px] font-mono text-slate-600 truncate max-w-xs">{p.name}</div>
                        </div>

                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded uppercase shrink-0 ${
                            p.risk === "DANGEROUS"
                              ? "bg-red-500/20 text-red-400 border border-red-500/40"
                              : p.risk === "SPECIAL_SYSTEM"
                              ? "bg-amber-500/20 text-amber-400 border border-amber-500/40"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {p.risk}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Components List */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <div className="text-xs text-slate-500">Aktiviteler (Activities)</div>
                  <div className="text-lg font-bold text-white mt-1">{analysis.components.activities.length}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <div className="text-xs text-slate-500">Servisler (Services)</div>
                  <div className="text-lg font-bold text-white mt-1">{analysis.components.services.length}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <div className="text-xs text-slate-500">Alıcılar (Receivers)</div>
                  <div className="text-lg font-bold text-white mt-1">{analysis.components.receivers.length}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <div className="text-xs text-slate-500">Sağlayıcılar (Providers)</div>
                  <div className="text-lg font-bold text-white mt-1">{analysis.components.providers.length}</div>
                </div>
              </div>
            </div>
          )}

          {/* SubTab 2: Files Explorer & Code */}
          {activeSubTab === "files" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* File tree list */}
              <div className="lg:col-span-1 rounded-xl border border-slate-800 bg-[#070b13] p-3 max-h-[550px] overflow-y-auto scrollbar-thin">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">
                  Proje Dosyaları ({analysis.files.length})
                </h4>
                <div className="space-y-1">
                  {analysis.files.map((file) => (
                    <button
                      key={file.path}
                      onClick={() => setSelectedFilePath(file.path)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-mono flex items-center justify-between transition ${
                        (selectedFilePath || currentFile?.path) === file.path
                          ? "bg-red-600/20 text-red-300 border border-red-500/40"
                          : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                      }`}
                    >
                      <span className="truncate pr-2">{file.path}</span>
                      <span className="text-[10px] text-slate-600 shrink-0">
                        {file.size > 1024 ? `${Math.round(file.size / 1024)}K` : `${file.size}B`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Code Viewer */}
              <div className="lg:col-span-2">
                {currentFile && currentFile.snippet ? (
                  <CodeViewer fileName={currentFile.path} code={currentFile.snippet} />
                ) : (
                  <div className="rounded-xl border border-slate-800 bg-[#060911] p-12 text-center text-slate-500 text-xs">
                    Önizlemek için soldaki listeden bir metin veya kaynak kod dosyası seçin.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SubTab 3: Dependencies */}
          {activeSubTab === "dependencies" && (
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                build.gradle Bağımlılık Ağacı ({analysis.dependencies.length})
              </h3>
              {analysis.dependencies.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-900/60 text-slate-400 text-xs">
                  Bu projede bağımsız Gradle bağımlılık kütüphanesi bulunamadı (veya Web tabanlı proje).
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {analysis.dependencies.map((dep, i) => (
                    <div key={i} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                      <div>
                        <div className="font-mono text-xs font-semibold text-white">{dep.name}</div>
                        <div className="text-[11px] text-slate-500">Kapsam: {dep.scope || "implementation"}</div>
                      </div>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-emerald-400 border border-slate-700">
                        {dep.version || "Son Sürüm"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SubTab 4: Automation (CI/CD, Termux, Docker) */}
          {activeSubTab === "automation" && (
            <div className="space-y-6">
              {/* GitHub Actions */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-base">☁️</span>
                    <div>
                      <h4 className="font-bold text-white text-xs">GitHub Actions CI/CD İş Akışı</h4>
                      <p className="text-[11px] text-slate-400">
                        <code>.github/workflows/akrep-build.yml</code> konumuna kaydedin.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => copyToClipboard(analysis.technicalReality.githubActionsWorkflow, "github")}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center space-x-1.5 transition"
                  >
                    {copiedAction === "github" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedAction === "github" ? "Kopyalandı" : "Betiği Kopyala"}</span>
                  </button>
                </div>
                <pre className="p-3 rounded-lg bg-black/60 border border-slate-900 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-56">
                  {analysis.technicalReality.githubActionsWorkflow}
                </pre>
              </div>

              {/* Termux Script */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-base">📱</span>
                    <div>
                      <h4 className="font-bold text-white text-xs">Termux Cihaz İçi Derleme Betiği</h4>
                      <p className="text-[11px] text-slate-400">
                        Android cihazınızda Termux uygulamasını açıp bu komutları çalıştırın.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => copyToClipboard(analysis.technicalReality.termuxBuildScript, "termux")}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center space-x-1.5 transition"
                  >
                    {copiedAction === "termux" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedAction === "termux" ? "Kopyalandı" : "Betiği Kopyala"}</span>
                  </button>
                </div>
                <pre className="p-3 rounded-lg bg-black/60 border border-slate-900 font-mono text-[11px] text-emerald-400 overflow-x-auto max-h-56">
                  {analysis.technicalReality.termuxBuildScript}
                </pre>
              </div>

              {/* Dockerfile */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-base">🐳</span>
                    <div>
                      <h4 className="font-bold text-white text-xs">Bağımsız Dockerfile</h4>
                      <p className="text-[11px] text-slate-400">İzole Ubuntu + OpenJDK + Android SDK container&apos;ı.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => copyToClipboard(analysis.technicalReality.dockerfile, "docker")}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center space-x-1.5 transition"
                  >
                    {copiedAction === "docker" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedAction === "docker" ? "Kopyalandı" : "Betiği Kopyala"}</span>
                  </button>
                </div>
                <pre className="p-3 rounded-lg bg-black/60 border border-slate-900 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-56">
                  {analysis.technicalReality.dockerfile}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
