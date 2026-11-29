"use client";

import { ClipboardList, Clock, CheckCircle2 } from "lucide-react";

export interface TaskStatsProps {
  totalActiveTasks?: number;
  needsGradingCount?: number;
  gradedCount?: number;
  isLoading?: boolean;
}

export default function TaskStats({
  totalActiveTasks = 0,
  needsGradingCount = 0,
  gradedCount = 0,
  isLoading = false,
}: TaskStatsProps) {
  const displayValue = (val: number) => (isLoading ? "..." : val);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="p-5 bg-[#0f111a] border border-slate-800/80 rounded-2xl flex items-center justify-between shadow-lg">
        <div>
          <p className="text-xs text-slate-400">Total Tugas Aktif</p>
          <p className="text-2xl font-bold text-white mt-1">
            {displayValue(totalActiveTasks)}
          </p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
          <ClipboardList className="w-5 h-5" />
        </div>
      </div>

      <div className="p-5 bg-[#0f111a] border border-slate-800/80 rounded-2xl flex items-center justify-between shadow-lg">
        <div>
          <p className="text-xs text-slate-400">Perlu Dikoreksi</p>
          <p className="text-2xl font-bold text-amber-400 mt-1">
            {displayValue(needsGradingCount)}
          </p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
          <Clock className="w-5 h-5" />
        </div>
      </div>

      <div className="p-5 bg-[#0f111a] border border-slate-800/80 rounded-2xl flex items-center justify-between shadow-lg">
        <div>
          <p className="text-xs text-slate-400">Selesai Dinilai</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">
            {displayValue(gradedCount)}
          </p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
          <CheckCircle2 className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}