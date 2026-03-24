"use client";

import { Plus, Trash2, GripVertical, ChevronDown, ChevronUp } from "lucide-react";

interface SectionProps {
  section: any;
  icon?: React.ReactNode;
  onChange: (updatedSection: any) => void;
  onDelete: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

export function SectionEditor({ section, icon, onChange, onDelete, onMoveUp, onMoveDown }: SectionProps) {
  const handleChange = (field: string, value: any) => {
    onChange({ ...section, [field]: value });
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const newItems = [...section.items];
    newItems[index] = { ...newItems[index], [field]: value };
    onChange({ ...section, items: newItems });
  };

  const addItem = () => {
    const newItem = (section.type === 'experience' || section.type === 'projects')
      ? { organization: "", role: "", date: "", location: "", bullets: [""] }
      : section.type === 'skills'
      ? { label: "", list: [""] }
      : section.type === 'other'
      ? { title: "", subtitle: "", date: "", bullets: [""] }
      : { institution: "", degree: "", date: "", location: "", bullets: [""] };
    onChange({ ...section, items: [...section.items, newItem] });
  };

  const removeItem = (index: number) => {
    const newItems = section.items.filter((_: any, i: number) => i !== index);
    onChange({ ...section, items: newItems });
  };

  return (
    <div className="bg-[var(--background)] p-8 rounded-2xl border border-[var(--muted)] shadow-sm space-y-8 group transition-all hover:shadow-md">
      <div className="flex items-center justify-between border-b border-[var(--muted)] pb-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-[var(--muted)]/30 rounded-2xl cursor-grab active:cursor-grabbing hover:bg-[var(--primary)] hover:text-[var(--background)] transition-all">
            {icon || <GripVertical className="w-5 h-5" />}
          </div>
          <input
            value={section.title}
            onChange={(e) => handleChange("title", e.target.value)}
            className="text-lg font-serif font-bold bg-transparent focus:outline-none border-b border-transparent focus:border-[var(--primary)] transition-all px-1 min-w-[200px]"
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-[var(--muted)]/30 p-1 rounded-lg">
            <button onClick={onMoveUp} title="Move Up" className="p-1.5 hover:bg-[var(--background)] rounded-md transition-all text-[var(--muted-foreground)] hover:text-[var(--foreground)]"><ChevronUp className="w-4 h-4" /></button>
            <button onClick={onMoveDown} title="Move Down" className="p-1.5 hover:bg-[var(--background)] rounded-md transition-all text-[var(--muted-foreground)] hover:text-[var(--foreground)]"><ChevronDown className="w-4 h-4" /></button>
          </div>
          <button onClick={onDelete} title="Delete Section" className="p-2 hover:bg-red-500/10 text-red-400 hover:text-red-500 rounded-lg transition-all"><Trash2 className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="space-y-10 pt-2">
        {section.items.map((item: any, idx: number) => (
          <div key={idx} className="relative space-y-6 group/item">
            <button
              onClick={() => removeItem(idx)}
              className="absolute -top-3 -right-3 p-2 bg-[var(--background)] border border-[var(--muted)] shadow-sm text-red-400 hover:text-red-500 rounded-full opacity-0 group-hover/item:opacity-100 transition-all z-10"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>

            {section.type === 'experience' || section.type === 'education' || section.type === 'projects' ? (
              <div className="grid gap-6">
                <div className="grid grid-cols-2 gap-x-12">
                  <SectionInput 
                    placeholder={section.type === 'experience' ? "Organization" : section.type === 'projects' ? "Project Name" : "Institution"}
                    value={item.organization || item.institution || ""}
                    onChange={(v) => handleItemChange(idx, (section.type === 'experience' || section.type === 'projects') ? "organization" : "institution", v)}
                    bold
                  />
                  <SectionInput 
                    placeholder="Location"
                    value={item.location || ""}
                    onChange={(v) => handleItemChange(idx, "location", v)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-x-12">
                  <SectionInput 
                    placeholder={section.type === 'experience' ? "Role" : section.type === 'projects' ? "Technologies / Link" : "Degree"}
                    value={item.role || item.degree || ""}
                    onChange={(v) => handleItemChange(idx, (section.type === 'experience' || section.type === 'projects') ? "role" : "degree", v)}
                    italic
                  />
                  <SectionInput 
                    placeholder="Date Range (e.g. 2020 — 2024)"
                    value={item.date || ""}
                    onChange={(v) => handleItemChange(idx, "date", v)}
                  />
                </div>
                <div className="space-y-4 pt-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-foreground)]">Key Contributions</p>
                  <div className="space-y-3">
                    {item.bullets.map((bullet: string, bIdx: number) => (
                      <div key={bIdx} className="flex gap-3 items-start group/bullet">
                        <span className="text-[var(--muted-foreground)] mt-2 w-1.5 h-1.5 rounded-full bg-[var(--muted)] shrink-0" />
                        <textarea
                          value={bullet}
                          onChange={(e) => {
                            const newBullets = [...item.bullets];
                            newBullets[bIdx] = e.target.value;
                            handleItemChange(idx, "bullets", newBullets);
                          }}
                          className="w-full bg-transparent resize-none focus:outline-none text-sm leading-relaxed py-1 transition-all"
                          rows={1}
                          placeholder="Architected high-performance systems using..."
                          onInput={(e) => {
                            const target = e.target as HTMLTextAreaElement;
                            target.style.height = 'auto';
                            target.style.height = target.scrollHeight + 'px';
                          }}
                        />
                        <button 
                          onClick={() => {
                            const newBullets = item.bullets.filter((_: any, i: number) => i !== bIdx);
                            handleItemChange(idx, "bullets", newBullets);
                          }}
                          className="text-red-400 opacity-0 group-hover/bullet:opacity-100 hover:text-red-500 transition-opacity pt-1 px-1"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => handleItemChange(idx, "bullets", [...item.bullets, ""])}
                      className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--primary)] hover:opacity-70 flex items-center gap-1.5 ml-4 bg-[var(--primary)]/5 px-3 py-1.5 rounded-full transition-all hover:bg-[var(--primary)]/10"
                    >
                      <Plus className="w-3 h-3" /> Add Detail
                    </button>
                  </div>
                </div>
              </div>
            ) : section.type === 'other' ? (
              <div className="grid gap-6">
                <div className="grid grid-cols-2 gap-x-12">
                  <SectionInput 
                    placeholder="Title (e.g. AWS Solutions Architect / Spanish)"
                    value={item.title || ""}
                    onChange={(v) => handleItemChange(idx, "title", v)}
                    bold
                  />
                  <SectionInput 
                    placeholder="Date Range (Optional)"
                    value={item.date || ""}
                    onChange={(v) => handleItemChange(idx, "date", v)}
                  />
                </div>
                <SectionInput 
                  placeholder="Subtitle / Authority (Optional - e.g. Amazon Web Services / Native)"
                  value={item.subtitle || ""}
                  onChange={(v) => handleItemChange(idx, "subtitle", v)}
                  italic
                />
                <div className="space-y-4 pt-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-foreground)]">Details</p>
                  <div className="space-y-3">
                    {item.bullets.map((bullet: string, bIdx: number) => (
                      <div key={bIdx} className="flex gap-3 items-start group/bullet">
                        <span className="text-[var(--muted-foreground)] mt-2 w-1.5 h-1.5 rounded-full bg-[var(--muted)] shrink-0" />
                        <textarea
                          value={bullet}
                          onChange={(e) => {
                            const newBullets = [...item.bullets];
                            newBullets[bIdx] = e.target.value;
                            handleItemChange(idx, "bullets", newBullets);
                          }}
                          className="w-full bg-transparent resize-none focus:outline-none text-sm leading-relaxed py-1 transition-all"
                          rows={1}
                          placeholder="Brief description or outcome..."
                          onInput={(e) => {
                            const target = e.target as HTMLTextAreaElement;
                            target.style.height = 'auto';
                            target.style.height = target.scrollHeight + 'px';
                          }}
                        />
                        <button 
                          onClick={() => {
                            const newBullets = item.bullets.filter((_: any, i: number) => i !== bIdx);
                            handleItemChange(idx, "bullets", newBullets);
                          }}
                          className="text-red-400 opacity-0 group-hover/bullet:opacity-100 hover:text-red-500 transition-opacity pt-1 px-1"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => handleItemChange(idx, "bullets", [...item.bullets, ""])}
                      className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--primary)] hover:opacity-70 flex items-center gap-1.5 ml-4 bg-[var(--primary)]/5 px-3 py-1.5 rounded-full transition-all hover:bg-[var(--primary)]/10"
                    >
                      <Plus className="w-3 h-3" /> Add Detail
                    </button>
                  </div>
                </div>
              </div>
            ) : section.type === 'skills' ? (
              <div className="space-y-4">
                <SectionInput 
                  placeholder="Skill Category (e.g. Languages)"
                  value={item.label || ""}
                  onChange={(v) => handleItemChange(idx, "label", v)}
                  bold
                />
                <textarea
                  placeholder="List skills separated by commas (e.g. Rust, Python, Docker)"
                  value={(item.list || []).join(", ")}
                  onChange={(e) => handleItemChange(idx, "list", e.target.value.split(",").map(s => s.trim()))}
                  className="w-full bg-[var(--muted)]/20 rounded-xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--primary)] min-h-[80px] transition-all"
                />
              </div>
            ) : null}
          </div>
        ))}
        <button
          onClick={addItem}
          className="w-full py-4 border border-dashed border-[var(--muted)] rounded-xl text-xs font-bold uppercase tracking-widest text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-all bg-[var(--muted)]/5 hover:bg-transparent"
        >
          <Plus className="w-4 h-4 inline mr-2" /> Add {section.type === 'skills' ? 'Category' : 'Entry'}
        </button>
      </div>
    </div>
  );
}

function SectionInput({ placeholder, value, onChange, bold, italic }: { placeholder: string, value: string, onChange: (v: string) => void, bold?: boolean, italic?: boolean }) {
  return (
    <input
      placeholder={placeholder}
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      className={`bg-transparent border-b border-[var(--muted)] focus:border-[var(--primary)] outline-none py-1.5 text-sm transition-all placeholder:text-[var(--muted-foreground)]/30 ${bold ? 'font-bold' : 'font-medium'} ${italic ? 'italic' : ''}`}
    />
  );
}
