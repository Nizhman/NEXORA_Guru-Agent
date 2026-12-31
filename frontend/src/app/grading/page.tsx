"use client";

import { useState, useEffect } from "react";
import Header from "../../components/Header";
import { useLanguage } from "../../components/LanguageProvider";
import {
  Sparkles,
  FileCheck,
  ScanText,
  Upload,
  FileSpreadsheet,
  Loader2,
  CheckCircle2,
  ExternalLink,
  X,
  Cpu,
} from "lucide-react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export default function GradingAssistantPage() {
  const { lang } = useLanguage();
  const isId = lang === "id";

  const [mode, setMode] = useState<"evaluate" | "extract">("evaluate");
  const [rubric, setRubric] = useState("");
  const [sheetUrl, setSheetUrl] = useState("");
  const [createNewSheet, setCreateNewSheet] = useState(true);
  const [files, setFiles] = useState<File[]>([]);

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [spreadsheetInfo, setSpreadsheetInfo] = useState<any>(null);

  const [aiMeta, setAiMeta] = useState<{
    model_used: string;
    api_key_preview: string;
    source: "settings" | "executed";
  } | null>(null);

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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      setFiles((prev) => [...prev, ...selectedFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (files.length === 0) {
      alert(
        isId
          ? "Harap unggah minimal 1 lembar jawaban siswa."
          : "Please upload at least 1 student answer sheet."
      );
      return;
    }

    setLoading(true);
    setResults([]);
    setSpreadsheetInfo(null);

    try {
      const formData = new FormData();
      formData.append("mode", mode);
      formData.append("rubric", rubric);
      formData.append("create_new_sheet", String(createNewSheet));
      formData.append("sheet_url", sheetUrl);
      formData.append("language", lang);

      files.forEach((file) => {
        formData.append("files", file);
      });

      const res = await fetch(`${API_BASE_URL}/ai/grading/process-batch`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.status === "success") {
        setResults(data.results || []);
        setSpreadsheetInfo(data.spreadsheet || null);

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
            (isId ? "Gagal memproses penilaian." : "Failed to process grading.")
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

  const displayApiKey =
    aiMeta?.api_key_preview || (isId ? "Belum Terpasang" : "Not Configured");

  return (
    <div className="relative flex-1 min-h-screen w-full overflow-x-hidden bg-[#09090b] text-slate-100 font-sans pb-10 sm:pb-12">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[20rem] sm:w-[30rem] h-[20rem] sm:h-[30rem] rounded-full bg-indigo-600/15 blur-[120px]" />
        <div className="absolute top-1/2 -right-32 w-[18rem] sm:w-[28rem] h-[18rem] sm:h-[28rem] rounded-full bg-purple-600/10 blur-[120px]" />
      </div>

      <div className="relative">
        <Header titleKey="grading" />

        <div className="p-4 sm:p-6 lg:p-8 space-y-5 sm:space-y-6 max-w-[1400px] mx-auto">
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
                <span className="break-all">
                  {isId ? "Model" : "Model"}: {aiMeta.model_used}
                </span>
                <span className="text-slate-600 hidden sm:inline">|</span>
                <span className="break-all">API Key: {displayApiKey}</span>
              </div>
            </div>
          )}

          {/* Opsi Mode */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            <div
              onClick={() => setMode("evaluate")}
              className={`cursor-pointer relative p-4 sm:p-5 rounded-2xl border transition-all ${
                mode === "evaluate"
                  ? "bg-indigo-600/10 border-indigo-500/80 ring-2 ring-indigo-500/30 shadow-lg"
                  : "bg-[#12121a]/80 border-white/10 hover:border-white/20"
              }`}
            >
              <div className="flex items-start gap-3 sm:gap-4">
                <div
                  className={`p-2.5 sm:p-3 rounded-xl shrink-0 ${
                    mode === "evaluate"
                      ? "bg-indigo-500/20 text-indigo-400"
                      : "bg-white/5 text-slate-400"
                  }`}
                >
                  <FileCheck className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-slate-100">
                    {isId
                      ? "Opsi 1: AI Koreksi & Analisis Otomatis"
                      : "Option 1: AI Auto-Grading & Analysis"}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {isId
                      ? "AI membaca lembar jawaban siswa, mengevaluasi berdasarkan rubrik, memberikan nilai, dan membuat analisis ringkas."
                      : "AI reads student answer sheets, evaluates based on your rubric, assigns scores, and provides concise feedback."}
                  </p>
                </div>
              </div>
            </div>

            <div
              onClick={() => setMode("extract")}
              className={`cursor-pointer relative p-4 sm:p-5 rounded-2xl border transition-all ${
                mode === "extract"
                  ? "bg-purple-600/10 border-purple-500/80 ring-2 ring-purple-500/30 shadow-lg"
                  : "bg-[#12121a]/80 border-white/10 hover:border-white/20"
              }`}
            >
              <div className="flex items-start gap-3 sm:gap-4">
                <div
                  className={`p-2.5 sm:p-3 rounded-xl shrink-0 ${
                    mode === "extract"
                      ? "bg-purple-500/20 text-purple-400"
                      : "bg-white/5 text-slate-400"
                  }`}
                >
                  <ScanText className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-slate-100">
                    {isId
                      ? "Opsi 2: Ekstrak Nilai Fisik (OCR Only)"
                      : "Option 2: Extract Physical Scores (OCR Only)"}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {isId
                      ? "Kertas ujian sudah dinilai manual. AI membaca Nama & Nilai dari berkas untuk direkap ke Google Sheets."
                      : "Exam papers are already graded manually. AI reads student names & scores to sync into Google Sheets."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Input */}
          <div className="relative rounded-2xl p-[1px] bg-gradient-to-b from-white/15 via-white/5 to-transparent shadow-2xl">
            <div className="bg-[#12121a]/80 backdrop-blur-xl p-4 sm:p-6 rounded-[calc(1rem-1px)] space-y-5 sm:space-y-6">
              <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
                {mode === "evaluate" && (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-300">
                      {isId
                        ? "Kunci Jawaban & Rubrik Penilaian"
                        : "Answer Key & Grading Rubric"}
                    </label>
                    <textarea
                      value={rubric}
                      onChange={(e) => setRubric(e.target.value)}
                      rows={3}
                      className="w-full p-3 text-xs bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-slate-500 focus:border-indigo-500 outline-none leading-relaxed"
                      placeholder={
                        isId
                          ? "Contoh: Soal 1: Fungsi print() (poin 20)..."
                          : "Example: Question 1: print() function (20 pts)..."
                      }
                      required
                    />
                  </div>
                )}

                <div className="p-3.5 sm:p-4 bg-white/[0.02] border border-white/10 rounded-xl space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                      <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>
                        {isId
                          ? "Destinasi Google Sheets"
                          : "Google Sheets Destination"}
                      </span>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={createNewSheet}
                        onChange={(e) => setCreateNewSheet(e.target.checked)}
                        className="rounded border-white/20 bg-white/5 text-emerald-500 shrink-0"
                      />
                      <span>
                        {isId
                          ? "Buat Sheet Baru Otomatis"
                          : "Auto-Create New Sheet"}
                      </span>
                    </label>
                  </div>

                  {!createNewSheet && (
                    <input
                      type="text"
                      value={sheetUrl}
                      onChange={(e) => setSheetUrl(e.target.value)}
                      placeholder={
                        isId
                          ? "Masukkan URL / ID Google Sheet yang sudah ada"
                          : "Enter an existing Google Sheet URL or ID"
                      }
                      className="w-full px-3 py-2 text-xs bg-white/[0.04] border border-white/10 rounded-lg text-white outline-none"
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-300">
                    {isId
                      ? "Upload Foto / PDF Lembar Jawaban Siswa"
                      : "Upload Student Answer Sheet Photos / PDFs"}
                  </label>
                  <div className="relative border-2 border-dashed border-white/15 rounded-2xl p-5 sm:p-6 text-center hover:border-indigo-500/50 transition-colors bg-white/[0.01]">
                    <input
                      type="file"
                      multiple
                      accept="image/*,application/pdf"
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <div className="space-y-2 pointer-events-none">
                      <Upload className="w-7 h-7 sm:w-8 sm:h-8 text-slate-400 mx-auto" />
                      <p className="text-xs font-semibold text-slate-300">
                        {isId
                          ? "Klik atau seret banyak berkas ke sini"
                          : "Click or drag multiple files here"}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {isId
                          ? "Mendukung format gambar (JPG/PNG) atau PDF multi-halaman"
                          : "Supports image formats (JPG/PNG) or multi-page PDFs"}
                      </p>
                    </div>
                  </div>
                </div>

                {files.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {files.map((file, idx) => (
                      <div
                        key={idx}
                        className="max-w-full px-3 py-1.5 text-xs bg-white/[0.05] border border-white/10 rounded-lg flex items-center justify-between gap-2 text-slate-300"
                      >
                        <span className="truncate max-w-[200px] sm:max-w-[240px]">
                          {file.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFile(idx)}
                          className="text-slate-500 hover:text-rose-400 shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || files.length === 0}
                  className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:opacity-95 transition-all shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 text-center"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      <span>
                        {isId
                          ? "Menganalisis Berkas & Sinkronisasi Sheets..."
                          : "Analyzing Files & Syncing Sheets..."}
                      </span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>
                        {isId
                          ? `Mulai Proses Batch (${files.length} Berkas)`
                          : `Start Batch Process (${files.length} Files)`}
                      </span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Hasil Tabel */}
          {results.length > 0 && (
            <div className="p-4 sm:p-6 bg-[#12121a]/90 border border-white/10 rounded-2xl space-y-4 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    {isId
                      ? "Hasil Analisis & Rekap Nilai"
                      : "Analysis Results & Score Recap"}
                  </span>
                </h3>

                {spreadsheetInfo?.spreadsheet_url && (
                  <a
                    href={spreadsheetInfo.spreadsheet_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto justify-center px-3 py-2 sm:py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isId
                        ? "Buka Google Sheets Rekap"
                        : "Open Recap Google Sheet"}
                    </span>
                  </a>
                )}
              </div>

              <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
                <table className="w-full min-w-[520px] text-xs text-left text-slate-300">
                  <thead className="bg-white/5 text-slate-200 font-semibold border-b border-white/10">
                    <tr>
                      <th className="p-2.5 sm:p-3 whitespace-nowrap">No</th>
                      <th className="p-2.5 sm:p-3 whitespace-nowrap">
                        {isId ? "Nama Siswa" : "Student Name"}
                      </th>
                      <th className="p-2.5 sm:p-3 whitespace-nowrap">
                        {isId ? "Nilai" : "Score"}
                      </th>
                      {mode === "evaluate" && (
                        <th className="p-2.5 sm:p-3 min-w-[220px]">
                          {isId
                            ? "Analisis / Feedback AI"
                            : "AI Analysis / Feedback"}
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {results.map((item, index) => (
                      <tr key={index} className="hover:bg-white/[0.02] align-top">
                        <td className="p-2.5 sm:p-3 whitespace-nowrap">
                          {index + 1}
                        </td>
                        <td className="p-2.5 sm:p-3 font-semibold text-white whitespace-nowrap">
                          {item.student_name}
                        </td>
                        <td className="p-2.5 sm:p-3 font-bold text-emerald-400 whitespace-nowrap">
                          {item.score}
                        </td>
                        {mode === "evaluate" && (
                          <td className="p-2.5 sm:p-3 text-slate-400 leading-relaxed">
                            {item.feedback}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}