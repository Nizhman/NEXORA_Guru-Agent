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
    dashboardMain: "Dashboard Utama",
    assignments: "Manajemen Tugas",
    presentation: "Buat Presentasi",
    quiz: "Generator Kuis",
    grading: "Asisten Penilaian",
    settings: "Pengaturan",
    // Dashboard Content
    workspaceBadge: "NEXORA Workspace",
    welcomeTitle: "Selamat Datang, Pak Nizar",
    welcomeDesc:
      "Kelola penugasan Google Classroom, susun kerangka materi presentasi dari RPS, buat kuis otomatis, dan evaluasi jawaban mahasiswa dalam satu dasbor terpadu.",
    connectGoogleClassroom: "Hubungkan Google Classroom",
    refresh: "Refresh",
    classesTeaching: "Kelas Mengajar",
    activeClassroomClasses: "Kelas aktif di Google Classroom",
    activeTasks: "Tugas Aktif",
    draftsWaitingRelease: "0 draft terjadwal menunggu rilis",
    submissionRate: "Rasio Pengumpulan",
    submissionSummary: "0 dari 0 pengumpulan tugas",
    googleApiStatus: "Integrasi Google API",
    configured: "Terkonfigurasi",
    manageApiKeys: "Kelola API Keys",
    quickAiAccess: "Akses Cepat Asisten AI",
    quickPptTitle: "Buat Presentasi",
    quickPptDesc:
      "Unggah dokumen RPS/modul atau ketik materi untuk menyusun prompt presentasi siap pakai di NotebookLM.",
    quickQuizTitle: "Generator Quiz",
    quickQuizDesc:
      "Buat soal pilihan ganda lengkap dengan kunci jawaban, pembahasan, serta ekspor ke Word, PDF, atau Google Forms.",
    quickGradingTitle: "Asisten Penilaian",
    quickGradingDesc:
      "Evaluasi jawaban esai mahasiswa secara objektif berdasarkan rubrik penilaian yang Anda tentukan.",
    classroomTaskMonitor: "Pantauan Tugas Google Classroom",
    classroomTaskMonitorDesc:
      "Ringkasan status pengumpulan tugas terbaru dari kelas Anda",
    manageAllTasks: "Kelola Semua Tugas",
    classroomEmptyState:
      "Hubungkan akun Google Classroom di menu Manajemen Tugas untuk melihat pantauan tugas di sini.",
    // Presentation / Lesson Plan
    pptConfigTitle: "Konfigurasi Materi PPT",
    pptConfigSubtitle:
      "Pilih input manual atau unggah dokumen RPS/Modul untuk dianalisis AI",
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
    emptyPromptDesc:
      "Pilih mode Input Manual atau Upload Dokumen (AI) di sebelah kiri untuk mulai menyusun prompt.",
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
    dashboardMain: "Main Dashboard",
    assignments: "Assignments",
    presentation: "Presentation Maker",
    quiz: "Quiz Generator",
    grading: "Grading Assistant",
    settings: "Settings",
    // Dashboard Content
    workspaceBadge: "NEXORA Workspace",
    welcomeTitle: "Welcome Back, Pak Nizar",
    welcomeDesc:
      "Manage Google Classroom assignments, outline lecture slides from RPS, generate quizzes automatically, and evaluate student answers in one unified workspace.",
    connectGoogleClassroom: "Connect Google Classroom",
    refresh: "Refresh",
    classesTeaching: "Classes Teaching",
    activeClassroomClasses: "Active classes in Google Classroom",
    activeTasks: "Active Assignments",
    draftsWaitingRelease: "0 scheduled drafts waiting for release",
    submissionRate: "Submission Rate",
    submissionSummary: "0 of 0 submissions received",
    googleApiStatus: "Google API Integration",
    configured: "Configured",
    manageApiKeys: "Manage API Keys",
    quickAiAccess: "Quick AI Assistant Access",
    quickPptTitle: "Presentation Maker",
    quickPptDesc:
      "Upload RPS/module documents or enter topics to build ready-to-use slide prompts for NotebookLM.",
    quickQuizTitle: "Quiz Generator",
    quickQuizDesc:
      "Create multiple-choice questions with answer keys, explanations, and export to Word, PDF, or Google Forms.",
    quickGradingTitle: "Grading Assistant",
    quickGradingDesc:
      "Evaluate student essays objectively based on your grading rubric.",
    classroomTaskMonitor: "Google Classroom Task Monitor",
    classroomTaskMonitorDesc:
      "Summary of latest submission statuses from your classes",
    manageAllTasks: "Manage All Assignments",
    classroomEmptyState:
      "Connect your Google Classroom account in Assignments to view task monitoring here.",
    // Presentation / Lesson Plan
    pptConfigTitle: "Slide Material Configuration",
    pptConfigSubtitle:
      "Choose manual input or upload RPS/module docs for AI analysis",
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
    emptyPromptDesc:
      "Select Manual Input or Upload Document (AI) on the left to start building a prompt.",
    // Common actions
    save: "Save",
    cancel: "Cancel",
    loading: "Processing...",
    copy: "Copy",
    copied: "Copied",
    aiOutputLanguage: "English",
  },
} satisfies Record<Lang, Record<string, string>>;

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
    try {
      const saved = window.localStorage.getItem("nexora_lang");
      if (saved === "id" || saved === "en") {
        setLangState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Abaikan jika storage diblokir browser
    }
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem("nexora_lang", next);
      document.documentElement.lang = next;
    } catch {
      // Abaikan jika storage diblokir browser
    }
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