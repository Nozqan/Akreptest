"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { DiagnosticsModal } from "@/components/DiagnosticsModal";
import { ZipAnalyzerTab } from "@/components/ZipAnalyzerTab";
import { ApkStudioTab } from "@/components/ApkStudioTab";
import { PipelineTab } from "@/components/PipelineTab";
import { DiagnosticsTab } from "@/components/DiagnosticsTab";
import { HistoryTab } from "@/components/HistoryTab";
import { SystemDiagnosticResult } from "@/server/environment";
import { ProjectAnalysisResult } from "@/server/projectAnalyzer";

export default function AkrepMainPage() {
  const [activeTab, setActiveTab] = useState("analyzer");
  const [diagnostics, setDiagnostics] = useState<SystemDiagnosticResult | null>(null);
  const [isDiagnosticsModalOpen, setIsDiagnosticsModalOpen] = useState(false);
  const [analysis, setAnalysis] = useState<ProjectAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Load diagnostics
  const loadDiagnostics = async () => {
    try {
      const res = await fetch("/api/diagnostics");
      const data = await res.json();
      setDiagnostics(data);
    } catch (err) {
      console.error("Teşhis yüklenemedi:", err);
    }
  };

  useEffect(() => {
    loadDiagnostics();
  }, []);

  // Analyze sample project
  const handleAnalyzeSample = async (sampleKey: "pwa" | "native" | "capacitor") => {
    setIsAnalyzing(true);
    setAnalysis(null);
    try {
      const res = await fetch("/api/analyze-zip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sampleKey }),
      });
      const data = await res.json();
      if (data.analysis) {
        setAnalysis(data.analysis);
      } else {
        alert("Analiz hatası: " + (data.error || "Bilinmeyen hata"));
      }
    } catch (err: any) {
      alert("ZIP analiz isteği başarısız: " + err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Analyze uploaded ZIP
  const handleAnalyzeFile = async (file: File) => {
    setIsAnalyzing(true);
    setAnalysis(null);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/analyze-zip", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.analysis) {
        setAnalysis(data.analysis);
      } else {
        alert("Dosya analiz hatası: " + (data.error || "Bilinmeyen hata"));
      }
    } catch (err: any) {
      alert("Dosya yükleme hatası: " + err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Build direct APK from analyzed project
  const handleBuildDirectFromProject = async (currentAnalysis: ProjectAnalysisResult) => {
    setActiveTab("studio");
  };

  // Attempt Gradle build from analyzed project
  const handleAttemptGradleBuild = (currentAnalysis: ProjectAnalysisResult) => {
    setActiveTab("pipeline");
  };

  return (
    <div className="min-h-screen bg-[#04070e] text-slate-100 flex flex-col font-sans selection:bg-red-600 selection:text-white">
      {/* Top Header */}
      <Header
        diagnostics={diagnostics}
        onRefreshDiagnostics={loadDiagnostics}
        onOpenDiagnosticsModal={() => setIsDiagnosticsModalOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "analyzer" && (
          <ZipAnalyzerTab
            onAnalyzeSample={handleAnalyzeSample}
            onAnalyzeFile={handleAnalyzeFile}
            isLoading={isAnalyzing}
            analysis={analysis}
            onBuildDirectFromProject={handleBuildDirectFromProject}
            onAttemptGradleBuild={handleAttemptGradleBuild}
          />
        )}

        {activeTab === "studio" && <ApkStudioTab />}

        {activeTab === "pipeline" && <PipelineTab />}

        {activeTab === "diagnostics" && (
          <DiagnosticsTab diagnostics={diagnostics} onRefresh={loadDiagnostics} />
        )}

        {activeTab === "history" && <HistoryTab />}
      </main>

      {/* Persistent Diagnostics Modal */}
      <DiagnosticsModal
        isOpen={isDiagnosticsModalOpen}
        onClose={() => setIsDiagnosticsModalOpen(false)}
        diagnostics={diagnostics}
        onRefresh={loadDiagnostics}
      />

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-[#060911] py-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <span className="text-xl">🦂</span>
            <div>
              <span className="font-bold text-slate-300">AKREP Mobile Engineering</span>
              <span className="mx-2">•</span>
              <span>Geliştirici: <strong className="text-slate-300">Nebi Özkan</strong></span>
            </div>
          </div>

          <div className="flex items-center space-x-4 font-mono text-[11px] text-slate-400">
            <span>PostgreSQL + Drizzle ORM</span>
            <span>•</span>
            <span>AAPT + Smali + APKSigner</span>
            <span>•</span>
            <span>Sıfır Simülasyon / %100 Gerçek Çıktı</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
