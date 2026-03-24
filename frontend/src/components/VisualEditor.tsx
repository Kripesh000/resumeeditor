"use client";

import { User, Plus, MoveUp, MoveDown, Briefcase, GraduationCap, Code, FileText, Layout, PlusCircle } from "lucide-react";
import { SectionEditor } from "./SectionEditor";

const SECTION_ICONS: Record<string, any> = {
  experience: Briefcase,
  education: GraduationCap,
  skills: Code,
  projects: Layout,
  header: User,
  other: FileText,
  default: FileText
};

interface VisualEditorProps {
  data: any;
  onChange: (updatedData: any) => void;
}

export function VisualEditor({ data, onChange }: VisualEditorProps) {
  const handlePersonalChange = (field: string, value: string) => {
    onChange({ ...data, personal: { ...data.personal, [field]: value } });
  };

  const handleSectionChange = (index: number, updatedSection: any) => {
    const newSections = [...data.sections];
    newSections[index] = updatedSection;
    onChange({ ...data, sections: newSections });
  };

  const deleteSection = (index: number) => {
    const newSections = data.sections.filter((_: any, i: number) => i !== index);
    onChange({ ...data, sections: newSections });
  };

  const addSection = (type: string) => {
    const newSection = {
      id: Date.now(),
      title: type.charAt(0).toUpperCase() + type.slice(1),
      type: type,
      items: type === 'skills' 
        ? [{ label: "Skills", list: [""] }] 
        : type === 'other'
        ? [{ title: "New Entry", subtitle: "", date: "", bullets: [""] }]
        : []
    };
    onChange({ ...data, sections: [...data.sections, newSection] });
  };

  const moveSection = (index: number, direction: 'up' | 'down') => {
    const newSections = [...data.sections];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex >= 0 && newIndex < newSections.length) {
      [newSections[index], newSections[newIndex]] = [newSections[newIndex], newSections[index]];
      onChange({ ...data, sections: newSections });
    }
  };

  return (
    <div className="pb-40 space-y-10 px-8 pt-8 bg-[var(--muted)]/5">
      {/* Overview Header */}
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[var(--foreground)]">Content Editor</h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--muted-foreground)] mt-1">Building your professional legacy</p>
        </div>
      </div>
      {/* Personal Info Card */}
      <div className="space-y-8 bg-[var(--background)] p-8 rounded-3xl border border-[var(--muted)] shadow-sm transition-all hover:shadow-md">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-[var(--foreground)] text-[var(--background)] rounded-2xl shadow-sm">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-serif font-bold">Personal Details</h2>
            <p className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-[0.15em] font-bold mt-0.5">Contact & Identity</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-x-8 gap-y-6">
          <InputField label="Full Name" placeholder="John Doe" value={data.personal.name} onChange={(v) => handlePersonalChange('name', v)} />
          <InputField label="Professional Title" placeholder="Senior Architect" value={data.personal.title} onChange={(v) => handlePersonalChange('title', v)} />
          <InputField label="Email" placeholder="john@example.com" value={data.personal.email} onChange={(v) => handlePersonalChange('email', v)} />
          <InputField label="Phone" placeholder="+1 234 567 890" value={data.personal.phone} onChange={(v) => handlePersonalChange('phone', v)} />
          <InputField label="Location" placeholder="San Francisco, CA" value={data.personal.location} onChange={(v) => handlePersonalChange('location', v)} />
          <InputField label="Website" placeholder="johndoe.com" value={data.personal.website} onChange={(v) => handlePersonalChange('website', v)} />
          <InputField label="GitHub" placeholder="github.com/johndoe" value={data.personal.github} onChange={(v) => handlePersonalChange('github', v)} />
        </div>
      </div>

      {/* Dynamic Sections */}
      <div className="space-y-10">
        {data.sections.map((section: any, idx: number) => {
          const Icon = SECTION_ICONS[section.type] || SECTION_ICONS.default;
          return (
            <SectionEditor
              key={section.id || idx}
              section={section}
              icon={<Icon className="w-5 h-5" />}
              onChange={(s) => handleSectionChange(idx, s)}
              onDelete={() => deleteSection(idx)}
              onMoveUp={() => moveSection(idx, 'up')}
              onMoveDown={() => moveSection(idx, 'down')}
            />
          );
        })}
      </div>

      {/* Add Section Controls */}
      <div className="flex flex-col items-center gap-6 py-10 bg-[var(--background)] rounded-3xl border-2 border-dashed border-[var(--muted)] hover:border-[var(--primary)]/30 transition-all group/add">
        <div className="flex flex-col items-center text-center px-6">
          <div className="w-12 h-12 rounded-2xl bg-[var(--muted)]/50 flex items-center justify-center mb-3 group-hover/add:scale-110 group-hover/add:bg-[var(--primary)] group-hover/add:text-[var(--background)] transition-all duration-300">
            <PlusCircle className="w-6 h-6" />
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--muted-foreground)]">Expand your Narrative</p>
          <h3 className="text-sm font-bold mt-1">Add a New Section</h3>
        </div>
        
        <div className="flex flex-wrap justify-center items-center gap-3 px-6">
          {[
            { id: 'experience', label: 'Work Experience', icon: Briefcase },
            { id: 'education', label: 'Education', icon: GraduationCap },
            { id: 'skills', label: 'Skill Sets', icon: Code },
            { id: 'projects', label: 'Projects', icon: Layout },
            { id: 'other', label: 'Other Content', icon: FileText },
          ].map((btn) => (
            <button key={btn.id} onClick={() => addSection(btn.id)} className="add-btn">
              <btn.icon className="w-3.5 h-3.5" />
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <style jsx>{`
        .add-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          border-radius: 12px;
          border: 1px solid var(--muted);
          font-size: 0.875rem;
          font-weight: 600;
          background: var(--background);
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        }
        .add-btn:hover {
          background-color: var(--primary);
          color: var(--background);
          border-color: var(--primary);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
      `}</style>
    </div>
  );
}

function InputField({ label, placeholder, value, onChange }: { label: string, placeholder: string, value: string, onChange: (v: string) => void }) {
  return (
    <div className="space-y-2 group">
      <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--muted-foreground)] ml-1 transition-colors group-focus-within:text-[var(--primary)]">{label}</label>
      <input
        placeholder={placeholder}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-transparent border-b border-[var(--muted)] py-2 text-sm focus:border-[var(--primary)] outline-none transition-all placeholder:text-[var(--muted-foreground)]/30 font-medium"
      />
    </div>
  );
}
