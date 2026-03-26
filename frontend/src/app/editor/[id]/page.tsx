"use client";

import { useState, useEffect, use, useRef } from "react";
import { useRouter } from "next/navigation";
import { VisualEditor } from "@/components/VisualEditor";
import { Preview } from "@/components/Preview";
import { ControlPanel } from "@/components/ControlPanel";
import { DocumentSettings } from "@/components/DocumentSettings";
import { TemplateSettingsPanel } from "@/components/TemplateSettingsPanel";
import { Navbar } from "@/components/Navbar";
import { fetchWithAuth } from "@/lib/api";
import { ChevronDown, ChevronRight, Settings, FileEdit } from "lucide-react";

const DEFAULT_DATA = {
  personal: {
    name: "John Doe",
    email: "john@example.com",
    phone: "+1 234 567 890",
    location: "San Francisco, CA",
    website: "johndoe.com",
    github: "johndoe"
  },
  sections: [
    {
      id: 1,
      title: "Experience",
      type: "experience",
      items: [
        {
          organization: "Tech Corp",
          role: "Senior Software Engineer",
          date: "2020 -- Present",
          location: "San Francisco, CA",
          bullets: [
            "Designed and implemented a modular resume editor using Next.js and FastAPI.",
            "Integrated Tectonic for high-fidelity LaTeX compilation in the cloud."
          ]
        }
      ]
    },
    {
      id: 2,
      title: "Skills",
      type: "skills",
      items: [
        {
          label: "Languages",
          list: ["Rust", "Python", "TypeScript", "LaTeX"]
        },
        {
          label: "Frameworks",
          list: ["React", "Next.js", "FastAPI", "Tailwind CSS"]
        }
      ]
    }
  ],
  settings: {
    paper_size: "a4paper",
    font_size: "11pt",
    margins: "1in",
    line_height: "1.0",
    template_name: "modern_serif",
    primary_color: "#000000",
    font_family: "inter",
    paragraph_spacing: "1ex",
    section_spacing: "2.5ex",
    item_spacing: "1.5ex",
    bullet_style: "dot"
  }
};

interface EditorPageProps {
  params: Promise<{ id: string }>;
}

