"use client";

import { useState, useEffect } from "react";
import Header from "../../components/Header";
import { useLanguage } from "../../components/LanguageProvider";
import {
  Sparkles,
  Presentation,
  Copy,
  Check,
  ExternalLink,
  BookOpen,
  Layers,
  Wand2,
  Upload,
  FileText,
  Edit3,
  Loader2,
  X,
  Cpu,
} from "lucide-react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export default function PptPromptGeneratorPage() {
  const { lang, t } = useLanguage();
  const isId = lang === "id";

  const [inputMode, setInputMode] = useState<"manual" | "upload">("manual");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copied, setCopied] = useState(false);

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [aiExtractedSummary, setAiExtractedSummary] = useState<string>("");
  const [generatedPrompt, setGeneratedPrompt] = useState<string>("");

  const [aiMeta, setAiMeta] = useState<{
    model_used: string;
    api_key_preview: string;
    source: "settings" | "executed";
  } | null>(null);

  const [form, setForm] = useState({
    courseName: "",
    topic: "",
    materials: "",
    slideCount: "",
    audience: "",
    style: "",
  });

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

  // Handler Utama: Bisa berjalan via Input Manual maupun Upload Dokumen AI
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsedSlideCount = Math.max(
      3,
      parseInt(form.slideCount || "10", 10) || 10
    );
    const audienceLabel =
      form.audience.trim() ||
      (isId ? "Mahasiswa / Peserta Kelas" : "University Students / Class");
    const styleLabel =
      form.style.trim() ||
      (isId
        ? "Akademik, terstruktur, visual & mudah dipahami"
        : "Academic, structured, visual & easy to follow");

    // MODE 1: INPUT MANUAL
    if (inputMode === "manual") {
      setAiExtractedSummary("");
      const lastContentSlide = Math.max(3, parsedSlideCount - 2);

      const promptTemplate = isId
        ? `Bertindaklah sebagai seorang Dosen/Pengajar ahli dan Desainer Presentasi Akademik. 
Buatkan kerangka dan materi slide presentasi (PowerPoint/PPT) yang komprehensif, terstruktur, dan menarik berdasarkan sumber materi/RPS yang saya unggah serta detail berikut:

📌 **IDENTITAS PERKULIAHAN**
- Mata Kuliah: ${form.courseName}
- Topik Bahasan: ${form.topic}
- Target Audiens: ${audienceLabel}
- Jumlah Slide: Sekitar ${parsedSlideCount} slide
- Gaya Bahasa & Visual: ${styleLabel}

📚 **MATERI & BAHAN KAJIAN YANG HARUS DIBAHAS**
${form.materials}

📋 **INSTRUKSI STRUKTUR OUTPUT PER SLIDE**
Untuk setiap slide (dari Slide 1 hingga Slide ${parsedSlideCount}), tuliskan dengan format berikut:
1. **Judul Slide** (singkat, jelas, dan menarik)
2. **Poin-Poin Utama Isi Slide** (gunakan bullet points yang ringkas, padat, tidak berupa paragraf panjang agar mudah dibaca di layar)
3. **Saran Visual / Diagram / Ilustrasi** (jelaskan grafik, tabel, alur arsitektur, atau ikon yang cocok ditampilkan di slide tersebut)
4. **Catatan Pembicara (Speaker Notes)** (narasi penjelasan mendalam yang dapat saya ucapkan saat menjelaskan slide ini di depan kelas)

Pastikan alur materi dimulai dari:
- Slide 1: Judul Topik & Tujuan Pembelajaran (CPMK/Sub-CPMK)
- Slide 2: Apersepsi / Studi Kasus Pengantar
- Slide 3 s.d. ${lastContentSlide}: Pembahasan Inti Bahan Kajian secara bertahap
- 2 Slide Terakhir: Rangkuman / Kesimpulan & Pertanyaan Diskusi / Kuis Singkat untuk Mahasiswa.`
        : `Act as an expert lecturer and academic presentation designer.
Create a comprehensive, structured, and engaging PowerPoint/PPT outline and slide deck based on the course materials/syllabus details below:

📌 **COURSE IDENTITY**
- Course / Subject: ${form.courseName}
- Topic / Title: ${form.topic}
- Target Audience: ${audienceLabel}
- Slide Count: Around ${parsedSlideCount} slides
- Tone & Visual Style: ${styleLabel}

📚 **CORE MATERIALS & TOPICS TO COVER**
${form.materials}

📋 **PER-SLIDE OUTPUT INSTRUCTIONS**
For every slide (Slide 1 to Slide ${parsedSlideCount}), use this format:
1. **Slide Title** (concise, clear, and engaging)
2. **Key Slide Points** (short, scannable bullet points—avoid dense paragraphs)
3. **Visual / Diagram / Illustration Suggestion** (describe charts, tables, architecture flows, or icons)
4. **Speaker Notes** (clear narrative notes to deliver in class)

Follow this flow:
- Slide 1: Topic Title & Learning Objectives
- Slide 2: Warm-up / Introductory Case Study
- Slides 3 to ${lastContentSlide}: Step-by-step core concepts
- Final 2 Slides: Summary / Conclusion & Discussion Questions / Quick Quiz.`;

      setGeneratedPrompt(promptTemplate);
      return;
    }

    // MODE 2: UPLOAD DOKUMEN & ANALISIS AI
    if (!uploadedFile) {
      alert(
        isId
          ? "Silakan unggah dokumen materi atau RPS (PDF/DOCX/TXT) terlebih dahulu."
          : "Please upload a syllabus or course material document (PDF/DOCX/TXT) first."
      );
      return;
    }

    setIsAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append("course_name", form.courseName);
      formData.append("topic", form.topic);
      formData.append("slide_count", String(parsedSlideCount));
      formData.append("audience", audienceLabel);
      formData.append("style", styleLabel);
      formData.append("language", lang);
      formData.append("file", uploadedFile);

      const res = await fetch(`${API_BASE_URL}/ai/analyze-ppt-material`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(
          errData.detail ||
            (isId
              ? "Gagal menganalisis dokumen materi."
              : "Failed to analyze course material document.")
        );
      }

      const data = await res.json();
      setAiExtractedSummary(data.extracted_materials || "");
      setGeneratedPrompt(data.prompt || "");

      if (data.model_used || data.api_key_preview) {
        setAiMeta({
          model_used: data.model_used || "-",
          api_key_preview: data.api_key_preview || "-",
          source: "executed",
        });
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : isId
            ? "Terjadi kesalahan saat menganalisis dokumen dengan AI."
            : "An error occurred while analyzing the document with AI.";
      alert(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopyPrompt = async () => {
    if (!generatedPrompt) return;
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      alert(
        isId
          ? "Gagal menyalin prompt ke clipboard."
          : "Failed to copy prompt to clipboard."
      );
    }
  };

  const handleOpenNotebookLM = () => {
    window.open(
      "https://notebooklm.google.com/",
      "_blank",
      "noopener,noreferrer"
    );
  };

  const displayApiKey =
    aiMeta?.api_key_preview || (isId ? "Belum Terpasang" : "Not Configured");

  return (
    <div className="relative flex-1 min-h-screen w-full overflow-x-hidden bg-[#09090b] text-slate-100 font-sans pb-10 sm:pb-12">
      {/* Mesh Glow Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[20rem] sm:w-[30rem] h-[20rem] sm:h-[30rem] rounded-full bg-indigo-600/15 blur-[120px]" />
        <div className="absolute top-1/2 -right-32 w-[18rem] sm:w-[28rem] h-[18rem] sm:h-[28rem] rounded-full bg-purple-600/10 blur-[120px]" />
      </div>

      <div className="relative">
        <Header titleKey="presentation" />

        <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 max-w-[1440px] mx-auto">
          {/* BARIS STATUS KONFIGURASI AI */}
          {aiMeta && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 px-4 sm:px-6 py-3 bg-[#12121a]/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl text-xs">
              <span className="text-slate-400">
                {aiMeta.source === "executed"
                  ? isId
                    ? "✓ Dieksekusi menggunakan konfigurasi aktif:"
                    : "✓ Executed using active configuration:"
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
            {/* KOLOM KIRI: FORM KONFIGURASI & PILIHAN MODE MATERI */}
            <div className="lg:col-span-5 bg-[#12121a]/90 backdrop-blur-xl p-4 sm:p-6 rounded-2xl border border-white/10 shadow-2xl space-y-5 h-fit min-w-0">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl shrink-0">
                  <Presentation className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-white text-sm">
                    {t("pptConfigTitle")}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {t("pptConfigSubtitle")}
                  </p>
                </div>
              </div>

              <form onSubmit={handleGenerate} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {t("courseName")}
                  </label>
                  <input
                    type="text"
                    value={form.courseName}
                    onChange={(e) =>
                      setForm({ ...form, courseName: e.target.value })
                    }
                    placeholder={
                      isId
                        ? "Contoh: Sistem Informasi Kota Cerdas"
                        : "Example: Smart City Information Systems"
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-slate-500 focus:border-indigo-500 outline-none transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {t("topicTitle")}
                  </label>
                  <input
                    type="text"
                    value={form.topic}
                    onChange={(e) =>
                      setForm({ ...form, topic: e.target.value })
                    }
                    placeholder={
                      isId
                        ? "Contoh: Pengenalan Arsitektur REST API & JSON"
                        : "Example: Introduction to REST API & JSON Architecture"
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-slate-500 focus:border-indigo-500 outline-none transition-all"
                    required
                  />
                </div>

                {/* TAB SWITCHER: INPUT MANUAL VS UPLOAD DOKUMEN */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">
                    {t("materialSource")}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1 bg-black/40 border border-white/10 rounded-xl mb-3">
                    <button
                      type="button"
                      onClick={() => setInputMode("manual")}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                        inputMode === "manual"
                          ? "bg-indigo-600 text-white shadow-md"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <Edit3 className="w-3.5 h-3.5 shrink-0" />
                      <span>{t("manualInput")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setInputMode("upload")}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                        inputMode === "upload"
                          ? "bg-indigo-600 text-white shadow-md"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5 shrink-0" />
                      <span>{t("uploadDoc")}</span>
                    </button>
                  </div>

                  {/* KONTEN BERDASARKAN MODE INPUT */}
                  {inputMode === "manual" ? (
                    <textarea
                      rows={5}
                      value={form.materials}
                      onChange={(e) =>
                        setForm({ ...form, materials: e.target.value })
                      }
                      placeholder={
                        isId
                          ? "- Konsep dasar arsitektur Client-Server dan protokol HTTP\n- Prinsip RESTful API (Stateless, Resource-based URL, HTTP Methods)\n- Struktur format pertukaran data JSON dan perbandingannya dengan XML\n- Studi kasus implementasi API pada layanan publik Smart City"
                          : "- Client-Server architecture basics and HTTP protocol\n- RESTful API principles (Stateless, Resource-based URLs, HTTP Methods)\n- JSON data format structure vs XML\n- Smart City public service API case studies"
                      }
                      className="w-full px-3.5 py-2.5 text-xs leading-relaxed bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-slate-500 focus:border-indigo-500 outline-none transition-all resize-y"
                      required
                    />
                  ) : (
                    <div className="space-y-2.5">
                      {!uploadedFile ? (
                        <label className="flex flex-col items-center justify-center p-5 sm:p-6 border-2 border-dashed border-white/15 hover:border-indigo-500/60 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] cursor-pointer transition-all text-center">
                          <Upload className="w-7 h-7 text-indigo-400 mb-2" />
                          <span className="text-xs font-semibold text-slate-200">
                            {isId
                              ? "Klik untuk unggah Dokumen RPS / Modul Ajar"
                              : "Click to upload Syllabus / Teaching Module"}
                          </span>
                          <span className="text-[11px] text-slate-400 mt-1">
                            {isId
                              ? "Mendukung format .PDF, .DOCX, atau .TXT"
                              : "Supports .PDF, .DOCX, or .TXT"}
                          </span>
                          <input
                            type="file"
                            accept=".pdf,.docx,.txt,.md"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                setUploadedFile(e.target.files[0]);
                              }
                            }}
                          />
                        </label>
                      ) : (
                        <div className="p-3.5 bg-indigo-500/10 border border-indigo-500/30 rounded-xl flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="w-5 h-5 text-indigo-400 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-white truncate">
                                {uploadedFile.name}
                              </p>
                              <p className="text-[10px] text-slate-400">
                                {(uploadedFile.size / 1024).toFixed(1)} KB —{" "}
                                {isId
                                  ? "Siap dianalisis AI"
                                  : "Ready for AI analysis"}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setUploadedFile(null)}
                            className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors shrink-0"
                            title={isId ? "Hapus file" : "Remove file"}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                      <p className="text-[11px] text-slate-400">
                        {isId
                          ? "AI akan otomatis membaca isi dokumen/tabel RPS Anda, mengekstrak bahan kajian yang relevan dengan topik, dan menyusun prompt PPT."
                          : "AI will read your syllabus/document, extract relevant topics, and build a slide prompt automatically."}
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      {t("slideCount")}
                    </label>
                    <input
                      type="number"
                      min={3}
                      max={40}
                      placeholder="10"
                      value={form.slideCount}
                      onChange={(e) =>
                        setForm({ ...form, slideCount: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-slate-500 focus:border-indigo-500 outline-none transition-all [color-scheme:dark]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      {t("audience")}
                    </label>
                    <input
                      type="text"
                      value={form.audience}
                      onChange={(e) =>
                        setForm({ ...form, audience: e.target.value })
                      }
                      placeholder={
                        isId
                          ? "Contoh: Mahasiswa D4 / S1 Semester 5"
                          : "Example: Semester 5 Undergraduates"
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-slate-500 focus:border-indigo-500 outline-none transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {t("deliveryStyle")}
                  </label>
                  <input
                    type="text"
                    value={form.style}
                    onChange={(e) =>
                      setForm({ ...form, style: e.target.value })
                    }
                    placeholder={
                      isId
                        ? "Contoh: Akademik, terstruktur, visual & mudah dipahami"
                        : "Example: Academic, structured, visual & clear"
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-slate-500 focus:border-indigo-500 outline-none transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:opacity-95 text-white rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-500/25 disabled:opacity-50 active:scale-[0.98] text-center"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      <span>
                        {isId
                          ? "AI Sedang Menganalisis Dokumen..."
                          : "AI is Analyzing Document..."}
                      </span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4 shrink-0" />
                      <span>
                        {inputMode === "upload"
                          ? isId
                            ? "Analisis Dokumen & Buat Prompt"
                            : "Analyze Document & Build Prompt"
                          : t("generatePrompt")}
                      </span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* KOLOM KANAN: HASIL ANALISIS AI, PROMPT SIAP SALIN, & TOMBOL NOTEBOOKLM */}
            <div className="lg:col-span-7 bg-[#12121a]/90 backdrop-blur-xl p-4 sm:p-6 md:p-8 rounded-2xl border border-white/10 shadow-2xl flex flex-col min-h-[460px] sm:min-h-[600px] min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4 mb-5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <BookOpen className="w-5 h-5 text-indigo-400 shrink-0" />
                  <div className="min-w-0">
                    <h3 className="font-bold text-white text-sm">
                      {t("promptResultTitle")}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {isId
                        ? "Salin prompt di bawah lalu tempelkan ke NotebookLM resmi"
                        : "Copy the prompt below and paste it into official NotebookLM"}
                    </p>
                  </div>
                </div>

                {/* Tombol Aksi: Salin Prompt & Pindah ke NotebookLM */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2.5 shrink-0">
                  {generatedPrompt && (
                    <button
                      type="button"
                      onClick={handleCopyPrompt}
                      className={`justify-center px-3.5 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all border ${
                        copied
                          ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                          : "bg-white/[0.06] hover:bg-white/[0.12] border-white/10 text-slate-200"
                      }`}
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>
                            {isId ? "Prompt Tersalin!" : "Prompt Copied!"}
                          </span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 shrink-0" />
                          <span>{isId ? "Salin Prompt" : "Copy Prompt"}</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleOpenNotebookLM}
                    className="justify-center px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-xl shadow-lg shadow-emerald-600/20 flex items-center gap-1.5 transition-all active:scale-95"
                  >
                    <span>{t("openNotebookLM")}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              </div>

              <div className="flex-1 flex flex-col space-y-4 min-w-0">
                {/* Jika hasil berasal dari Analisis Dokumen AI, tampilkan ringkasan bahan kajian yang diekstrak */}
                {aiExtractedSummary && (
                  <div className="p-3.5 sm:p-4 bg-purple-500/10 border border-purple-500/25 rounded-xl space-y-1.5">
                    <p className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {isId
                          ? "Hasil Ekstraksi Bahan Kajian dari Dokumen:"
                          : "Extracted Course Materials from Document:"}
                      </span>
                    </p>
                    <pre className="text-xs text-slate-200 whitespace-pre-wrap break-words font-sans leading-relaxed">
                      {aiExtractedSummary}
                    </pre>
                  </div>
                )}

                {generatedPrompt ? (
                  <div className="flex-1 flex flex-col space-y-3">
                    <textarea
                      value={generatedPrompt}
                      onChange={(e) => setGeneratedPrompt(e.target.value)}
                      className="w-full flex-1 min-h-[280px] sm:min-h-[380px] p-3.5 sm:p-4 text-xs font-mono leading-relaxed bg-[#09090b]/90 border border-white/10 rounded-xl text-slate-200 focus:border-indigo-500 outline-none resize-y custom-scrollbar"
                    />
                    <div className="p-3.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-xs text-indigo-300 flex items-start gap-2.5">
                      <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                      <p className="leading-relaxed">
                        {isId ? (
                          <>
                            <strong>Langkah Selanjutnya:</strong> Klik{" "}
                            <strong>Salin Prompt</strong>, lalu tekan{" "}
                            <strong>Buka NotebookLM Resmi</strong>. Buat notebook
                            baru, unggah file <em>RPS / Modul Ajar</em> Anda
                            sebagai sumber di NotebookLM, lalu tempelkan prompt
                            di atas ke kolom chat.
                          </>
                        ) : (
                          <>
                            <strong>Next Step:</strong> Click{" "}
                            <strong>Copy Prompt</strong>, then open{" "}
                            <strong>Open Official NotebookLM</strong>. Create a
                            new notebook, upload your{" "}
                            <em>syllabus / teaching module</em> as a source, and
                            paste the prompt into the chat box.
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-400 space-y-3 py-12 sm:py-20 border-2 border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
                    <div className="p-3.5 sm:p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-indigo-400">
                      <Layers className="w-7 h-7 sm:w-8 sm:h-8" />
                    </div>
                    <div className="text-center max-w-sm px-4">
                      <p className="text-sm font-semibold text-slate-200">
                        {t("emptyPromptTitle")}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {isId ? (
                          <>
                            Pilih mode <strong>Input Manual</strong> atau{" "}
                            <strong>Upload Dokumen (AI)</strong> di sebelah kiri
                            untuk mulai menyusun prompt.
                          </>
                        ) : (
                          <>
                            Select <strong>Manual Input</strong> or{" "}
                            <strong>Upload Document (AI)</strong> on the left to
                            start building a prompt.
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
      </div>
    </div>
  );
}