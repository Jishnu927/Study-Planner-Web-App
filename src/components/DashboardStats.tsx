import { CheckCircle2, Clock3, Layers, TrendingUp } from 'lucide-react';

interface DashboardStatsProps {
  totalCount: number;
  completedCount: number;
  pendingCount: number;
  completionPercentage: number;
}

export function DashboardStats({
  totalCount,
  completedCount,
  pendingCount,
  completionPercentage,
}: DashboardStatsProps) {
  return (
    <section aria-label="Study progress summary" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-600">Total Tasks</span>
          <Layers className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-3xl font-semibold tracking-tight text-slate-900 font-mono tabular-nums">
            {totalCount}
          </span>
          <span className="text-xs text-slate-500 whitespace-nowrap">
            {totalCount === 1 ? 'task logged' : 'tasks logged'}
          </span>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-600">Completed</span>
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-3xl font-semibold tracking-tight text-slate-900 font-mono tabular-nums">
            {completedCount}
          </span>
          <span className="text-xs text-emerald-700 font-medium whitespace-nowrap">
            Done
          </span>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-600">Pending</span>
          <Clock3 className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-3xl font-semibold tracking-tight text-slate-900 font-mono tabular-nums">
            {pendingCount}
          </span>
          <span className="text-xs text-amber-700 font-medium whitespace-nowrap">
            Remaining
          </span>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-600">Overall Progress</span>
          <TrendingUp className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
        </div>
        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-3xl font-semibold tracking-tight text-slate-900 font-mono tabular-nums">
              {completionPercentage}%
            </span>
            <span className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
              {completedCount}/{totalCount}
            </span>
          </div>
          <div
            className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={completionPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall task completion percentage"
          >
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-200 ease-out"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
