import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Flag, X } from 'lucide-react';
import { Priority, StudyTask, StudyTaskInput } from '../types/study';
import { DEFAULT_SUBJECT_SUGGESTIONS, getLocalDateString } from '../utils/storage';

interface TaskFormModalProps {
  isOpen: boolean;
  editingTask: StudyTask | null;
  existingSubjects: string[];
  onClose: () => void;
  onSubmit: (data: StudyTaskInput) => void;
}

export function TaskFormModal({
  isOpen,
  editingTask,
  existingSubjects,
  onClose,
  onSubmit,
}: TaskFormModalProps) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [dueDate, setDueDate] = useState(getLocalDateString(0));
  const [priority, setPriority] = useState<Priority>('medium');
  const [error, setError] = useState('');

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      setTitle(editingTask.title);
      setSubject(editingTask.subject);
      setDueDate(editingTask.dueDate);
      setPriority(editingTask.priority);
    } else {
      setTitle('');
      setSubject('');
      setDueDate(getLocalDateString(0));
      setPriority('medium');
    }
    setError('');

    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 20);

    return () => window.clearTimeout(timer);
  }, [isOpen, editingTask]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subjectOptions = Array.from(
    new Set([...existingSubjects, ...DEFAULT_SUBJECT_SUGGESTIONS])
  ).sort((a, b) => a.localeCompare(b));

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedSubject = subject.trim();

    if (!trimmedTitle) {
      setError('Please enter a task title.');
      titleInputRef.current?.focus();
      return;
    }

    if (!trimmedSubject) {
      setError('Please enter a subject name.');
      return;
    }

    if (!dueDate) {
      setError('Please select a due date.');
      return;
    }

    onSubmit({
      title: trimmedTitle,
      subject: trimmedSubject,
      dueDate,
      priority,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 id="task-modal-title" className="text-lg font-semibold text-slate-900">
            {editingTask ? 'Edit Study Task' : 'Add Study Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5" noValidate>
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="task-title" className="block text-sm font-medium text-slate-700">
              Task Title
            </label>
            <input
              ref={titleInputRef}
              id="task-title"
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Complete Calculus problem set 5"
              maxLength={140}
              required
              className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="task-subject" className="block text-sm font-medium text-slate-700">
                Subject
              </label>
              <input
                id="task-subject"
                type="text"
                list="study-subject-suggestions"
                value={subject}
                onChange={(event) => {
                  setSubject(event.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g., Mathematics"
                maxLength={60}
                required
                className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
              <datalist id="study-subject-suggestions">
                {subjectOptions.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="task-due-date" className="block text-sm font-medium text-slate-700">
                Due Date
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(event) => {
                  setDueDate(event.target.value);
                  if (error) setError('');
                }}
                required
                className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-slate-700">Priority</span>
            <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Task priority">
              {(['high', 'medium', 'low'] as const).map((level) => {
                const isSelected = priority === level;
                const label = level === 'high' ? 'High' : level === 'medium' ? 'Medium' : 'Low';
                const iconColor =
                  level === 'high'
                    ? 'text-red-600'
                    : level === 'medium'
                    ? 'text-amber-600'
                    : 'text-slate-500';

                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setPriority(level)}
                    aria-pressed={isSelected}
                    className={`min-h-[40px] px-3 py-2 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isSelected
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Flag className={`w-3.5 h-3.5 ${iconColor}`} aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] px-5 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              {editingTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
