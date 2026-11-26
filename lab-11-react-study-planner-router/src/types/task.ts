export type Priority = 'low' | 'medium' | 'high' | 'all';

export type TaskFilter = 'all' | 'completed' | 'active';

export interface TaskClientMetadata {
  description: string;
  priority: Priority;
  category: string;
  createdBy: string;
  createdAt: string;
}

export interface Task extends TaskClientMetadata {
  id: number;
  title: string;
  completed: boolean;
}

export interface TaskFormData {
  title: string;
  description: string;
  category: string;
  priority: Priority;
}

export type TaskInput = TaskFormData & {
  createdBy?: string;
  createdAt?: string;
};

export type TaskUpdate = Partial<
  Pick<
    Task,
    'title' | 'description' | 'completed' | 'priority' | 'category' | 'createdBy' | 'createdAt'
  >
>;

export interface TaskPage {
  tasks: Task[];
  total: number;
  skip: number;
  limit: number;
}
