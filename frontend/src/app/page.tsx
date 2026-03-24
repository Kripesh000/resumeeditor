"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FileText, Sparkles, Zap, Award, ChevronRight } from "lucide-react";

export default function LandingPage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
       router.push("/dashboard");
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] selection:bg-[var(--foreground)] selection:text-[var(--background)]">
      {/* Hero Section */}
      <header className="max-w-7xl mx-auto pt-32 pb-20 px-6 text-center space-y-10">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-sm font-medium animate-in fade-in slide-in-from-top-4 duration-1000">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>The Next Generation of Resume Building</span>
        </div>

        <h1 className="text-7xl md:text-8xl font-serif tracking-tight leading-[1.1] animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-200">
          Modern Classic. <br /> 
          <span className="text-[var(--muted-foreground)]">Perfectly Crafted.</span>
        </h1>

        <p className="max-w-2xl mx-auto text-xl text-[var(--muted-foreground)] font-serif italic animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-400">
          "The elegance of LaTeX meets the simplicity of the modern web. Create resumes that aren't just seen, but remembered."
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-10 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-500">
          <Link
            href="/register"
            className="group px-10 py-5 bg-[var(--foreground)] text-[var(--background)] rounded-full text-lg font-medium hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
          >
            Start Building Free
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/login"
            className="px-10 py-5 glass-panel rounded-full text-lg font-medium hover:bg-[var(--muted)]/10 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </header>

      {/* Feature Section */}
      <section className="max-w-7xl mx-auto py-32 px-6 grid grid-cols-1 md:grid-cols-3 gap-12 border-t border-[var(--muted)]">
        <FeatureCard 
          icon={<Zap className="w-8 h-8" />}
          title="Instant Compiles"
          description="Powered by Tectonic. See your changes in real-time without the LaTeX setup headache."
        />
        <FeatureCard 
          icon={<Award className="w-8 h-8" />}
          title="Modern Classic"
          description="Bridging the gap between traditional typesetting and modern digital standards."
        />
        <FeatureCard 
          icon={<FileText className="w-8 h-8" />}
          title="Smart Management"
          description="Scale your professional journey with multiple resumes tailored for every role."
        />
      </section>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto py-20 px-6 text-center border-t border-[var(--muted)]">
        <div className="text-2xl font-serif tracking-tight mb-4">ResumeStudio</div>
        <p className="text-[var(--muted-foreground)] text-sm">© 2026 ResumeStudio. All rights reserved.</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="space-y-6">
      <div className="w-16 h-16 bg-[var(--muted)]/20 rounded-2xl flex items-center justify-center text-[var(--foreground)]">
        {icon}
      </div>
      <h3 className="text-2xl font-serif text-[var(--foreground)]">{title}</h3>
      <p className="text-[var(--muted-foreground)] leading-relaxed">
        {description}
      </p>
    </div>
  );
}
