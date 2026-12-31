"use client";

import { Bell, Menu } from "lucide-react";
import { useAppShell } from "./AppShell";
import { useLanguage, type DictKey } from "./LanguageProvider";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

interface HeaderProps {
  title?: string;
  titleKey?: DictKey;
  onOpenMenu?: () => void;
}

export default function Header({ title, titleKey, onOpenMenu }: HeaderProps) {
  const { openDrawer } = useAppShell();
  const { lang, setLang, t } = useLanguage();

  const resolvedTitle = titleKey
    ? t(titleKey)
    : title === "Dashboard Utama"
      ? lang === "id"
        ? "Dashboard Utama"
        : "Main Dashboard"
      : title ?? t("dashboard");

  const handleMenuClick = () => {
    if (onOpenMenu) onOpenMenu();
    else openDrawer();
  };

  const handleConnectClassroom = () => {
    window.location.href = `${API_BASE_URL}/api/auth/google`;
  };

  return (
    <header className="min-h-16 pt-[env(safe-area-inset-top)] bg-[#0b0d17]/85 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30 transition-colors">
      {/* Hamburger (HP) + Title */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={handleMenuClick}
          className="lg:hidden p-2 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800/90 text-slate-100 shrink-0 transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
          aria-label={t("openMenu")}
          title={t("openMenu")}
        >
          <Menu className="w-5 h-5" />
        </button>

        <h2 className="text-base sm:text-xl font-bold text-white tracking-tight truncate">
          {resolvedTitle}
        </h2>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Toggle Bahasa ID / EN */}
        <div
          className="inline-flex items-center p-0.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-semibold"
          role="group"
          aria-label={lang === "id" ? "Pilih bahasa" : "Select language"}
        >
          <button
            type="button"
            onClick={() => setLang("id")}
            aria-pressed={lang === "id"}
            className={`px-2 py-1.5 rounded-lg transition-all ${
              lang === "id"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            ID
          </button>
          <button
            type="button"
            onClick={() => setLang("en")}
            aria-pressed={lang === "en"}
            className={`px-2 py-1.5 rounded-lg transition-all ${
              lang === "en"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            EN
          </button>
        </div>

        <button
          type="button"
          onClick={handleConnectClassroom}
          className="px-2.5 sm:px-3 py-2 bg-slate-900 border border-slate-800 hover:border-emerald-500/60 hover:bg-slate-800/80 rounded-xl text-xs font-semibold text-slate-200 flex items-center gap-2 transition-all shadow-sm active:scale-95"
          title={t("connectClassroomTitle")}
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span className="hidden sm:inline">{t("connectClassroom")}</span>
        </button>

        <button
          type="button"
          className="p-2.5 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-xl relative transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
          aria-label={t("notifications")}
          title={t("notifications")}
        >
          <Bell className="w-5 h-5" />
          <span className="w-2.5 h-2.5 bg-rose-500 rounded-full absolute top-2 right-2 ring-2 ring-[#0b0d17]" />
        </button>
      </div>
    </header>
  );
}