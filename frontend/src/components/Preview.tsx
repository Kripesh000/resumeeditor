"use client";

import React from 'react';
import { Loader2 } from 'lucide-react';

interface PreviewProps {
  pdfUrl?: string;
  loading?: boolean;
}

export const Preview: React.FC<PreviewProps> = ({ pdfUrl, loading }) => {
  return (
    <div className="flex flex-col h-full bg-[#525659] overflow-hidden relative">
      <div className="flex items-center justify-between px-4 py-2 bg-[#323639] border-b border-[#000]">
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-wider font-semibold text-gray-400">PDF Preview</span>
          {loading && (
            <div className="flex items-center gap-2 px-2 py-0.5 bg-blue-500/20 rounded-full animate-pulse border border-blue-500/30">
              <Loader2 className="w-3 h-3 animate-spin text-blue-400" />
              <span className="text-[10px] font-bold text-blue-400 uppercase tracking-tighter">Updating...</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
           <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
           <span className="text-[10px] text-gray-500">Auto-update active</span>
        </div>
      </div>
      
      <div className="flex-1 flex items-center justify-center p-8 overflow-auto relative">
        {/* Skeleton/Initial Loader only if no PDF yet */}
        {!pdfUrl && loading && (
          <div className="flex flex-col items-center gap-4 text-white/50 animate-in fade-in duration-500">
            <Loader2 className="w-12 h-12 animate-spin text-[var(--primary)]" />
            <span className="text-sm font-medium tracking-tight">Crafting your professional legacy...</span>
          </div>
        )}

        {/* The PDF Viewer (Hidden until first load, then stays visible) */}
        {pdfUrl ? (
          <div className="w-full h-full relative group">
            <iframe
              src={`${pdfUrl}#toolbar=0&navpanes=0&scrollbar=0`}
              className={`w-full h-full border-none shadow-2xl rounded-sm bg-white transition-opacity duration-300 ${loading ? 'opacity-60' : 'opacity-100'}`}
              title="Resume Preview"
            />
            {/* Subtle Overlay during background updates */}
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/5 backdrop-blur-[1px] pointer-events-none transition-all duration-300">
                <div className="bg-[#323639]/90 text-white px-4 py-2 rounded-full shadow-2xl flex items-center gap-3 border border-white/10 scale-90 animate-in zoom-in-95">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                  <span className="text-xs font-semibold">Generating latest version...</span>
                </div>
              </div>
            )}
          </div>
        ) : !loading && (
          <div className="resume-paper w-[210mm] min-h-[297mm] p-12 flex flex-col items-center justify-center text-gray-400 text-center bg-white shadow-xl rounded-sm">
            <p className="text-lg font-serif mb-2">Ready to Build</p>
            <p className="text-sm opacity-60">Begin typing in the editor to see your professional story unfold here.</p>
          </div>
        )}
      </div>
    </div>
  );
};
