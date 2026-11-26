import { httpClient } from '../api/httpClient';
import { getStoredUser } from '../auth/authStorage';
import type { ApiTodo, TodosResponse } from '../types/api';
import type { Task, TaskClientMetadata, TaskInput, TaskPage, TaskUpdate } from '../types/task';

const DEFAULT_USER_ID = 1;
// Client-owned metadata: DummyJSON /todos не надає дати створення та імені автора
const CLIENT_DEFAULT_CREATED_AT = '2026-01-01T00:00:00.000Z';

const toTask = (todo: ApiTodo, metadata?: Partial<TaskClientMetadata>): Task => ({
  id: todo.id,
  title: todo.todo,
  description: metadata?.description ?? '',
  completed: todo.completed,
  priority: metadata?.priority ?? 'medium',
  category: metadata?.category ?? 'General',
  // Client-owned metadata
  createdBy: metadata?.createdBy ?? `User #${todo.userId}`,
  createdAt: metadata?.createdAt ?? CLIENT_DEFAULT_CREATED_AT,
});

const toApiPayload = (task: TaskInput | TaskUpdate): Record<string, unknown> => {
  const payload: Record<string, unknown> = {};

  if (task.title !== undefined) {
    payload.todo = task.title;
  }

  if ('completed' in task && task.completed !== undefined) {
    payload.completed = task.completed;
  }

  if (Object.keys(payload).length === 0) {
    throw new Error('Task update payload cannot be empty');
  }

  return payload;
};

export interface TaskRepository {
  getAll(options?: { limit?: number; skip?: number; signal?: AbortSignal }): Promise<TaskPage>;

  getById(id: number, signal?: AbortSignal): Promise<Task>;

  create(task: TaskInput, signal?: AbortSignal): Promise<Task>;

  update(id: number, task: TaskUpdate, signal?: AbortSignal): Promise<Task>;

  delete(id: number, signal?: AbortSignal): Promise<void>;
}

export const taskRepository: TaskRepository = {
  async getAll({ limit = 50, skip = 0, signal } = {}): Promise<TaskPage> {
    const params = new URLSearchParams({
      limit: String(limit),
      skip: String(skip),
    });

    const response = await httpClient.get<TodosResponse>(`/todos?${params.toString()}`, {
      signal,
    });

    return {
      tasks: response.todos.map((todo) => toTask(todo)),
      total: response.total,
      skip: response.skip,
      limit: response.limit,
    };
  },

  async getById(id: number, signal?: AbortSignal): Promise<Task> {
    const response = await httpClient.get<ApiTodo>(`/todos/${id}`, {
      signal,
    });

    return toTask(response);
  },

  async create(task: TaskInput, signal?: AbortSignal): Promise<Task> {
    const currentUser = getStoredUser();

    const response = await httpClient.post<ApiTodo>(
      '/todos/add',
      {
        todo: task.title,
        completed: false,
        userId: currentUser?.id ?? DEFAULT_USER_ID,
      },
      {
        signal,
        requiresAuth: true,
      }
    );

    return toTask(response, {
      ...task,
      // Client-owned metadata: автор і час створення формуються на клієнті
      createdBy: task.createdBy ?? currentUser?.username ?? `User #${DEFAULT_USER_ID}`,
      createdAt: task.createdAt ?? new Date().toISOString(),
    });
  },

  async update(id: number, task: TaskUpdate, signal?: AbortSignal): Promise<Task> {
    const response = await httpClient.put<ApiTodo>(`/todos/${id}`, toApiPayload(task), {
      signal,
      requiresAuth: true,
    });

    return toTask(response, task);
  },

  async delete(id: number, signal?: AbortSignal): Promise<void> {
    await httpClient.delete<ApiTodo>(`/todos/${id}`, {
      signal,
      requiresAuth: true,
    });
  },
};

export { toApiPayload, toTask };
