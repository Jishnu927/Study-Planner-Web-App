import {
  AlertTriangle,
  Calendar,
  Check,
  ClipboardList,
  Flag,
  Pencil,
  Plus,
  SearchX,
  Trash2,
} from 'lucide-react';
import { Priority, StudyTask } from '../types/study';
import { formatDueDate, PRIORITY_LABEL } from '../utils/storage';

interface TaskListProps {
  tasks: StudyTask[];
  totalTasksCount: number;
  onToggleStatus: (taskId: string) => void;
  onEditTask: (task: StudyTask) => void;
  onDeleteTask: (task: StudyTask) => void;
  onOpenAddModal: () => void;
  onClearFilters: () => void;
}

function PriorityIndicator({ priority }: { priority: Priority }) {
  const colorClass =
    priority === 'high'
      ? 'text-red-700'
      : priority === 'medium'
      ? 'text-amber-700'
      : 'text-slate-600';

  const iconClass =
    priority === 'high'
      ? 'text-red-600'
      : priority === 'medium'
      ? 'text-amber-600'
      : 'text-slate-400';

  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap ${colorClass}`}>
      <Flag className={`w-3.5 h-3.5 shrink-0 ${iconClass}`} aria-hidden="true" />
      <span>{PRIORITY_LABEL[priority]}</span>
    </span>
  );
}

export function TaskList({
  tasks,
  totalTasksCount,
  onToggleStatus,
  onEditTask,
  onDeleteTask,
  onOpenAddModal,
  onClearFilters,
}: TaskListProps) {
  if (totalTasksCount === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl px-6 py-16 text-center">
        <div className="mx-auto w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mb-4">
          <ClipboardList className="w-6 h-6" aria-hidden="true" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">No study tasks yet</h3>
        <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
          Add assignments, readings, or exam prep sessions to start organizing your coursework and tracking progress.
        </p>
        <div className="mt-6">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="min-h-[42px] px-5 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add First Task</span>
          </button>
        </div>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl px-6 py-14 text-center">
        <div className="mx-auto w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mb-4">
          <SearchX className="w-6 h-6" aria-hidden="true" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">No matching tasks</h3>
        <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
          None of your study tasks match the current search query or filters.
        </p>
        <div className="mt-6">
          <button
            type="button"
            onClick={onClearFilters}
            className="min-h-[40px] px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            Clear Filters
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Desktop Table Header */}
      <div className="hidden md:grid md:grid-cols-[44px_minmax(0,2.2fr)_minmax(110px,1fr)_minmax(140px,1fr)_100px_96px] items-center gap-4 px-5 py-3 border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
        <span className="sr-only">Complete</span>
        <span className="col-start-2">Task</span>
        <span>Subject</span>
        <span>Due Date</span>
        <span>Priority</span>
        <span className="text-right">Actions</span>
      </div>

      <ul className="divide-y divide-slate-200" aria-label="Study task list">
        {tasks.map((task) => {
          const isCompleted = task.status === 'completed';
          const dueInfo = formatDueDate(task.dueDate, task.status);

          return (
            <li
              key={task.id}
              className="group transition-colors hover:bg-slate-50/80"
            >
              {/* Desktop Row */}
              <div className="hidden md:grid md:grid-cols-[44px_minmax(0,2.2fr)_minmax(110px,1fr)_minmax(140px,1fr)_100px_96px] items-center gap-4 px-5 py-3.5">
                <div className="flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => onToggleStatus(task.id)}
                    aria-label={
                      isCompleted
                        ? `Mark "${task.title}" as pending`
                        : `Mark "${task.title}" as completed`
                    }
                    aria-pressed={isCompleted}
                    className="w-10 h-10 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                        isCompleted
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white border-slate-300 group-hover:border-blue-500'
                      }`}
                    >
                      {isCompleted && <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />}
                    </span>
                  </button>
                </div>

                <div className="min-w-0">
                  <p
                    className={`text-sm font-medium leading-snug break-words ${
                      isCompleted ? 'line-through text-slate-500' : 'text-slate-900'
                    }`}
                  >
                    {task.title}
                  </p>
                </div>

                <div className="min-w-0">
                  <span className="text-sm text-slate-600 truncate block">
                    {task.subject}
                  </span>
                </div>

                <div className="min-w-0">
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm font-mono tabular-nums whitespace-nowrap ${
                      dueInfo.isOverdue
                        ? 'text-red-700 font-medium'
                        : dueInfo.isDueToday && !isCompleted
                        ? 'text-blue-700 font-medium'
                        : 'text-slate-600'
                    }`}
                  >
                    {dueInfo.isOverdue ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" aria-hidden="true" />
                    ) : (
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    )}
                    <span>{dueInfo.label}</span>
                  </span>
                </div>

                <div>
                  <PriorityIndicator priority={task.priority} />
                </div>

                <div className="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => onEditTask(task)}
                    aria-label={`Edit "${task.title}"`}
                    title="Edit task"
                    className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task)}
                    aria-label={`Delete "${task.title}"`}
                    title="Delete task"
                    className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Mobile Stacked Row */}
              <div className="md:hidden px-4 py-3.5 flex items-start gap-2.5">
                <button
                  type="button"
                  onClick={() => onToggleStatus(task.id)}
                  aria-label={
                    isCompleted
                      ? `Mark "${task.title}" as pending`
                      : `Mark "${task.title}" as completed`
                  }
                  aria-pressed={isCompleted}
                  className="w-11 h-11 -ml-1.5 inline-flex items-center justify-center rounded-lg shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                      isCompleted
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  >
                    {isCompleted && <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />}
                  </span>
                </button>

                <div className="flex-1 min-w-0 pt-1.5 space-y-1.5">
                  <p
                    className={`text-sm font-medium leading-snug break-words ${
                      isCompleted ? 'line-through text-slate-500' : 'text-slate-900'
                    }`}
                  >
                    {task.title}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                    <span className="font-medium text-slate-700">{task.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-mono tabular-nums ${
                        dueInfo.isOverdue
                          ? 'text-red-700 font-medium'
                          : dueInfo.isDueToday && !isCompleted
                          ? 'text-blue-700 font-medium'
                          : 'text-slate-600'
                      }`}
                    >
                      {dueInfo.label}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        task.priority === 'high'
                          ? 'text-red-700 font-medium'
                          : task.priority === 'medium'
                          ? 'text-amber-700 font-medium'
                          : 'text-slate-600'
                      }
                    >
                      {PRIORITY_LABEL[task.priority]} priority
                    </span>
                  </div>
                </div>

                <div className="flex items-center shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditTask(task)}
                    aria-label={`Edit "${task.title}"`}
                    className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task)}
                    aria-label={`Delete "${task.title}"`}
                    className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
