export type Priority = 'high' | 'medium' | 'low';

export type TaskStatus = 'pending' | 'completed';

export type TaskFilterStatus = 'all' | 'pending' | 'completed';

export type SortOption = 'dueDate' | 'priority' | 'newest';

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  dueDate: string; // YYYY-MM-DD
  priority: Priority;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface StudyTaskInput {
  title: string;
  subject: string;
  dueDate: string;
  priority: Priority;
}
