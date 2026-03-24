"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, FileText, LayoutDashboard } from "lucide-react";

export function Navbar() {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-[var(--muted)] px-6 py-4 flex items-center justify-between">
      <Link href="/dashboard" className="flex items-center gap-2 group">
        <div className="w-8 h-8 bg-[var(--foreground)] text-[var(--background)] rounded flex items-center justify-center font-serif font-bold transition-transform group-hover:scale-110">
          R
        </div>
        <span className="font-serif text-xl tracking-tight text-[var(--foreground)]">ResumeStudio</span>
      </Link>

      <div className="flex items-center gap-6 text-sm font-medium">
        <Link href="/dashboard" className="flex items-center gap-2 text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">
          <LayoutDashboard className="w-4 h-4" />
          Dashboard
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-red-500/80 hover:text-red-500 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </nav>
  );
}
