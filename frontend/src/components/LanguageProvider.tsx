"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

export type Lang = "id" | "en";

const dictionary = {
  id: {
    connectClassroom: "Hubungkan Classroom",
    connectClassroomTitle: "Hubungkan dengan Akun Google Classroom",
    notifications: "Notifikasi",
    openMenu: "Buka menu navigasi",
    closeMenu: "Tutup menu navigasi",
    dashboard: "Dashboard",
    assignments: "Manajemen Tugas",
    presentation: "Buat Presentasi",
    quiz: "Generator Kuis",
    grading: "Asisten Penilaian",
    settings: "Pengaturan",
  },
  en: {
    connectClassroom: "Connect Classroom",
    connectClassroomTitle: "Connect with Google Classroom Account",
    notifications: "Notifications",
    openMenu: "Open navigation menu",
    closeMenu: "Close navigation menu",
    dashboard: "Dashboard",
    assignments: "Assignments",
    presentation: "Presentation Maker",
    quiz: "Quiz Generator",
    grading: "Grading Assistant",
    settings: "Settings",
  },
} as const;

type DictKey = keyof typeof dictionary.id;

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (key: DictKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("id");

  useEffect(() => {
    const saved = localStorage.getItem("nexora_lang");
    if (saved === "id" || saved === "en") {
      setLangState(saved);
      document.documentElement.lang = saved;
    }
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    localStorage.setItem("nexora_lang", next);
    document.documentElement.lang = next;
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "id" ? "en" : "id");
  }, [lang, setLang]);

  const t = useCallback((key: DictKey) => dictionary[lang][key], [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage harus dipakai di dalam LanguageProvider");
  }
  return ctx;
}