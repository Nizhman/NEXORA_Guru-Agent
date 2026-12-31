"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CheckSquare,
  Presentation,
  HelpCircle,
  GraduationCap,
  Settings,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";

const navigation = [
  { key: "dashboard" as const, href: "/", icon: LayoutDashboard },
  { key: "assignments" as const, href: "/tasks", icon: CheckSquare },
  { key: "presentation" as const, href: "/lesson-plan", icon: Presentation },
  { key: "quiz" as const, href: "/quiz", icon: HelpCircle },
  { key: "grading" as const, href: "/grading", icon: GraduationCap },
  { key: "settings" as const, href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { lang, t } = useLanguage();

  const subtitle =
    lang === "id" ? "Asisten Digital Guru" : "AI Teacher Assistant";
  const teacherName = "Pak Nizar, S.Kom";
  const teacherRole =
    lang === "id" ? "Guru Sistem Informasi" : "Information Systems Teacher";

  return (
    <aside className="w-full bg-[#0f111a] text-white min-h-full flex flex-col">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800/80">
        <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-800 border border-indigo-500/30 shadow-md shrink-0">
          <img
            src="/logo-nexora.jpg"
            alt="Logo NEXORA"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="min-w-0">
          <h1 className="font-bold text-lg leading-tight truncate">NEXORA</h1>
          <p className="text-xs text-slate-400 truncate">{subtitle}</p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          const label = t(item.key);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800/80">
        <div className="bg-slate-800/50 p-3 rounded-lg flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center font-bold justify-center border border-indigo-500/30 shrink-0">
            N
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium text-white truncate">
              {teacherName}
            </p>
            <p className="text-xs text-slate-400 truncate">{teacherRole}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}