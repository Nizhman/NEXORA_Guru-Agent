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
    // Header & Shell
    connectClassroom: "Hubungkan Classroom",
    connectClassroomTitle: "Hubungkan dengan Akun Google Classroom",
    notifications: "Notifikasi",
    openMenu: "Buka menu navigasi",
    closeMenu: "Tutup menu navigasi",
    // Sidebar & Page Titles
    dashboard: "Dashboard",
    assignments: "Manajemen Tugas",
    presentation: "Buat Presentasi",
    quiz: "Generator Kuis",
    grading: "Asisten Penilaian",
    settings: "Pengaturan",
    // Presentation / Lesson Plan
    pptConfigTitle: "Konfigurasi Materi PPT",
    pptConfigSubtitle: "Pilih input manual atau unggah dokumen RPS/Modul untuk dianalisis AI",
    courseName: "Nama Mata Kuliah / Pelajaran",
    topicTitle: "Topik / Judul Presentasi",
    materialSource: "Sumber Rincian Materi",
    manualInput: "Input Manual",
    uploadDoc: "Upload Dokumen (AI)",
    slideCount: "Target Jumlah Slide",
    audience: "Target Audiens / Kelas",
    deliveryStyle: "Gaya Penyampaian & Visual",
    generatePrompt: "Generate Prompt PPT",
    promptResultTitle: "Hasil Prompt Siap Pakai",
    openNotebookLM: "Buka NotebookLM Resmi",
    emptyPromptTitle: "Belum Ada Prompt PPT yang Dibuat",
    emptyPromptDesc: "Pilih mode Input Manual atau Upload Dokumen (AI) di sebelah kiri untuk mulai menyusun prompt.",
    // Common actions
    save: "Simpan",
    cancel: "Batal",
    loading: "Memproses...",
    copy: "Salin",
    copied: "Tersalin",
    aiOutputLanguage: "Bahasa Indonesia",
  },
  en: {
    // Header & Shell
    connectClassroom: "Connect Classroom",
    connectClassroomTitle: "Connect with Google Classroom Account",
    notifications: "Notifications",
    openMenu: "Open navigation menu",
    closeMenu: "Close navigation menu",
    // Sidebar & Page Titles
    dashboard: "Dashboard",
    assignments: "Assignments",
    presentation: "Presentation Maker",
    quiz: "Quiz Generator",
    grading: "Grading Assistant",
    settings: "Settings",
    // Presentation / Lesson Plan
    pptConfigTitle: "Slide Material Configuration",
    pptConfigSubtitle: "Choose manual input or upload RPS/module docs for AI analysis",
    courseName: "Course / Subject Name",
    topicTitle: "Presentation Topic / Title",
    materialSource: "Material Breakdown Source",
    manualInput: "Manual Input",
    uploadDoc: "Upload Document (AI)",
    slideCount: "Target Slide Count",
    audience: "Target Audience / Class",
    deliveryStyle: "Delivery & Visual Style",
    generatePrompt: "Generate PPT Prompt",
    promptResultTitle: "Ready-to-Use Prompt Output",
    openNotebookLM: "Open Official NotebookLM",
    emptyPromptTitle: "No PPT Prompt Generated Yet",
    emptyPromptDesc: "Select Manual Input or Upload Document (AI) on the left to start building a prompt.",
    // Common actions
    save: "Save",
    cancel: "Cancel",
    loading: "Processing...",
    copy: "Copy",
    copied: "Copied",
    aiOutputLanguage: "English",
  },
} as const;

export type DictKey = keyof typeof dictionary.id;

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (key: DictKey) => string;
}

const fallbackValue: LanguageContextValue = {
  lang: "id",
  setLang: () => {},
  toggleLang: () => {},
  t: (key) => dictionary.id[key],
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("id");

  useEffect(() => {
    const saved = window.localStorage.getItem("nexora_lang");
    if (saved === "id" || saved === "en") {
      setLangState(saved);
      document.documentElement.lang = saved;
    }
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    window.localStorage.setItem("nexora_lang", next);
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
  return ctx ?? fallbackValue;
}