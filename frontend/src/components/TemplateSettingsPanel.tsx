import React from 'react';
import { Palette, Type } from 'lucide-react';

interface TemplateSettingsPanelProps {
  settings: any;
  onChange: (settings: any) => void;
}

const COLOR_PRESETS = [
  { name: "Midnight", color: "#000000" },
  { name: "Navy", color: "#1E3A5F" },
  { name: "Forest", color: "#2D5016" },
  { name: "Burgundy", color: "#722F37" },
  { name: "Royal Blue", color: "#2563EB" },
  { name: "Teal", color: "#0D9488" },
  { name: "Slate", color: "#475569" },
  { name: "Amethyst", color: "#7C3AED" },
];

const FONT_OPTIONS = [
  { value: "inter", label: "Inter", category: "Sans Serif", style: "font-sans" },
  { value: "sourcesanspro", label: "Source Sans Pro", category: "Sans Serif", style: "font-sans" },
  { value: "Roboto", label: "Roboto", category: "Sans Serif", style: "font-sans" },
  { value: "Montserrat", label: "Montserrat", category: "Sans Serif", style: "font-sans" },
  { value: "serif", label: "Latin Modern", category: "Serif", style: "font-serif" },
  { value: "Playfair Display", label: "Playfair Display", category: "Serif", style: "font-serif" },
  { value: "Lora", label: "Lora", category: "Serif", style: "font-serif" },
  { value: "Courier Prime", label: "Courier Prime", category: "Monospace", style: "font-mono" },
];

