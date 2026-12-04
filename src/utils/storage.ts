import { Priority, StudyTask } from '../types/study';

export const STORAGE_KEY = 'study_planner_tasks_v1';

export const DEFAULT_SUBJECT_SUGGESTIONS = [
  'Mathematics',
  'Computer Science',
  'Physics',
  'Chemistry',
  'Biology',
  'Literature',
  'History',
  'Economics',
];

export function getLocalDateString(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function createInitialStarterTasks(): StudyTask[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'starter-1',
      title: 'Review Linear Algebra eigenvalues problem set',
      subject: 'Mathematics',
      dueDate: getLocalDateString(0),
      priority: 'high',
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'starter-2',
      title: 'Implement binary search tree traversal lab',
      subject: 'Computer Science',
      dueDate: getLocalDateString(1),
      priority: 'high',
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'starter-3',
      title: 'Summarize Chapter 4 thermodynamics lecture notes',
      subject: 'Physics',
      dueDate: getLocalDateString(3),
      priority: 'medium',
      status: 'completed',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'starter-4',
      title: 'Outline comparative essay sources',
      subject: 'Literature',
      dueDate: getLocalDateString(5),
      priority: 'low',
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function isValidTask(item: unknown): item is StudyTask {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  const validPriority =
    candidate.priority === 'high' ||
    candidate.priority === 'medium' ||
    candidate.priority === 'low';
  const validStatus =
    candidate.status === 'pending' || candidate.status === 'completed';

  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.subject === 'string' &&
    typeof candidate.dueDate === 'string' &&
    validPriority &&
    validStatus
  );
}

export function loadTasks(): StudyTask[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const starter = createInitialStarterTasks();
      saveTasks(starter);
      return starter;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTask);
  } catch {
    return [];
  }
}

export function saveTasks(tasks: StudyTask[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function generateTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export interface DueDateInfo {
  label: string;
  isOverdue: boolean;
  isDueToday: boolean;
}

export function formatDueDate(dateStr: string, status: StudyTask['status']): DueDateInfo {
  if (!dateStr) {
    return { label: 'No due date', isOverdue: false, isDueToday: false };
  }

  const todayStr = getLocalDateString(0);
  const tomorrowStr = getLocalDateString(1);
  const yesterdayStr = getLocalDateString(-1);

  const isPending = status === 'pending';
  const isOverdue = isPending && dateStr < todayStr;
  const isDueToday = dateStr === todayStr;

  if (dateStr === todayStr) {
    return { label: 'Today', isOverdue: false, isDueToday: true };
  }
  if (dateStr === tomorrowStr) {
    return { label: 'Tomorrow', isOverdue: false, isDueToday: false };
  }
  if (dateStr === yesterdayStr) {
    return {
      label: isPending ? 'Overdue · Yesterday' : 'Yesterday',
      isOverdue,
      isDueToday: false,
    };
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(year, (month || 1) - 1, day || 1);
  const formatted = parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: year !== new Date().getFullYear() ? 'numeric' : undefined,
  });

  return {
    label: isOverdue ? `Overdue · ${formatted}` : formatted,
    isOverdue,
    isDueToday: false,
  };
}

export const PRIORITY_WEIGHT: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};
