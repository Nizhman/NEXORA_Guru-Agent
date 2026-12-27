"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { usePathname } from "next/navigation";
import { X, ShieldCheck } from "lucide-react";
import Sidebar from "./Sidebar";

interface ShellContextValue {
  mobileOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
}

const ShellContext = createContext<ShellContextValue | null>(null);

export function useAppShell() {
  const ctx = useContext(ShellContext);
  if (!ctx) {
    return {
      mobileOpen: false,
      openDrawer: () => {},
      closeDrawer: () => {},
      toggleDrawer: () => {},
    };
  }
  return ctx;
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const openDrawer = useCallback(() => {
    openerRef.current = document.activeElement as HTMLElement | null;
    setDragOffset(0);
    setMobileOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsDragging(false);
    setDragOffset(0);
    setMobileOpen(false);
    requestAnimationFrame(() => {
      openerRef.current?.focus();
      openerRef.current = null;
    });
  }, []);

  const toggleDrawer = useCallback(() => {
    if (mobileOpen) closeDrawer();
    else openDrawer();
  }, [mobileOpen, openDrawer, closeDrawer]);

  // Tutup drawer otomatis setiap kali berpindah halaman
  useEffect(() => {
    setMobileOpen(false);
    setDragOffset(0);
    setIsDragging(false);
  }, [pathname]);

  // Kunci scroll latar belakang, fokus ke tombol X, dan dukungan Escape
  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen, closeDrawer]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const deltaX = e.touches[0].clientX - touchStartX.current;
    if (deltaX < 0) {
      setDragOffset(deltaX);
    }
  };

  const handleTouchEnd = () => {
    if (dragOffset < -72) {
      closeDrawer();
    } else {
      setDragOffset(0);
      setIsDragging(false);
    }
    touchStartX.current = null;
  };

  return (
    <ShellContext.Provider
      value={{ mobileOpen, openDrawer, closeDrawer, toggleDrawer }}
    >
      <div className="flex min-h-screen w-full overflow-x-hidden bg-[#0b0d17] text-slate-100">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:w-64 lg:shrink-0 border-r border-slate-800/80 bg-[#0f111a]">
          <div className="sticky top-0 h-screen overflow-y-auto no-scrollbar">
            <Sidebar />
          </div>
        </aside>

        {/* Mobile Backdrop */}
        <div
          onClick={closeDrawer}
          aria-hidden={!mobileOpen}
          className={`fixed inset-0 z-40 lg:hidden bg-black/70 backdrop-blur-xs transition-opacity duration-300 ${
            mobileOpen
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          }`}
        />

        {/* Mobile Slide-Over Drawer dengan Swipe-to-Close */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{
            transform: mobileOpen
              ? `translateX(${Math.min(0, dragOffset)}px)`
              : "translateX(-100%)",
          }}
          className={`fixed inset-y-0 left-0 z-50 lg:hidden w-[84vw] max-w-72 flex flex-col bg-[#0f111a] border-r border-slate-800/90 shadow-2xl pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] ${
            isDragging
              ? "transition-none"
              : "transition-transform duration-300 ease-out"
          }`}
          onClick={(e) => {
            const target = e.target as HTMLElement;
            if (target.closest("a, [data-close-drawer='true']")) {
              closeDrawer();
            }
          }}
        >
          {/* Tombol X sejajar di kanan atas dengan fade tipis */}
          <div className="pointer-events-none sticky top-0 z-20 flex justify-end px-3 pt-3 pb-2 bg-gradient-to-b from-[#0f111a] via-[#0f111a]/85 to-transparent">
            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeDrawer}
              aria-label="Tutup menu navigasi"
              className="pointer-events-auto w-9 h-9 inline-flex items-center justify-center rounded-full bg-slate-900/95 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700/80 shadow-lg active:scale-95 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="-mt-12 flex-1 overflow-y-auto overscroll-contain no-scrollbar">
            <Sidebar />
          </div>

          {/* Drawer Footer */}
          <div className="px-4 py-3 border-t border-slate-800/80 bg-slate-950/50 text-[11px] text-slate-400 flex items-center justify-between shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Geser ke kiri untuk tutup
            </span>
            <span className="font-mono text-[10px] text-slate-500">ESC</span>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 flex flex-col">{children}</main>
      </div>
    </ShellContext.Provider>
  );
}