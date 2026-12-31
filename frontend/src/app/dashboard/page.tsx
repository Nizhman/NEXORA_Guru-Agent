"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Header from "../../components/Header";
import { useLanguage } from "../../components/LanguageProvider";
import {
  BookOpen,
  CheckSquare,
  Presentation,
  HelpCircle,
  GraduationCap,
  Settings,
  ArrowUpRight,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Users,
  Sparkles,
  Loader2,
} from "lucide-react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

interface DashboardTask {
  id: string;
  courseId?: string;
  title: string;
  className: string;
  deadline: string;
  submittedCount: number;
  totalStudents: number;
  status: string;
}

interface CourseItem {
  id: string;
  name: string;
  section?: string;
}

export default function DashboardPage() {
  const { lang, t } = useLanguage();
  const [tasks, setTasks] = useState<DashboardTask[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isConfigReady, setIsConfigReady] = useState(false);

  const loadDashboardData = useCallback(async (token: string | null) => {
    setIsLoading(true);
    try {
      const settingsRes = await fetch(`${API_BASE_URL}/api/settings/google`).catch(
        () => null
      );
      if (settingsRes && settingsRes.ok) {
        const cfg = await settingsRes.json();
        setIsConfigReady(
          Boolean(cfg.GOOGLE_CLIENT_ID && cfg.GOOGLE_CLIENT_SECRET)
        );
      }

      if (token) {
        const [coursesRes, courseworkRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/classroom/courses`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_BASE_URL}/api/classroom/coursework`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (coursesRes.ok) {
          const cData = await coursesRes.json();
          setCourses(cData.courses || []);
        }

        if (courseworkRes.ok) {
          const tData = await courseworkRes.json();
          setTasks(tData.tasks || []);
        }
      }
    } catch (err) {
      console.error("Gagal memuat ringkasan dashboard:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const urlToken = urlParams.get("access_token");
      const activeToken =
        urlToken || window.localStorage.getItem("google_access_token");

      if (urlToken) {
        window.localStorage.setItem("google_access_token", urlToken);
        window.history.replaceState({}, document.title, window.location.pathname);
      }

      setIsConnected(Boolean(activeToken));
      loadDashboardData(activeToken);
    }
  }, [loadDashboardData]);

  const activeTasksCount = tasks.filter(
    (item) => item.status === "Aktif" || item.status === "Active"
  ).length;
  const scheduledDraftsCount = tasks.filter(
    (item) =>
      item.status === "Draft Terjadwal" || item.status === "Scheduled Draft"
  ).length;
  const totalSubmissions = tasks.reduce(
    (acc, item) => acc + (item.submittedCount || 0),
    0
  );
  const totalExpected = tasks.reduce(
    (acc, item) => acc + (item.totalStudents || 0),
    0
  );
  const submissionRate =
    totalExpected > 0
      ? Math.round((totalSubmissions / totalExpected) * 100)
      : 0;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0b0d17] text-slate-100 pb-10 sm:pb-12">
      <Header titleKey="dashboardMain" />

      <main className="px-4 sm:px-6 mt-4 sm:mt-6 max-w-7xl mx-auto space-y-5 sm:space-y-6">
        {/* BANNER SAMBUTAN & STATUS INTEGRASI */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-950/90 via-[#131526] to-purple-950/80 border border-indigo-500/20 p-4 sm:p-6 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-[11px] font-semibold text-indigo-300">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{t("workspaceBadge")}</span>
              </div>
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-white">
                {t("welcomeTitle")}
              </h2>
              <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                {t("welcomeDesc")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full md:w-auto shrink-0">
              {isConnected ? (
                <div className="px-3 sm:px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {lang === "id"
                      ? "Classroom Terhubung"
                      : "Classroom Connected"}
                  </span>
                </div>
              ) : (
                <Link
                  href="/tasks"
                  className="w-full sm:w-auto justify-center px-3.5 sm:px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-semibold flex items-center gap-2 transition-all"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{t("connectGoogleClassroom")}</span>
                </Link>
              )}

              <button
                type="button"
                onClick={() =>
                  loadDashboardData(
                    window.localStorage.getItem("google_access_token")
                  )
                }
                disabled={isLoading}
                className="w-full sm:w-auto justify-center px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-all"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isLoading ? "animate-spin" : ""
                  }`}
                />
                <span>{t("refresh")}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4 KARTU METRIK RINGKASAN */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-[#0f111a] border border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-lg">
            <div className="flex items-center justify-between mb-2.5 sm:mb-3">
              <span className="text-xs font-medium text-slate-400">
                {t("classesTeaching")}
              </span>
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
                <BookOpen className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-white">
              {courses.length}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {t("activeClassroomClasses")}
            </p>
          </div>

          <div className="bg-[#0f111a] border border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-lg">
            <div className="flex items-center justify-between mb-2.5 sm:mb-3">
              <span className="text-xs font-medium text-slate-400">
                {t("activeTasks")}
              </span>
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                <CheckSquare className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-white">
              {activeTasksCount}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {lang === "id"
                ? `${scheduledDraftsCount} draft terjadwal menunggu rilis`
                : `${scheduledDraftsCount} scheduled drafts waiting for release`}
            </p>
          </div>

          <div className="bg-[#0f111a] border border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-lg">
            <div className="flex items-center justify-between mb-2.5 sm:mb-3">
              <span className="text-xs font-medium text-slate-400">
                {t("submissionRate")}
              </span>
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-white">
              {submissionRate}%
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {lang === "id"
                ? `${totalSubmissions} dari ${totalExpected} pengumpulan tugas`
                : `${totalSubmissions} of ${totalExpected} submissions received`}
            </p>
          </div>

          <div className="bg-[#0f111a] border border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-lg">
            <div className="flex items-center justify-between mb-2.5 sm:mb-3">
              <span className="text-xs font-medium text-slate-400">
                {t("googleApiStatus")}
              </span>
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                <Settings className="w-4 h-4" />
              </div>
            </div>
            <p className="text-base sm:text-lg font-bold text-white">
              {isConfigReady
                ? t("configured")
                : lang === "id"
                  ? "Perlu Setup"
                  : "Setup Required"}
            </p>
            <Link
              href="/settings"
              className="text-[11px] text-indigo-400 hover:text-indigo-300 mt-1 inline-flex items-center gap-1"
            >
              <span>{t("manageApiKeys")}</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* AKSES CEPAT FITUR AI & AUTOMATION */}
        <div>
          <h3 className="text-sm font-bold text-white mb-3">
            {t("quickAiAccess")}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
            <Link
              href="/lesson-plan"
              className="group bg-[#0f111a] hover:bg-[#141724] border border-slate-800/80 hover:border-indigo-500/40 rounded-2xl p-4 sm:p-5 transition-all shadow-lg"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                  <Presentation className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition-colors" />
              </div>
              <h4 className="text-sm font-bold text-white">
                {t("quickPptTitle")}
              </h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                {t("quickPptDesc")}
              </p>
            </Link>

            <Link
              href="/quiz"
              className="group bg-[#0f111a] hover:bg-[#141724] border border-slate-800/80 hover:border-purple-500/40 rounded-2xl p-4 sm:p-5 transition-all shadow-lg"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 transition-colors" />
              </div>
              <h4 className="text-sm font-bold text-white">
                {t("quickQuizTitle")}
              </h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                {t("quickQuizDesc")}
              </p>
            </Link>

            <Link
              href="/grading"
              className="group bg-[#0f111a] hover:bg-[#141724] border border-slate-800/80 hover:border-emerald-500/40 rounded-2xl p-4 sm:p-5 transition-all shadow-lg"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
              </div>
              <h4 className="text-sm font-bold text-white">
                {t("quickGradingTitle")}
              </h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                {t("quickGradingDesc")}
              </p>
            </Link>
          </div>
        </div>

        {/* DAFTAR TUGAS TERBARU DARI GOOGLE CLASSROOM */}
        <div className="bg-[#0f111a] border border-slate-800/80 rounded-2xl p-4 sm:p-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4 mb-4">
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white">
                {t("classroomTaskMonitor")}
              </h3>
              <p className="text-xs text-slate-400">
                {t("classroomTaskMonitorDesc")}
              </p>
            </div>
            <Link
              href="/tasks"
              className="w-full sm:w-auto justify-center shrink-0 px-3.5 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              <span>{t("manageAllTasks")}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-slate-400 gap-2.5">
              <Loader2 className="w-5 h-5 animate-spin text-indigo-400 shrink-0" />
              <span className="text-xs">
                {lang === "id"
                  ? "Menyinkronkan data dari Google Classroom..."
                  : "Syncing data from Google Classroom..."}
              </span>
            </div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-400">
              {isConnected
                ? lang === "id"
                  ? "Belum ada tugas ditemukan di Google Classroom."
                  : "No assignments found in Google Classroom yet."
                : t("classroomEmptyState")}
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {tasks.slice(0, 5).map((task) => {
                const percent =
                  task.totalStudents > 0
                    ? Math.round(
                        (task.submittedCount / task.totalStudents) * 100
                      )
                    : 0;
                const isDraft =
                  task.status === "Draft Terjadwal" ||
                  task.status === "Scheduled Draft";
                return (
                  <div
                    key={task.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${
                            isDraft
                              ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                              : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                          }`}
                        >
                          {task.status}
                        </span>
                        <span className="text-xs font-medium text-indigo-400 break-words">
                          {task.className}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-white break-words">
                        {task.title}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-5 text-xs pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-800/50">
                      <div className="flex items-center gap-1.5 text-slate-400 min-w-0">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{task.deadline}</span>
                      </div>
                      <div className="text-right shrink-0 sm:min-w-[90px]">
                        <p className="font-bold text-white">
                          {task.submittedCount}/{task.totalStudents}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {lang === "id"
                            ? `${percent}% terkumpul`
                            : `${percent}% submitted`}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}