"use client";

import React, { useState } from "react";
import { Copy, Check, FileCode, Search } from "lucide-react";

interface CodeViewerProps {
  fileName: string;
  code: string;
  language?: string;
}

export const CodeViewer: React.FC<CodeViewerProps> = ({ fileName, code, language = "text" }) => {
  const [copied, setCopied] = useState(false);
  const [filter, setFilter] = useState("");

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = code.split("\n");
  const filteredLines = filter
    ? lines.map((l, i) => ({ text: l, num: i + 1 })).filter((item) => item.text.toLowerCase().includes(filter.toLowerCase()))
    : lines.map((l, i) => ({ text: l, num: i + 1 }));

  return (
    <div className="rounded-xl border border-slate-800 bg-[#060911] overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 text-xs">
        <div className="flex items-center space-x-2 text-slate-300 font-mono">
          <FileCode className="w-4 h-4 text-red-400" />
          <span className="font-semibold text-white">{fileName}</span>
          <span className="text-slate-500">({lines.length} satır)</span>
        </div>

        <div className="flex items-center space-x-2">
          <div className="relative">
            <input
              type="text"
              placeholder="Kodda ara..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="bg-black/40 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-red-500 w-36"
            />
            <Search className="w-3 h-3 text-slate-500 absolute right-2 top-2 pointer-events-none" />
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Kopyalandı" : "Kopyala"}</span>
          </button>
        </div>
      </div>

      {/* Code body with line numbers */}
      <div className="p-3 overflow-auto font-mono text-xs leading-relaxed max-h-[500px] scrollbar-thin">
        {filteredLines.length === 0 ? (
          <div className="text-slate-500 p-4 text-center">Eşleşen satır bulunamadı.</div>
        ) : (
          <table className="w-full border-collapse">
            <tbody>
              {filteredLines.map((line) => (
                <tr key={line.num} className="hover:bg-slate-900/50">
                  <td className="w-10 select-none text-right pr-4 text-slate-600 text-[11px] align-top">
                    {line.num}
                  </td>
                  <td className="text-slate-300 whitespace-pre font-mono break-all">{line.text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
