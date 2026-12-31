"use client";

import { useState, useEffect } from "react";
import Header from "../../components/Header";
import { useLanguage } from "../../components/LanguageProvider";
import {
  Save,
  Loader2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  FolderKanban,
  Link2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

interface GoogleConfig {
  GEMINI_API_KEY: string;
  GEMINI_MODEL: string;
  GOOGLE_APPS_SCRIPT_URL: string;
  GOOGLE_SERVICE_ACCOUNT_FILE: string;
  GOOGLE_DRIVE_FOLDER_ID: string;
  GOOGLE_SHEET_TEMPLATE_ID: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  GOOGLE_REDIRECT_URI: string;
}

type ConfiguredStatus = Partial<Record<keyof GoogleConfig, boolean>>;

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const EMPTY_CONFIG: GoogleConfig = {
  GEMINI_API_KEY: "",
  GEMINI_MODEL: "gemini-3.5-flash",
  GOOGLE_APPS_SCRIPT_URL: "",
  GOOGLE_SERVICE_ACCOUNT_FILE: "",
  GOOGLE_DRIVE_FOLDER_ID: "",
  GOOGLE_SHEET_TEMPLATE_ID: "",
  GOOGLE_CLIENT_ID: "",
  GOOGLE_CLIENT_SECRET: "",
  GOOGLE_REDIRECT_URI: "",
};

const AVAILABLE_MODELS = [
  {
    value: "gemini-3.5-flash",
    labelId: "Gemini 3.5 Flash (Cepat & Handal - Rekomendasi)",
    labelEn: "Gemini 3.5 Flash (Fast & Reliable - Recommended)",
  },
  {
    value: "gemini-3.6-flash",
    labelId: "Gemini 3.6 Flash (Performa Tinggi & Terbaru)",
    labelEn: "Gemini 3.6 Flash (High Performance & Latest)",
  },
  {
    value: "gemini-2.5-pro",
    labelId: "Gemini 2.5 Pro (Analisis Mendalam & Kompleks)",
    labelEn: "Gemini 2.5 Pro (Deep & Complex Analysis)",
  },
  {
    value: "gemini-flash-latest",
    labelId: "Gemini Flash Latest",
    labelEn: "Gemini Flash Latest",
  },
];

export default function SettingsPage() {
  const { lang, t } = useLanguage();
  const isId = lang === "id";

  const [config, setConfig] = useState<GoogleConfig>(EMPTY_CONFIG);
  const [configuredStatus, setConfiguredStatus] = useState<ConfiguredStatus>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [customModelMode, setCustomModelMode] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/settings/google`);
        if (res.ok) {
          const data = await res.json();

          const status: ConfiguredStatus = {};
          (Object.keys(EMPTY_CONFIG) as (keyof GoogleConfig)[]).forEach((key) => {
            status[key] = Boolean(data[key] && String(data[key]).trim() !== "");
          });
          setConfiguredStatus(status);

          setConfig({
            ...EMPTY_CONFIG,
            GEMINI_MODEL: data.GEMINI_MODEL || "gemini-3.5-flash",
          });

          if (
            data.GEMINI_MODEL &&
            !AVAILABLE_MODELS.some((m) => m.value === data.GEMINI_MODEL)
          ) {
            setCustomModelMode(true);
          }
        }
      } catch {
        setErrorMessage(
          isId
            ? "Gagal memuat status konfigurasi dari server backend."
            : "Failed to load configuration status from the backend server."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, [isId]);

  const handleChange = (key: keyof GoogleConfig, value: string) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
    if (saveSuccess) setSaveSuccess(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(null);
    setErrorMessage(null);

    try {
      const payload: Partial<GoogleConfig> = {};
      (Object.keys(config) as (keyof GoogleConfig)[]).forEach((key) => {
        const val = config[key].trim();
        if (val !== "") {
          payload[key] = val;
        }
      });

      const res = await fetch(`${API_BASE_URL}/api/settings/google`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.detail ||
            (isId ? "Gagal menyimpan pengaturan." : "Failed to save settings.")
        );
      }

      setConfiguredStatus((prev) => {
        const updated = { ...prev };
        (Object.keys(payload) as (keyof GoogleConfig)[]).forEach((key) => {
          updated[key] = true;
        });
        return updated;
      });

      setConfig((prev) => ({
        ...EMPTY_CONFIG,
        GEMINI_MODEL: prev.GEMINI_MODEL,
      }));

      setSaveSuccess(
        data.message ||
          (isId
            ? "Pengaturan berhasil disimpan!"
            : "Settings saved successfully!")
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : isId
            ? "Terjadi kesalahan saat menyimpan pengaturan."
            : "An error occurred while saving settings.";
      setErrorMessage(message);
    } finally {
      setIsSaving(false);
    }
  };

  const renderStatusBadge = (key: keyof GoogleConfig) => {
    if (configuredStatus[key]) {
      return (
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
          {isId ? "Sudah Terpasang" : "Configured"}
        </span>
      );
    }
    return (
      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400 shrink-0">
        {isId ? "Belum Diisi" : "Not Set"}
      </span>
    );
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#0b0d17] text-slate-100 pb-10 sm:pb-12">
      <Header
        titleKey="settings"
        title={
          isId
            ? "Pengaturan Integrasi API & Google"
            : "API & Google Integration Settings"
        }
      />

      <main className="px-4 sm:px-6 mt-4 sm:mt-6 max-w-4xl mx-auto space-y-5 sm:space-y-6">
        {/* Banner Informasi Keamanan */}
        <div className="p-3.5 sm:p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-start gap-3 text-xs text-indigo-300">
          <ShieldCheck className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="font-semibold text-white mb-0.5">
              {isId
                ? "Konfigurasi Environment Aplikasi"
                : "Application Environment Configuration"}
            </p>
            <p className="text-slate-400 leading-relaxed">
              {isId
                ? "Demi keamanan, nilai kredensial dan ID yang tersimpan tidak ditampilkan kembali di form ini. Isi hanya kolom yang ingin Anda tambahkan atau perbarui, lalu simpan perubahan."
                : "For security, stored credentials and IDs are not shown again in this form. Fill only the fields you want to add or update, then save."}
            </p>
          </div>
        </div>

        {saveSuccess && (
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-2.5 text-xs text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="break-words">{saveSuccess}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 break-words">
            {errorMessage}
          </div>
        )}

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-violet-500 mb-3" />
            <p className="text-sm">
              {isId
                ? "Memuat status konfigurasi sistem..."
                : "Loading system configuration status..."}
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSave}
            autoComplete="off"
            className="space-y-5 sm:space-y-6"
          >
            {/* GRUP 0: GEMINI AI API KEY & MODEL */}
            <div className="bg-[#0f111a] border border-slate-800/80 rounded-2xl p-4 sm:p-6 space-y-4 shadow-xl">
              <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3.5">
                <Sparkles className="w-5 h-5 text-fuchsia-400 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white">
                    {isId ? "Konfigurasi Gemini AI" : "Gemini AI Configuration"}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {isId
                      ? "Kunci API dan pilihan model AI utama untuk fitur RPP, Quiz Generator, dan AI Grading"
                      : "API key and primary AI model selection for lesson plans, Quiz Generator, and AI Grading"}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      GEMINI_API_KEY
                    </label>
                    {renderStatusBadge("GEMINI_API_KEY")}
                  </div>
                  <div className="relative">
                    <input
                      type={showGeminiKey ? "text" : "password"}
                      value={config.GEMINI_API_KEY}
                      onChange={(e) =>
                        handleChange("GEMINI_API_KEY", e.target.value)
                      }
                      autoComplete="new-password"
                      placeholder={
                        isId
                          ? "Masukkan GEMINI_API_KEY baru..."
                          : "Enter a new GEMINI_API_KEY..."
                      }
                      className="w-full pl-3.5 pr-10 py-2.5 text-xs font-mono bg-slate-900 border border-slate-800 rounded-xl text-white focus:border-fuchsia-500 outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowGeminiKey(!showGeminiKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                      title={
                        showGeminiKey
                          ? isId
                            ? "Sembunyikan"
                            : "Hide"
                          : isId
                            ? "Tampilkan"
                            : "Show"
                      }
                    >
                      {showGeminiKey ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      {isId
                        ? "GEMINI_MODEL (Model Utama)"
                        : "GEMINI_MODEL (Primary Model)"}
                    </label>
                    <button
                      type="button"
                      onClick={() => setCustomModelMode(!customModelMode)}
                      className="text-[11px] text-fuchsia-400 hover:text-fuchsia-300 underline text-left sm:text-right w-fit"
                    >
                      {customModelMode
                        ? isId
                          ? "Pilih dari daftar standar"
                          : "Choose from standard list"
                        : isId
                          ? "Input nama model manual"
                          : "Enter custom model ID"}
                    </button>
                  </div>

                  {customModelMode ? (
                    <input
                      type="text"
                      value={config.GEMINI_MODEL}
                      onChange={(e) =>
                        handleChange("GEMINI_MODEL", e.target.value)
                      }
                      placeholder={
                        isId
                          ? "Contoh: gemini-3.5-flash"
                          : "Example: gemini-3.5-flash"
                      }
                      className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-900 border border-slate-800 rounded-xl text-white focus:border-fuchsia-500 outline-none transition-all"
                    />
                  ) : (
                    <select
                      value={config.GEMINI_MODEL}
                      onChange={(e) =>
                        handleChange("GEMINI_MODEL", e.target.value)
                      }
                      className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-900 border border-slate-800 rounded-xl text-white focus:border-fuchsia-500 outline-none transition-all"
                    >
                      {AVAILABLE_MODELS.map((model) => (
                        <option key={model.value} value={model.value}>
                          {isId ? model.labelId : model.labelEn}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </div>

            {/* GRUP 1: GOOGLE OAUTH 2.0 */}
            <div className="bg-[#0f111a] border border-slate-800/80 rounded-2xl p-4 sm:p-6 space-y-4 shadow-xl">
              <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3.5">
                <KeyRound className="w-5 h-5 text-violet-400 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white">
                    {isId
                      ? "Kredensial Google OAuth 2.0"
                      : "Google OAuth 2.0 Credentials"}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {isId
                      ? "Digunakan untuk login akun pengajar dan sinkronisasi Google Classroom"
                      : "Used for teacher sign-in and Google Classroom sync"}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      GOOGLE_CLIENT_ID
                    </label>
                    {renderStatusBadge("GOOGLE_CLIENT_ID")}
                  </div>
                  <input
                    type="text"
                    value={config.GOOGLE_CLIENT_ID}
                    onChange={(e) =>
                      handleChange("GOOGLE_CLIENT_ID", e.target.value)
                    }
                    placeholder={
                      isId
                        ? "Masukkan GOOGLE_CLIENT_ID baru..."
                        : "Enter a new GOOGLE_CLIENT_ID..."
                    }
                    className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-900 border border-slate-800 rounded-xl text-white focus:border-violet-500 outline-none transition-all"
                  />
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      GOOGLE_CLIENT_SECRET
                    </label>
                    {renderStatusBadge("GOOGLE_CLIENT_SECRET")}
                  </div>
                  <div className="relative">
                    <input
                      type={showSecret ? "text" : "password"}
                      value={config.GOOGLE_CLIENT_SECRET}
                      onChange={(e) =>
                        handleChange("GOOGLE_CLIENT_SECRET", e.target.value)
                      }
                      autoComplete="new-password"
                      placeholder={
                        isId
                          ? "Masukkan GOOGLE_CLIENT_SECRET baru..."
                          : "Enter a new GOOGLE_CLIENT_SECRET..."
                      }
                      className="w-full pl-3.5 pr-10 py-2.5 text-xs font-mono bg-slate-900 border border-slate-800 rounded-xl text-white focus:border-violet-500 outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret(!showSecret)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                      title={
                        showSecret
                          ? isId
                            ? "Sembunyikan"
                            : "Hide"
                          : isId
                            ? "Tampilkan"
                            : "Show"
                      }
                    >
                      {showSecret ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      GOOGLE_REDIRECT_URI
                    </label>
                    {renderStatusBadge("GOOGLE_REDIRECT_URI")}
                  </div>
                  <input
                    type="text"
                    value={config.GOOGLE_REDIRECT_URI}
                    onChange={(e) =>
                      handleChange("GOOGLE_REDIRECT_URI", e.target.value)
                    }
                    placeholder={
                      isId
                        ? "Masukkan GOOGLE_REDIRECT_URI baru..."
                        : "Enter a new GOOGLE_REDIRECT_URI..."
                    }
                    className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-900 border border-slate-800 rounded-xl text-white focus:border-violet-500 outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            {/* GRUP 2: GOOGLE DRIVE, SHEETS & SERVICE ACCOUNT */}
            <div className="bg-[#0f111a] border border-slate-800/80 rounded-2xl p-4 sm:p-6 space-y-4 shadow-xl">
              <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3.5">
                <FolderKanban className="w-5 h-5 text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white">
                    {isId
                      ? "Google Drive, Sheets & Service Account"
                      : "Google Drive, Sheets & Service Account"}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {isId
                      ? "ID folder penyimpanan, template rekap nilai, dan file kredensial service account"
                      : "Storage folder ID, grade recap template, and service account credential file"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      GOOGLE_DRIVE_FOLDER_ID
                    </label>
                    {renderStatusBadge("GOOGLE_DRIVE_FOLDER_ID")}
                  </div>
                  <input
                    type="text"
                    value={config.GOOGLE_DRIVE_FOLDER_ID}
                    onChange={(e) =>
                      handleChange("GOOGLE_DRIVE_FOLDER_ID", e.target.value)
                    }
                    placeholder={
                      isId
                        ? "Masukkan GOOGLE_DRIVE_FOLDER_ID baru..."
                        : "Enter a new GOOGLE_DRIVE_FOLDER_ID..."
                    }
                    className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-900 border border-slate-800 rounded-xl text-white focus:border-violet-500 outline-none transition-all"
                  />
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      GOOGLE_SHEET_TEMPLATE_ID
                    </label>
                    {renderStatusBadge("GOOGLE_SHEET_TEMPLATE_ID")}
                  </div>
                  <input
                    type="text"
                    value={config.GOOGLE_SHEET_TEMPLATE_ID}
                    onChange={(e) =>
                      handleChange("GOOGLE_SHEET_TEMPLATE_ID", e.target.value)
                    }
                    placeholder={
                      isId
                        ? "Masukkan GOOGLE_SHEET_TEMPLATE_ID baru..."
                        : "Enter a new GOOGLE_SHEET_TEMPLATE_ID..."
                    }
                    className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-900 border border-slate-800 rounded-xl text-white focus:border-violet-500 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    GOOGLE_SERVICE_ACCOUNT_FILE
                  </label>
                  {renderStatusBadge("GOOGLE_SERVICE_ACCOUNT_FILE")}
                </div>
                <input
                  type="text"
                  value={config.GOOGLE_SERVICE_ACCOUNT_FILE}
                  onChange={(e) =>
                    handleChange("GOOGLE_SERVICE_ACCOUNT_FILE", e.target.value)
                  }
                  placeholder={
                    isId
                      ? "Contoh: credentials/google_service_account.json"
                      : "Example: credentials/google_service_account.json"
                  }
                  className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-900 border border-slate-800 rounded-xl text-white focus:border-violet-500 outline-none transition-all"
                />
              </div>
            </div>

            {/* GRUP 3: GOOGLE APPS SCRIPT WEBHOOK */}
            <div className="bg-[#0f111a] border border-slate-800/80 rounded-2xl p-4 sm:p-6 space-y-4 shadow-xl">
              <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3.5">
                <Link2 className="w-5 h-5 text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white">
                    {isId
                      ? "Google Apps Script Endpoint"
                      : "Google Apps Script Endpoint"}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {isId
                      ? "URL Web App deployment untuk otomasi Google Forms & Scripts"
                      : "Web App deployment URL for Google Forms & Scripts automation"}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    GOOGLE_APPS_SCRIPT_URL
                  </label>
                  {renderStatusBadge("GOOGLE_APPS_SCRIPT_URL")}
                </div>
                <input
                  type="url"
                  value={config.GOOGLE_APPS_SCRIPT_URL}
                  onChange={(e) =>
                    handleChange("GOOGLE_APPS_SCRIPT_URL", e.target.value)
                  }
                  placeholder={
                    isId
                      ? "Masukkan URL Web App deployment baru..."
                      : "Enter a new Web App deployment URL..."
                  }
                  className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-900 border border-slate-800 rounded-xl text-white focus:border-violet-500 outline-none transition-all"
                />
              </div>
            </div>

            {/* TOMBOL SIMPAN */}
            <div className="flex justify-stretch sm:justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="w-full sm:w-auto justify-center px-6 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-lg shadow-violet-600/25 transition-all disabled:opacity-50"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>
                      {isId
                        ? "Menyimpan Konfigurasi..."
                        : "Saving Configuration..."}
                    </span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 shrink-0" />
                    <span>{t("save")}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}