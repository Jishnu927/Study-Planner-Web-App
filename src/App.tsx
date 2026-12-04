import { useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { DashboardStats } from './components/DashboardStats';
import { Sidebar, SubjectSummary } from './components/Sidebar';
import { TaskFormModal } from './components/TaskFormModal';
import { TaskList } from './components/TaskList';
import {
  Priority,
  SortOption,
  StudyTask,
  StudyTaskInput,
  TaskFilterStatus,
} from './types/study';
import {
  generateTaskId,
  loadTasks,
  PRIORITY_WEIGHT,
  saveTasks,
} from './utils/storage';

interface DeletedTaskSnapshot {
  task: StudyTask;
  index: number;
}

export default function App() {
  const [tasks, setTasks] = useState<StudyTask[]>(() => loadTasks());
  const [statusFilter, setStatusFilter] = useState<TaskFilterStatus>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Priority>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('dueDate');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const [deletedSnapshot, setDeletedSnapshot] = useState<DeletedTaskSnapshot | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  // Keep selected subject valid if all tasks of that subject are deleted
  useEffect(() => {
    if (selectedSubject === 'all') return;
    const stillExists = tasks.some(
      (task) => task.subject.toLowerCase() === selectedSubject.toLowerCase()
    );
    if (!stillExists) {
      setSelectedSubject('all');
    }
  }, [tasks, selectedSubject]);

  const totalCount = tasks.length;
  const completedCount = useMemo(
    () => tasks.filter((task) => task.status === 'completed').length,
    [tasks]
  );
  const pendingCount = totalCount - completedCount;
  const completionPercentage =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const subjects = useMemo<SubjectSummary[]>(() => {
    const counts = new Map<string, number>();
    for (const task of tasks) {
      const clean = task.subject.trim();
      if (!clean) continue;
      counts.set(clean, (counts.get(clean) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [tasks]);

  const existingSubjectNames = useMemo(
    () => subjects.map((subject) => subject.name),
    [subjects]
  );

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = tasks.filter((task) => {
      if (statusFilter !== 'all' && task.status !== statusFilter) {
        return false;
      }
      if (
        selectedSubject !== 'all' &&
        task.subject.toLowerCase() !== selectedSubject.toLowerCase()
      ) {
        return false;
      }
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
        return false;
      }
      if (query) {
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesSubject = task.subject.toLowerCase().includes(query);
        if (!matchesTitle && !matchesSubject) {
          return false;
        }
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      // Keep pending tasks ahead of completed tasks when viewing All
      if (statusFilter === 'all' && a.status !== b.status) {
        return a.status === 'pending' ? -1 : 1;
      }

      if (sortBy === 'dueDate') {
        if (a.dueDate !== b.dueDate) {
          return a.dueDate.localeCompare(b.dueDate);
        }
        return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      }

      if (sortBy === 'priority') {
        const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (diff !== 0) return diff;
        return a.dueDate.localeCompare(b.dueDate);
      }

      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [tasks, statusFilter, selectedSubject, priorityFilter, searchQuery, sortBy]);

  const openAddModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const openEditModal = (task: StudyTask) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleSaveTask = (input: StudyTaskInput) => {
    const now = new Date().toISOString();

    if (editingTask) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === editingTask.id
            ? {
                ...task,
                title: input.title,
                subject: input.subject,
                dueDate: input.dueDate,
                priority: input.priority,
                updatedAt: now,
              }
            : task
        )
      );
    } else {
      const newTask: StudyTask = {
        id: generateTaskId(),
        title: input.title,
        subject: input.subject,
        dueDate: input.dueDate,
        priority: input.priority,
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      };
      setTasks((prev) => [newTask, ...prev]);
    }

    closeModal();
  };

  const handleToggleStatus = (taskId: string) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: task.status === 'pending' ? 'completed' : 'pending',
              updatedAt: now,
            }
          : task
      )
    );
  };

  const handleDeleteTask = (taskToDelete: StudyTask) => {
    const index = tasks.findIndex((item) => item.id === taskToDelete.id);
    if (index === -1) return;

    setTasks((prev) => prev.filter((item) => item.id !== taskToDelete.id));
    setDeletedSnapshot({ task: taskToDelete, index });

    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    undoTimerRef.current = window.setTimeout(() => {
      setDeletedSnapshot(null);
      undoTimerRef.current = null;
    }, 6000);
  };

  const handleUndoDelete = () => {
    if (!deletedSnapshot) return;
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }

    setTasks((prev) => {
      if (prev.some((item) => item.id === deletedSnapshot.task.id)) {
        return prev;
      }
      const next = [...prev];
      const insertAt = Math.min(deletedSnapshot.index, next.length);
      next.splice(insertAt, 0, deletedSnapshot.task);
      return next;
    });

    setDeletedSnapshot(null);
  };

  const handleClearCompleted = () => {
    setTasks((prev) => prev.filter((task) => task.status !== 'completed'));
  };

  const handleClearFilters = () => {
    setStatusFilter('all');
    setSelectedSubject('all');
    setPriorityFilter('all');
    setSearchQuery('');
  };

  const hasActiveFilters =
    statusFilter !== 'all' ||
    selectedSubject !== 'all' ||
    priorityFilter !== 'all' ||
    searchQuery.trim() !== '';

  const viewLabel =
    statusFilter === 'all'
      ? 'All Tasks'
      : statusFilter === 'pending'
      ? 'Pending Tasks'
      : 'Completed Tasks';

  const breadcrumbText =
    selectedSubject === 'all' ? viewLabel : `${viewLabel} / ${selectedSubject}`;

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        statusFilter={statusFilter}
        onSelectStatus={setStatusFilter}
        selectedSubject={selectedSubject}
        onSelectSubject={setSelectedSubject}
        subjects={subjects}
        totalCount={totalCount}
        pendingCount={pendingCount}
        completedCount={completedCount}
        completionPercentage={completionPercentage}
        isOpenMobile={isMobileNavOpen}
        onCloseMobile={() => setIsMobileNavOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(true)}
              className="lg:hidden w-10 h-10 -ml-2 inline-flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-semibold text-slate-900 lg:hidden whitespace-nowrap shrink-0">
                Study Planner
              </span>
              <span className="text-slate-400 lg:hidden" aria-hidden="true">
                /
              </span>
              <span className="hidden lg:inline text-slate-500 whitespace-nowrap shrink-0">
                Dashboard
              </span>
              <span className="hidden lg:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-900 truncate">
                {breadcrumbText}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Task</span>
          </button>
        </header>

        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 text-balance">
                Academic Study Overview
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Organize daily coursework, set due dates, and track completion across your subjects.
              </p>
            </div>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={handleClearCompleted}
                className="self-start sm:self-auto min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <Trash2 className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>Clear Completed ({completedCount})</span>
              </button>
            )}
          </div>

          <DashboardStats
            totalCount={totalCount}
            completedCount={completedCount}
            pendingCount={pendingCount}
            completionPercentage={completionPercentage}
          />

          <section aria-label="Task management workspace" className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search tasks or subjects..."
                    aria-label="Search tasks or subjects"
                    className="w-full min-h-[40px] pl-10 pr-9 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="w-8 h-8 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-slate-700 absolute right-1.5 top-1/2 -translate-y-1/2"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div
                  className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg self-start sm:self-auto"
                  role="tablist"
                  aria-label="Filter tasks by status"
                >
                  {(
                    [
                      { key: 'all', label: 'All' },
                      { key: 'pending', label: 'Pending' },
                      { key: 'completed', label: 'Completed' },
                    ] as const
                  ).map((tab) => {
                    const active = statusFilter === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setStatusFilter(tab.key)}
                        className={`min-h-[34px] px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          active
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="Filter by priority"
                  value={priorityFilter}
                  onChange={(event) =>
                    setPriorityFilter(event.target.value as 'all' | Priority)
                  }
                  className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="all">All Priorities</option>
                  <option value="high">High Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="low">Low Priority</option>
                </select>

                <select
                  aria-label="Sort tasks"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value as SortOption)}
                  className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="dueDate">Sort: Due Date</option>
                  <option value="priority">Sort: Priority</option>
                  <option value="newest">Sort: Newest</option>
                </select>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium text-blue-700 hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <TaskList
              tasks={filteredTasks}
              totalTasksCount={totalCount}
              onToggleStatus={handleToggleStatus}
              onEditTask={openEditModal}
              onDeleteTask={handleDeleteTask}
              onOpenAddModal={openAddModal}
              onClearFilters={handleClearFilters}
            />
          </section>
        </main>
      </div>

      <TaskFormModal
        isOpen={isModalOpen}
        editingTask={editingTask}
        existingSubjects={existingSubjectNames}
        onClose={closeModal}
        onSubmit={handleSaveTask}
      />

      {deletedSnapshot && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-40 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-800 flex items-center justify-between gap-4"
        >
          <span className="text-sm truncate">
            Deleted &ldquo;{deletedSnapshot.task.title}&rdquo;
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleUndoDelete}
              className="min-h-[34px] px-2.5 py-1 rounded-md text-xs font-semibold text-blue-300 hover:text-white hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={() => setDeletedSnapshot(null)}
              aria-label="Dismiss notification"
              className="w-8 h-8 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
