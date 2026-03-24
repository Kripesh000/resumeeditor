"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Plus, FileText, Clock, ChevronRight, Loader2, Trash2 } from "lucide-react";
import Link from "next/link";
import { fetchWithAuth } from "@/lib/api";

interface Resume {
  id: number;
  title: string;
  updated_at?: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTemplateGallery, setShowTemplateGallery] = useState(false);

  const templates = [
    { id: 'modern_serif', name: 'Modern Serif', image: '/templates/modern_serif.png', description: 'Classic, professional, academic.' },
    { id: 'minimalist_sans', name: 'Minimalist Sans', image: '/templates/minimalist_sans.png', description: 'Clean, modern, tech-focused.' },
  ];

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const response = await fetchWithAuth("/api/resumes");
        if (response.ok) {
          const data = await response.json();
          setResumes(data);
        } else {
          console.error("Failed to fetch resumes");
        }
      } catch (err) {
        console.error("Network error fetching resumes", err);
      } finally {
        setLoading(false);
      }
    };

    fetchResumes();
  }, []);

  const handleCreateWithTemplate = (templateId: string) => {
    // In a real app, you might pass the templateId as a query param
    router.push(`/editor/new?template=${templateId}`);
  };

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!confirm("Are you sure you want to delete this resume?")) return;

    try {
      const response = await fetchWithAuth(`/api/resumes/${id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        setResumes(resumes.filter(r => r.id !== id));
      } else {
        console.error("Failed to delete resume");
      }
    } catch (err) {
      console.error("Error deleting resume", err);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Navbar />

      <main className="pt-24 pb-12 max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-4xl font-serif text-[var(--foreground)] tracking-tight">Your Resumes</h1>
            <p className="text-[var(--muted-foreground)] mt-1">Manage and edit your professional profiles</p>
          </div>
          <button
            onClick={() => setShowTemplateGallery(true)}
            className="flex items-center gap-2 bg-[var(--foreground)] text-[var(--background)] px-6 py-3 rounded-full font-medium hover:opacity-90 transition-all hover:scale-105 active:scale-95 shadow-lg"
          >
            <Plus className="w-5 h-5" />
            Create New
          </button>
        </div>

        {/* Template Gallery Modal */}
        {showTemplateGallery && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-300">
            <div className="glass-panel max-w-4xl w-full p-8 relative overflow-hidden">
              <button 
                onClick={() => setShowTemplateGallery(false)}
                className="absolute top-4 right-4 p-2 hover:bg-[var(--muted)]/20 rounded-full"
              >
                <Plus className="w-6 h-6 rotate-45" />
              </button>
              
              <div className="text-center mb-8">
                <h2 className="text-2xl font-serif mb-2">Choose a Structure</h2>
                <p className="text-[var(--muted-foreground)]">Pick a starting point for your new resume</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {templates.map((t) => (
                  <div 
                    key={t.id} 
                    onClick={() => handleCreateWithTemplate(t.id)}
                    className="group cursor-pointer space-y-4"
                  >
                    <div className="aspect-[3/4] rounded-xl overflow-hidden border-2 border-transparent group-hover:border-[var(--foreground)] transition-all shadow-md group-hover:shadow-xl relative">
                      <img src={t.image} alt={t.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <span className="bg-white text-black px-6 py-2 rounded-full font-bold text-sm">Select Style</span>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{t.name}</h3>
                      <p className="text-sm text-[var(--muted-foreground)]">{t.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ... (Previous Loading/Empty/List logic remains the same) */}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-[var(--muted-foreground)]" />
            <p className="text-[var(--muted-foreground)] font-medium">Loading your masterpieces...</p>
          </div>
        ) : resumes.length === 0 ? (
          <div className="glass-panel p-20 text-center space-y-4">
            <div className="w-16 h-16 bg-[var(--muted)]/20 rounded-full flex items-center justify-center mx-auto">
              <FileText className="w-8 h-8 text-[var(--muted-foreground)]" />
            </div>
            <h2 className="text-xl font-medium text-[var(--foreground)]">No resumes found</h2>
            <p className="text-[var(--muted-foreground)] max-w-sm mx-auto">
              Start your journey by creating your first professional resume with our modern classic editor.
            </p>
            <button
              onClick={() => setShowTemplateGallery(true)}
              className="mt-4 text-[var(--foreground)] font-medium hover:underline inline-flex items-center gap-1"
            >
              Create your first resume <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resumes.map((resume) => (
              <div key={resume.id} className="relative group">
                <Link
                  href={`/editor/${resume.id}`}
                  className="block glass-panel p-6 hover:border-[var(--foreground)]/30 transition-all hover:-translate-y-1"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-[var(--muted)]/20 rounded-lg flex items-center justify-center group-hover:bg-[var(--foreground)] group-hover:text-[var(--background)] transition-colors">
                      <FileText className="w-6 h-6" />
                    </div>
                    <ChevronRight className="w-5 h-5 text-[var(--muted-foreground)] group-hover:text-[var(--foreground)] transition-colors" />
                  </div>
                  <h3 className="text-xl font-serif font-medium text-[var(--foreground)] mb-2">{resume.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
                    <Clock className="w-4 h-4" />
                    <span>Last edited recently</span>
                  </div>
                </Link>
                <button
                  onClick={(e) => handleDelete(e, resume.id)}
                  className="absolute top-4 right-12 p-2 text-red-400 opacity-0 group-hover:opacity-100 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all z-10"
                  title="Delete Resume"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