export const TemplateSettingsPanel: React.FC<TemplateSettingsPanelProps> = ({ settings, onChange }) => {
  const updateSettings = (updates: any) => {
    onChange({ ...settings, ...updates });
  };

  return (
    <div className="w-full bg-[var(--muted)]/5 flex flex-col pt-2 pb-6">
      {/* Color & Palette */}
      <div className="p-5 border-b border-[var(--muted)]">
        <h3 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-foreground)] mb-3 flex items-center gap-2">
          <Palette className="w-3.5 h-3.5" /> Accent Color
        </h3>
        <div className="grid grid-cols-8 gap-2 mb-3">
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.name}
              onClick={() => updateSettings({ primary_color: preset.color })}
              title={preset.name}
              className={`w-full aspect-square rounded-lg transition-all hover:scale-110 ${settings.primary_color === preset.color ? 'ring-2 ring-[var(--foreground)] ring-offset-2 ring-offset-[var(--background)] scale-110' : 'hover:ring-1 hover:ring-[var(--muted)]'}`}
              style={{ backgroundColor: preset.color }}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input 
            type="color" 
            value={settings.primary_color || "#000000"} 
            onChange={(e) => updateSettings({ primary_color: e.target.value })}
            className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-none"
          />
          <input 
            type="text" 
            value={settings.primary_color || "#000000"} 
            onChange={(e) => updateSettings({ primary_color: e.target.value })}
            className="flex-1 bg-[var(--background)] border border-[var(--muted)] rounded-lg p-1.5 text-xs font-mono"
          />
        </div>
      </div>

      {/* Typography */}
      <div className="p-5 border-b border-[var(--muted)]">
        <h3 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-foreground)] mb-3 flex items-center gap-2">
          <Type className="w-3.5 h-3.5" /> Typography
        </h3>
        <div className="space-y-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Font Family</label>
            <div className="grid grid-cols-2 gap-2 max-h-[140px] overflow-y-auto no-scrollbar">
              {FONT_OPTIONS.map((font) => (
                <button
                  key={font.value}
                  onClick={() => updateSettings({ font_family: font.value })}
                  className={`flex flex-col items-center justify-center p-2 rounded-lg text-xs transition-all ${
                    settings.font_family === font.value 
                      ? 'bg-[var(--foreground)] text-[var(--background)]' 
                      : 'hover:bg-[var(--muted)]/20 text-[var(--foreground)] border border-[var(--muted)]'
                  }`}
                >
                  <span className={`${font.style} font-medium`}>{font.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5 mt-4">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Base Size</label>
              <span className="text-[10px] font-mono text-[var(--primary)] font-bold">{settings.font_size || '11pt'}</span>
            </div>
            <input 
              type="range" min="8" max="14" step="1"
              value={parseFloat(settings.font_size || '11')} 
              onInput={(e) => updateSettings({ font_size: `${(e.target as HTMLInputElement).value}pt` })}
              className="accent-[var(--foreground)] w-full"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Line Spacing</label>
              <span className="text-[10px] font-mono text-[var(--primary)] font-bold">{settings.line_height || '1.15'}</span>
            </div>
            <input 
              type="range" min="0.8" max="2.0" step="0.05"
              value={parseFloat(settings.line_height || '1.15')} 
              onInput={(e) => updateSettings({ line_height: (e.target as HTMLInputElement).value })}
              className="accent-[var(--foreground)] w-full"
            />
          </div>
        </div>
      </div>

      {/* Layout Controls */}
    <div className="p-5 border-b border-[var(--muted)]">
        <h3 className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-foreground)] mb-3">Page Layout</h3>
        <div className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Master Margins</label>
              <span className="text-[10px] font-mono text-[var(--primary)] font-bold">{settings.margins || '0.75in'}</span>
            </div>
            <input 
              type="range" min="0.25" max="1.5" step="0.05"
              value={parseFloat(settings.margins || '0.75')} 
              onInput={(e) => updateSettings({ margins: `${(e.target as HTMLInputElement).value}in` })}
              className="accent-[var(--foreground)] w-full"
            />
          </div>

          <div className="pt-2 border-t border-[var(--muted)]/30 space-y-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Section Spacing</label>
                <span className="text-[10px] font-mono text-[var(--primary)] font-bold">{settings.section_spacing || '2.5ex'}</span>
              </div>
              <input 
                type="range" min="1.0" max="6.0" step="0.1"
                value={parseFloat(settings.section_spacing || '2.5')} 
                onInput={(e) => updateSettings({ section_spacing: `${(e.target as HTMLInputElement).value}ex` })}
                className="accent-[var(--foreground)] w-full"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Item Spacing</label>
                <span className="text-[10px] font-mono text-[var(--primary)] font-bold">{settings.item_spacing || '1.5ex'}</span>
              </div>
              <input 
                type="range" min="0.5" max="3.0" step="0.1"
                value={parseFloat(settings.item_spacing || '1.5')} 
                onInput={(e) => updateSettings({ item_spacing: `${(e.target as HTMLInputElement).value}ex` })}
                className="accent-[var(--foreground)] w-full"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Paragraph Spacing</label>
                <span className="text-[10px] font-mono text-[var(--primary)] font-bold">{settings.paragraph_spacing || '1ex'}</span>
              </div>
              <input 
                type="range" min="0" max="2.0" step="0.1"
                value={parseFloat(settings.paragraph_spacing || '1.0')} 
                onInput={(e) => updateSettings({ paragraph_spacing: `${(e.target as HTMLInputElement).value}ex` })}
                className="accent-[var(--foreground)] w-full"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5 pt-2 border-t border-[var(--muted)]/30">
            <label className="text-[10px] font-bold uppercase text-[var(--muted-foreground)]">Bullet Style</label>
            <div className="grid grid-cols-5 gap-1.5">
              {[
                { id: 'dot', label: '•', name: 'Dot' },
                { id: 'square', label: '■', name: 'Square' },
                { id: 'arrow', label: '→', name: 'Arrow' },
                { id: 'hyphen', label: '—', name: 'Dash' },
                { id: 'none', label: ' ', name: 'None' },
              ].map(b => (
                <button
                  key={b.id}
                  onClick={() => updateSettings({ bullet_style: b.id })}
                  className={`flex flex-col items-center gap-0.5 py-2 rounded-lg text-xs transition-all ${
                    (settings.bullet_style || 'dot') === b.id 
                      ? 'bg-[var(--foreground)] text-[var(--background)]' 
                      : 'bg-[var(--muted)]/20 hover:bg-[var(--muted)]/40 border border-[var(--muted)]/50'
                  }`}
                >
                  <span className="text-base leading-none">{b.label}</span>
                  <span className="text-[8px] uppercase">{b.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