export default function EditorPage({ params }: EditorPageProps) {
  const { id } = use(params);
  const router = useRouter();
  const [data, setData] = useState(DEFAULT_DATA);
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState("Untitled Resume");
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [currentId, setCurrentId] = useState(id);
  
  const isRendering = useRef(false);
  const queuedRender = useRef(false);

  // Accordion state
  const [isTemplateSettingsOpen, setIsTemplateSettingsOpen] = useState(false);
  const [isContentEditorOpen, setIsContentEditorOpen] = useState(true);

  useEffect(() => {
    const fetchResume = async () => {
      if (id === "new") return;

      try {
        const response = await fetchWithAuth(`/api/resumes/${id}`);

        if (response.ok) {
          const result = await response.json();
          setTitle(result.title);
          if (result.content) {
            setData(result.content);
          }
        }
      } catch (err) {
        console.error("Failed to fetch resume", err);
      }
    };

    fetchResume();
  }, [id, router]);

  // Auto-render and Auto-save with 1.5s debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      handleRender();
      if (currentId !== "new" || data !== DEFAULT_DATA) {
        handleSave(true);
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [data, title]);

  const handleRender = async () => {
    if (isRendering.current) {
      queuedRender.current = true;
      return;
    }

    isRendering.current = true;
    setLoading(true);
    
    try {
      const response = await fetchWithAuth("/api/render", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          personal: data.personal,
          sections: data.sections,
          settings: data.settings,
          template_name: data.settings.template_name
        }),
      });

      if (!response.ok) {
        const errDetail = await response.json().catch(() => ({ detail: "Unknown server error" }));
        console.error("Backend Render Error:", errDetail);
        throw new Error(errDetail.detail || "Failed to render PDF");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      // Clean up previous URL slightly delayed to avoid white flash
      if (pdfUrl) {
        setTimeout(() => window.URL.revokeObjectURL(pdfUrl), 1000);
      }
      
      setPdfUrl(url);
    } catch (error) {
      console.error("Render error:", error);
    } finally {
      isRendering.current = false;
      setLoading(false);
      
      if (queuedRender.current) {
        queuedRender.current = false;
        handleRender();
      }
    }
  };

  const handleSave = async (isAuto: boolean = false) => {
    if (!isAuto) setSaveLoading(true);
    try {
      const payload = {
        title,
        content: data
      };

      const method = currentId === "new" ? "POST" : "PUT";
      const url = currentId === "new" ? "/api/resumes" : `/api/resumes/${currentId}`;

      const response = await fetchWithAuth(url, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const result = await response.json();
        setLastSaved(new Date());
        if (currentId === "new") {
          setCurrentId(result.id);
          window.history.replaceState(null, '', `/editor/${result.id}`);
        }
        if (!isAuto) {
          alert("Resume saved successfully!");
        }
      }
    } catch (err) {
      if (!isAuto) alert("Error saving resume");
    } finally {
      if (!isAuto) setSaveLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[var(--background)] text-[var(--foreground)] font-sans">
      <Navbar />
      
      <main className="flex flex-1 overflow-hidden pt-16">
        {/* Left Side: Settings & Visual Editor */}
        <div className="w-1/2 h-full border-r border-[var(--muted)] flex flex-col bg-[var(--background)]">
          <div className="p-3 border-b border-[var(--muted)] flex items-center shrink-0">
            <input 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-transparent text-lg font-serif font-bold focus:outline-none focus:ring-1 focus:ring-[var(--primary)] rounded px-2 w-full"
            />
          </div>
          
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Top Half: Template Settings */}
            <div className={`flex flex-col border-b border-[var(--muted)] transition-all duration-300 ${isTemplateSettingsOpen ? 'flex-1 min-h-0' : 'shrink-0'}`}>
              <button 
                onClick={() => setIsTemplateSettingsOpen(!isTemplateSettingsOpen)}
                className="w-full p-3 bg-[var(--muted)]/10 hover:bg-[var(--muted)]/30 border-b border-[var(--muted)] flex items-center justify-between shrink-0 shadow-sm z-10 transition-colors cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-[var(--primary)] text-left"
              >
                <div className="flex items-center gap-2">
                  <Settings className="w-4 h-4 text-[var(--muted-foreground)]" />
                  <span className="text-xs font-bold uppercase tracking-widest text-[var(--foreground)]">Template Settings</span>
                </div>
                {isTemplateSettingsOpen ? (
                  <ChevronDown className="w-4 h-4 text-[var(--muted-foreground)]" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[var(--muted-foreground)]" />
                )}
              </button>
              
              <div className={`flex-1 overflow-y-auto no-scrollbar bg-[var(--muted)]/5 relative transition-opacity duration-300 ${isTemplateSettingsOpen ? 'opacity-100 flex flex-col' : 'opacity-0 hidden'}`}>
                <div className="p-5 border-b border-[var(--muted)] shrink-0">
                  <DocumentSettings 
                    settings={data.settings} 
                    onChange={(s) => setData({ ...data, settings: s })} 
                    onEditTemplate={() => {}} // No-op, we edit inline now
                  />
                </div>
                <TemplateSettingsPanel settings={data.settings} onChange={(s) => setData({ ...data, settings: s })} />
              </div>
            </div>

            {/* Bottom Half: Resume Editor */}
            <div className={`flex flex-col transition-all duration-300 ${isContentEditorOpen ? 'flex-1 min-h-0' : 'shrink-0'}`}>
              <button 
                onClick={() => setIsContentEditorOpen(!isContentEditorOpen)}
                className="w-full p-3 bg-[var(--muted)]/10 hover:bg-[var(--muted)]/30 border-b border-[var(--muted)] flex items-center justify-between shrink-0 shadow-sm z-10 transition-colors cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-[var(--primary)] text-left"
              >
                <div className="flex items-center gap-2">
                  <FileEdit className="w-4 h-4 text-[var(--muted-foreground)]" />
                  <span className="text-xs font-bold uppercase tracking-widest text-[var(--foreground)]">Content Editor</span>
                </div>
                {isContentEditorOpen ? (
                  <ChevronDown className="w-4 h-4 text-[var(--muted-foreground)]" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[var(--muted-foreground)]" />
                )}
              </button>
              
              <div className={`flex-1 overflow-y-auto no-scrollbar relative transition-opacity duration-300 ${isContentEditorOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>
                <VisualEditor data={data} onChange={setData} />
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Preview */}
        <div className="flex-1 h-full bg-[var(--muted)]/10">
          <Preview loading={loading} pdfUrl={pdfUrl} />
        </div>
      </main>

      <ControlPanel 
        onRender={handleRender}
        onSave={() => handleSave(false)}
        onDownload={() => {
          if (pdfUrl) window.open(pdfUrl, "_blank");
        }}
        loading={loading}
        saveLoading={saveLoading}
        lastSaved={lastSaved}
      />
    </div>
  );
}
