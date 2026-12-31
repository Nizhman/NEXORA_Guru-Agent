"use client";

import { useState, useEffect } from "react";
import Header from "../../components/Header";
import { useLanguage } from "../../components/LanguageProvider";
import {
  HelpCircle,
  Sparkles,
  Loader2,
  FileText,
  Download,
  ExternalLink,
  CheckCircle2,
  BookOpen,
  Cpu,
} from "lucide-react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

interface QuizQuestion {
  id?: string | number;
  question: string;
  options?: string[];
  answer: string;
  explanation?: string;
  error?: string;
}

export default function QuizGeneratorPage() {
  const { lang } = useLanguage();
  const isId = lang === "id";

  const [loading, setLoading] = useState(false);
  const [exportingGForm, setExportingGForm] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [aiMeta, setAiMeta] = useState<{
    model_used: string;
    api_key_preview: string;
    source: "settings" | "executed";
  } | null>(null);

  // State Form Parameter
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("");
  const [count, setCount] = useState("");

  // Ambil konfigurasi aktif dari Settings saat halaman dimuat
  useEffect(() => {
    const fetchActiveConfig = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/settings/google`);
        if (res.ok) {
          const data = await res.json();
          const rawKey = data.GEMINI_API_KEY || "";
          const maskedKey =
            rawKey.length > 10
              ? `${rawKey.slice(0, 6)}...${rawKey.slice(-4)}`
              : rawKey
                ? "***"
                : "";

          setAiMeta({
            model_used: data.GEMINI_MODEL || "gemini-2.5-flash",
            api_key_preview: maskedKey,
            source: "settings",
          });
        }
      } catch {
        // Abaikan jika backend belum siap
      }
    };

    fetchActiveConfig();
  }, []);

  // Handler untuk Generate Kuis
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedCount = parseInt(count || "5", 10);

    if (isNaN(parsedCount) || parsedCount < 1) {
      alert(
        isId
          ? "Masukkan jumlah soal minimal 1."
          : "Enter at least 1 question."
      );
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/ai/generate-quiz`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          subject,
          grade,
          count: parsedCount,
          language: lang,
        }),
      });

      const data = await res.json();
      if (data.status === "success" && Array.isArray(data.questions)) {
        if (data.questions.length === 1 && data.questions[0].error) {
          alert(data.questions[0].error);
          return;
        }

        setQuestions(data.questions);

        if (data.model_used || data.api_key_preview) {
          setAiMeta({
            model_used: data.model_used || "-",
            api_key_preview: data.api_key_preview || "-",
            source: "executed",
          });
        }
      } else {
        alert(
          data.detail ||
            (isId
              ? "Gagal menghasilkan kuis dari AI."
              : "Failed to generate quiz from AI.")
        );
      }
    } catch {
      alert(
        isId
          ? "Terjadi kesalahan koneksi ke backend FastAPI."
          : "Connection error to the FastAPI backend."
      );
    } finally {
      setLoading(false);
    }
  };

  // Handler Ekspor ke Word (.docx)
  const handleExportDocx = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/ai/quiz/export/docx`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, subject, grade, questions, language: lang }),
      });

      if (!res.ok) {
        throw new Error(
          isId ? "Gagal mengunduh dokumen Word." : "Failed to download Word file."
        );
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      const safeTopic = (topic || (isId ? "Kuis_AI" : "AI_Quiz"))
        .trim()
        .replace(/\s+/g, "_");
      a.href = url;
      a.download = `${isId ? "Kuis" : "Quiz"}_${safeTopic}.docx`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      alert(
        isId
          ? "Gagal mengekspor kuis ke Word."
          : "Failed to export quiz to Word."
      );
    }
  };

  // Handler Ekspor ke PDF
  const handleExportPdf = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/ai/quiz/export/pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, subject, grade, questions, language: lang }),
      });

      if (!res.ok) {
        throw new Error(
          isId ? "Gagal mengunduh PDF." : "Failed to download PDF."
        );
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      const safeTopic = (topic || (isId ? "Kuis_AI" : "AI_Quiz"))
        .trim()
        .replace(/\s+/g, "_");
      a.href = url;
      a.download = `${isId ? "Kuis" : "Quiz"}_${safeTopic}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      alert(
        isId ? "Gagal mengekspor kuis ke PDF." : "Failed to export quiz to PDF."
      );
    }
  };

  // Handler Ekspor ke Google Forms
  const handleExportGoogleForm = async () => {
    setExportingGForm(true);
    try {
      const res = await fetch(`${API_BASE_URL}/ai/quiz/export/gform`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, subject, grade, questions, language: lang }),
      });

      const data = await res.json();
      if (data.status === "success" && data.editUrl) {
        window.open(data.editUrl, "_blank", "noopener,noreferrer");
      } else {
        alert(
          isId
            ? "Gagal membuat Google Form otomatis."
            : "Failed to create Google Form automatically."
        );
      }
    } catch {
      alert(
        isId
          ? "Terjadi kesalahan saat menghubungkan ke Google Forms Service."
          : "An error occurred while connecting to Google Forms Service."
      );
    } finally {
      setExportingGForm(false);
    }
  };

  const displayApiKey =
    aiMeta?.api_key_preview || (isId ? "Belum Terpasang" : "Not Configured");

  return (
    <div className="relative flex-1 min-h-screen w-full overflow-x-hidden bg-[#09090b] text-slate-100 font-sans pb-10 sm:pb-12">
      {/* Mesh Glow Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[20rem] sm:w-[30rem] h-[20rem] sm:h-[30rem] rounded-full bg-indigo-600/15 blur-[120px]" />
        <div className="absolute top-1/2 -right-32 w-[18rem] sm:w-[28rem] h-[18rem] sm:h-[28rem] rounded-full bg-purple-600/10 blur-[120px]" />
        <div className="absolute -bottom-32 left-1/3 w-[20rem] sm:w-[32rem] h-[20rem] sm:h-[32rem] rounded-full bg-emerald-500/10 blur-[120px]" />
      </div>

      <div className="relative">
        <Header titleKey="quiz" />

        <div className="p-4 sm:p-6 lg:p-8 space-y-5 sm:space-y-6 max-w-[1400px] mx-auto">
          {/* PANEL KONTROL & FORM INPUT */}
          <div className="relative rounded-2xl p-[1px] bg-gradient-to-b from-white/15 via-white/5 to-transparent shadow-2xl">
            <div className="bg-[#12121a]/80 backdrop-blur-xl p-4 sm:p-6 rounded-[calc(1rem-1px)] space-y-4">
              {/* Baris Status Konfigurasi AI */}
              {aiMeta && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10 text-xs">
                  <span className="text-slate-400">
                    {aiMeta.source === "executed"
                      ? isId
                        ? "Dieksekusi menggunakan konfigurasi aktif:"
                        : "Executed using active configuration:"
                      : isId
                        ? "Konfigurasi Settings terdeteksi:"
                        : "Detected Settings configuration:"}
                  </span>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 w-full sm:w-auto">
                    <Cpu className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span className="break-all">Model: {aiMeta.model_used}</span>
                    <span className="text-slate-600 hidden sm:inline">|</span>
                    <span className="break-all">API Key: {displayApiKey}</span>
                  </div>
                </div>
              )}

              <form
                onSubmit={handleGenerate}
                className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4 items-end"
              >
                {/* Topik / Materi */}
                <div className="md:col-span-5">
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {isId ? "Topik & Materi Soal" : "Topic & Question Material"}
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 sm:px-4 py-2.5 text-sm bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-slate-500 focus:bg-white/[0.08] focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                    placeholder={
                      isId
                        ? "Contoh: Dasar-dasar Pemrograman Python"
                        : "Example: Python Programming Basics"
                    }
                    required
                  />
                </div>

                {/* Mata Pelajaran */}
                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {isId ? "Mata Pelajaran" : "Subject / Course"}
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={
                      isId
                        ? "Contoh: Pemrograman Web"
                        : "Example: Web Programming"
                    }
                    className="w-full px-3.5 sm:px-4 py-2.5 text-sm bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-slate-500 focus:bg-white/[0.08] focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                    required
                  />
                </div>

                {/* Kelas / Tingkat */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {isId ? "Kelas / Tingkat" : "Class / Grade"}
                  </label>
                  <input
                    type="text"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    placeholder={
                      isId
                        ? "Contoh: Mahasiswa Semester 5"
                        : "Example: Semester 5 Students"
                    }
                    className="w-full px-3.5 sm:px-4 py-2.5 text-sm bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-slate-500 focus:bg-white/[0.08] focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                    required
                  />
                </div>

                {/* Jumlah Soal (Input Angka) */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {isId ? "Jumlah Soal" : "Question Count"}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={count}
                    onChange={(e) => setCount(e.target.value)}
                    placeholder={isId ? "Contoh: 5" : "Example: 5"}
                    className="w-full px-3.5 sm:px-4 py-2.5 text-sm bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-slate-500 focus:bg-white/[0.08] focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all [color-scheme:dark]"
                    required
                  />
                </div>

                {/* Tombol Action */}
                <div className="md:col-span-12 pt-1 sm:pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:opacity-95 transition-all shadow-lg shadow-indigo-500/25 disabled:opacity-50 flex items-center justify-center gap-2 active:scale-[0.98]"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                        <span>
                          {isId ? "Generating..." : "Generating quiz..."}
                        </span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 shrink-0" />
                        <span>{isId ? "Buat Kuis AI" : "Generate AI Quiz"}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* BARIS TOMBOL EKSPOR (HANYA MUNCUL JIKA KUIS SUDAH DIBUAT) */}
          {questions.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-4 bg-[#12121a]/90 border border-white/10 rounded-2xl backdrop-blur-xl shadow-xl">
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs text-slate-300 font-medium min-w-0">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>
                    {isId
                      ? `Format Ekspor Kuis (${questions.length} Soal):`
                      : `Quiz Export Formats (${questions.length} Questions):`}
                  </span>
                </div>
                {aiMeta && (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-mono text-emerald-300 break-all">
                    ✓ {aiMeta.model_used} ({displayApiKey})
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto shrink-0">
                <button
                  type="button"
                  onClick={handleExportDocx}
                  className="justify-center px-3.5 py-2 text-xs font-semibold text-white bg-blue-600/80 hover:bg-blue-600 border border-blue-500/30 rounded-xl flex items-center gap-2 transition-all shadow-md active:scale-95"
                >
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span>Word (.docx)</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="justify-center px-3.5 py-2 text-xs font-semibold text-white bg-rose-600/80 hover:bg-rose-600 border border-rose-500/30 rounded-xl flex items-center gap-2 transition-all shadow-md active:scale-95"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>PDF Document</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportGoogleForm}
                  disabled={exportingGForm}
                  className="justify-center px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600/80 hover:bg-emerald-600 border border-emerald-500/30 rounded-xl flex items-center gap-2 transition-all shadow-md disabled:opacity-50 active:scale-95"
                >
                  {exportingGForm ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                  ) : (
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>Google Forms</span>
                </button>
              </div>
            </div>
          )}

          {/* DAFTAR SOAL KUIS */}
          <div className="space-y-4">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="p-4 sm:p-6 bg-[#12121a]/60 border border-white/10 rounded-2xl animate-pulse space-y-3"
                  >
                    <div className="h-5 bg-white/10 rounded w-1/3 sm:w-1/4" />
                    <div className="h-4 bg-white/5 rounded w-3/4" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                      <div className="h-10 bg-white/5 rounded-xl" />
                      <div className="h-10 bg-white/5 rounded-xl" />
                    </div>
                  </div>
                ))}
              </div>
            ) : questions.length > 0 ? (
              questions.map((q, idx) => (
                <div
                  key={idx}
                  className="relative rounded-2xl p-[1px] bg-gradient-to-b from-white/10 via-white/5 to-transparent shadow-lg"
                >
                  <div className="bg-[#12121a]/80 backdrop-blur-xl p-4 sm:p-6 rounded-[calc(1rem-1px)] space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <span className="font-bold text-sm text-indigo-400">
                        {isId ? "Soal" : "Question"} #{q.id || idx + 1}
                      </span>
                      <span className="text-xs px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full font-semibold flex items-center gap-1.5 max-w-full">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span className="break-words">
                          {isId ? "Kunci" : "Answer"}: {q.answer}
                        </span>
                      </span>
                    </div>

                    <p className="font-semibold text-slate-100 text-sm leading-relaxed break-words">
                      {q.question}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {q.options?.map((opt: string, i: number) => (
                        <div
                          key={i}
                          className="p-3 text-xs bg-white/[0.03] border border-white/10 rounded-xl text-slate-300 hover:bg-white/[0.06] transition-colors break-words"
                        >
                          {opt}
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 text-xs text-amber-300/90 bg-amber-500/10 p-3.5 rounded-xl border border-amber-500/20 leading-relaxed break-words">
                      <span className="font-semibold text-amber-400">
                        {isId ? "Pembahasan:" : "Explanation:"}
                      </span>{" "}
                      {q.explanation}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 sm:p-16 border-2 border-dashed border-white/10 rounded-2xl bg-white/[0.01] text-center space-y-3">
                <div className="p-3.5 sm:p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 w-fit mx-auto">
                  <HelpCircle className="w-7 h-7 sm:w-8 sm:h-8" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-300">
                    {isId
                      ? "Belum Ada Kuis yang Dibuat"
                      : "No Quiz Generated Yet"}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {isId ? (
                      <>
                        Isi topik materi dan jumlah soal di atas, lalu tekan{" "}
                        <span className="text-indigo-400 font-medium">
                          Buat Kuis AI
                        </span>
                      </>
                    ) : (
                      <>
                        Enter the topic and question count above, then click{" "}
                        <span className="text-indigo-400 font-medium">
                          Generate AI Quiz
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}