import { BookOpen, CheckSquare, Clock, FolderOpen, Layers, X } from 'lucide-react';
import { TaskFilterStatus } from '../types/study';

export interface SubjectSummary {
  name: string;
  count: number;
}

interface SidebarProps {
  statusFilter: TaskFilterStatus;
  onSelectStatus: (status: TaskFilterStatus) => void;
  selectedSubject: string;
  onSelectSubject: (subject: string) => void;
  subjects: SubjectSummary[];
  totalCount: number;
  pendingCount: number;
  completedCount: number;
  completionPercentage: number;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  statusFilter,
  onSelectStatus,
  selectedSubject,
  onSelectSubject,
  subjects,
  totalCount,
  pendingCount,
  completedCount,
  completionPercentage,
  isOpenMobile,
  onCloseMobile,
}: SidebarProps) {
  const handleNavClick = (action: () => void) => {
    action();
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-[260px]">
      <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-[var(--font-display)]">
            Study Planner
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Task views and subjects" className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <div>
          <p className="px-3 mb-2 text-xs font-semibold text-slate-500">
            Views
          </p>
          <ul className="space-y-1">
            <li>
              <button
                type="button"
                onClick={() => handleNavClick(() => onSelectStatus('all'))}
                className={`w-full min-h-[40px] px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-between gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  statusFilter === 'all'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
                  <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
                  All Tasks
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {totalCount}
                </span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleNavClick(() => onSelectStatus('pending'))}
                className={`w-full min-h-[40px] px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-between gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  statusFilter === 'pending'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
                  <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Pending
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {pendingCount}
                </span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleNavClick(() => onSelectStatus('completed'))}
                className={`w-full min-h-[40px] px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-between gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  statusFilter === 'completed'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
                  <CheckSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Completed
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {completedCount}
                </span>
              </button>
            </li>
          </ul>
        </div>

        <div>
          <p className="px-3 mb-2 text-xs font-semibold text-slate-500">
            Subjects
          </p>
          <ul className="space-y-1">
            <li>
              <button
                type="button"
                onClick={() => handleNavClick(() => onSelectSubject('all'))}
                className={`w-full min-h-[40px] px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-between gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  selectedSubject === 'all'
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <FolderOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">All Subjects</span>
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                  {totalCount}
                </span>
              </button>
            </li>
            {subjects.map((subject) => (
              <li key={subject.name}>
                <button
                  type="button"
                  onClick={() => handleNavClick(() => onSelectSubject(subject.name))}
                  className={`w-full min-h-[40px] px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-between gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    selectedSubject === subject.name
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="truncate text-left">{subject.name}</span>
                  <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                    {subject.count}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className="p-4 border-t border-slate-200 space-y-2 shrink-0">
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>Study Goal Progress</span>
          <span className="font-mono tabular-nums font-medium text-slate-900">
            {completionPercentage}%
          </span>
        </div>
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-200 ease-out"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
        <p className="text-xs text-slate-500 font-mono tabular-nums">
          {completedCount} of {totalCount} tasks completed
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{navContent}</aside>

      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full">{navContent}</aside>
        </div>
      )}
    </>
  );
}
