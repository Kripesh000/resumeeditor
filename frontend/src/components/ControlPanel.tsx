"use client";

import React from 'react';
import { Settings, FileText, Type, Maximize2, Download, Save, Play } from 'lucide-react';
interface ControlPanelProps {
  onRender: () => void;
  onSave: () => void;
  onDownload: () => void;
  loading?: boolean;
  saveLoading?: boolean;
  lastSaved?: Date | null;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ 
  onRender, 
  onSave, 
  onDownload, 
  loading,
  saveLoading,
  lastSaved
}) => {
  return (
    <div className="glass-panel fixed bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full flex items-center gap-4 shadow-2xl z-50 animate-in slide-in-from-bottom-10 duration-500">
      <button 
        onClick={onRender}
        disabled={loading}
        className="flex items-center gap-2 px-6 py-2 bg-[var(--foreground)] text-[var(--background)] rounded-full text-sm font-medium hover:opacity-90 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
      >
        {loading ? <span className="animate-spin">◌</span> : <Play className="w-4 h-4" />}
        {loading ? "Rendering..." : "Render Preview"}
      </button>

      <div className="h-4 w-px bg-[var(--muted)] mx-2" />

      <div className="flex items-center gap-2">
        <div className="relative group flex items-center gap-2">
          {lastSaved && (
            <span className="text-[10px] text-[var(--muted-foreground)] font-medium animate-in fade-in duration-500">
              Saved {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          <button 
            onClick={onSave} 
            disabled={saveLoading}
            title="Save to Cloud" 
            className="p-2 hover:bg-[var(--muted)]/20 rounded-full transition-colors relative"
          >
            {saveLoading ? <span className="animate-spin text-sm">◌</span> : <Save className="w-5 h-5" />}
            <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-[var(--foreground)] text-[var(--background)] text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              {saveLoading ? "Saving..." : "Save Progress"}
            </span>
          </button>
        </div>
        <button 
          onClick={onDownload} 
          title="Download PDF" 
          className="p-2 hover:bg-[var(--muted)]/20 rounded-full transition-colors group relative"
        >
          <Download className="w-5 h-5" />
          <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-[var(--foreground)] text-[var(--background)] text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            Download PDF
          </span>
        </button>
      </div>
    </div>
  );
};
