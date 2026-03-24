"use client";

import React, { useState, useEffect } from 'react';
import { FileText, Plus, SlidersHorizontal, Paintbrush, Monitor, Edit3, Sparkles } from 'lucide-react';
import { fetchWithAuth } from '@/lib/api';

// Template metadata for the gallery
const TEMPLATE_GALLERY = [
  { 
    id: "modern_serif", 
    name: "Modern Serif", 
    desc: "Elegant serif with small-cap sections",
    accent: "#1a1a1a",
    tag: "Classic"
  },
  { 
    id: "minimalist_sans", 
    name: "Minimalist Sans", 
    desc: "Clean, airy sans-serif layout",
    accent: "#4B5563",
    tag: "Minimal"
  },
  { 
    id: "professional_classic", 
    name: "Professional Classic", 
    desc: "Traditional, formal ruled sections",
    accent: "#374151",
    tag: "Formal"
  },
  { 
    id: "executive_clean", 
    name: "Executive Clean", 
    desc: "Spacious, premium gray accents",
    accent: "#6B7280",
    tag: "Elegant"
  },
  { 
    id: "creative_bold", 
    name: "Creative Bold", 
    desc: "Bold colors, modern & vibrant",
    accent: "#2563EB",
    tag: "Creative"
  },
  { 
    id: "tech_compact", 
    name: "Tech Compact", 
    desc: "Dense, technical, space-efficient",
    accent: "#0EA5E9",
    tag: "Technical"
  },
];

interface DocumentSettingsProps {
  settings: any;
  onChange: (settings: any) => void;
  onEditTemplate: (templateId: string) => void;
}

export function DocumentSettings({ settings, onChange, onEditTemplate }: DocumentSettingsProps) {
  const [templates, setTemplates] = useState<any[]>([]);
  
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const response = await fetchWithAuth("/api/templates");
        if (response.ok) {
          const data = await response.json();
          setTemplates(data);
        }
      } catch {}
    };
    fetchTemplates();
  }, []);

  const activeTemplate = settings.template_name || "modern_serif";

  return (
    <div className="space-y-5">
      {/* Template Gallery */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-foreground)] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Templates
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {TEMPLATE_GALLERY.map((tpl) => (
            <div
              key={tpl.id}
              onClick={() => onChange({ ...settings, template_name: tpl.id })}
              className={`group relative flex flex-col items-start p-3 rounded-xl border text-left transition-all cursor-pointer ${
                activeTemplate === tpl.id 
                  ? 'border-[var(--foreground)] bg-[var(--foreground)]/5 shadow-md' 
                  : 'border-[var(--muted)] hover:border-[var(--foreground)]/40 hover:shadow-sm'
              }`}
            >
              {/* Preview accent bar */}
              <div 
                className="w-full h-1 rounded-full mb-2 transition-all" 
                style={{ backgroundColor: tpl.accent, opacity: activeTemplate === tpl.id ? 1 : 0.4 }}
              />
              
              <div className="flex items-start justify-between w-full">
                <div>
                  <p className="text-[11px] font-bold leading-tight">{tpl.name}</p>
                  <p className="text-[9px] text-[var(--muted-foreground)] mt-0.5 leading-tight">{tpl.desc}</p>
                </div>
                {activeTemplate === tpl.id && (
                  <div className="w-4 h-4 bg-[var(--foreground)] text-[var(--background)] rounded-full flex items-center justify-center shrink-0">
                    <span className="text-[8px]">✓</span>
                  </div>
                )}
              </div>

              <span className="mt-2 text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[var(--muted)]/20 text-[var(--muted-foreground)]">
                {tpl.tag}
              </span>

            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
