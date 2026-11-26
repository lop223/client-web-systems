import { useCallback, useEffect, useReducer, useRef, type ReactNode } from 'react';
import { HttpError } from '../api/httpClient';
import { hasActiveSession } from '../auth/authStorage';
import { useAuth } from '../hooks/useAuth';
import { taskRepository } from '../repositories/TaskRepository';
import type { Task, TaskInput, TaskPage, TaskUpdate } from '../types/task';
import { TaskContext, type TaskContextValue, type TaskState } from './taskContextDefinition';

type TaskAction =
  | { type: 'LOAD_START' }
  | { type: 'LOAD_SUCCESS'; payload: TaskPage }
  | { type: 'LOAD_ERROR'; payload: string }
  | { type: 'SELECT_START' }
  | { type: 'SELECT_SUCCESS'; payload: Task }
  | { type: 'SELECT_ERROR'; payload: string }
  | { type: 'CREATE_SUCCESS'; payload: Task }
  | { type: 'UPDATE_SUCCESS'; payload: Task }
  | { type: 'DELETE_SUCCESS'; payload: number }
  | { type: 'MUTATION_ERROR'; payload: string }
  | { type: 'CLEAR_ERROR' };

const initialState: TaskState = {
  tasks: [],
  total: 0,
  skip: 0,
  limit: 10,
  status: 'idle',
  error: null,
  selectedTask: null,
  selectedTaskStatus: 'idle',
  selectedTaskError: null,
};

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }

  return 'Сталася невідома помилка';
};

const taskReducer = (state: TaskState, action: TaskAction): TaskState => {
  switch (action.type) {
    case 'LOAD_START':
      return {
        ...state,
        status: 'loading',
        error: null,
      };

    case 'LOAD_SUCCESS':
      return {
        ...state,
        tasks: action.payload.tasks,
        total: action.payload.total,
        skip: action.payload.skip,
        limit: action.payload.limit,
        status: 'success',
        error: null,
      };

    case 'LOAD_ERROR':
      return {
        ...state,
        status: 'error',
        error: action.payload,
      };

    case 'SELECT_START':
      return {
        ...state,
        selectedTaskStatus: 'loading',
        selectedTaskError: null,
      };

    case 'SELECT_SUCCESS':
      return {
        ...state,
        selectedTask: action.payload,
        selectedTaskStatus: 'success',
        selectedTaskError: null,
      };

    case 'SELECT_ERROR':
      return {
        ...state,
        selectedTask: null,
        selectedTaskStatus: 'error',
        selectedTaskError: action.payload,
      };

    case 'CREATE_SUCCESS':
      return {
        ...state,
        tasks: [action.payload, ...state.tasks],
        total: state.total + 1,
        status: 'success',
        error: null,
      };

    case 'UPDATE_SUCCESS':
      return {
        ...state,
        tasks: state.tasks.map((task) => (task.id === action.payload.id ? action.payload : task)),
        selectedTask:
          state.selectedTask?.id === action.payload.id ? action.payload : state.selectedTask,
        status: 'success',
        error: null,
      };

    case 'DELETE_SUCCESS':
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.payload),
        total: Math.max(0, state.total - 1),
        selectedTask: state.selectedTask?.id === action.payload ? null : state.selectedTask,
        status: 'success',
        error: null,
      };

    case 'MUTATION_ERROR':
      return {
        ...state,
        status: 'error',
        error: action.payload,
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };

    default:
      return state;
  }
};

interface TaskProviderProps {
  children: ReactNode;
}

export const TaskProvider = ({ children }: TaskProviderProps) => {
  const [state, dispatch] = useReducer(taskReducer, initialState);
  const { isAuthenticated, user } = useAuth();

  const clientTaskCacheRef = useRef<Map<number, Task>>(new Map());
  const tasksRef = useRef<Task[]>(state.tasks);

  useEffect(() => {
    tasksRef.current = state.tasks;
  }, [state.tasks]);

  const mergeWithClientCache = useCallback((page: TaskPage): TaskPage => {
    return {
      ...page,
      tasks: page.tasks.map((task) => clientTaskCacheRef.current.get(task.id) ?? task),
    };
  }, []);

  const loadTasks = useCallback(
    async ({ limit = 10, skip = 0 }: { limit?: number; skip?: number } = {}) => {
      dispatch({ type: 'LOAD_START' });

      try {
        const page = await taskRepository.getAll({ limit, skip });
        dispatch({ type: 'LOAD_SUCCESS', payload: mergeWithClientCache(page) });
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }

        dispatch({
          type: 'LOAD_ERROR',
          payload: getErrorMessage(error),
        });
      }
    },
    [mergeWithClientCache]
  );

  const getTaskById = useCallback(async (id: number): Promise<Task | null> => {
    dispatch({ type: 'SELECT_START' });

    const cachedOrExisting =
      clientTaskCacheRef.current.get(id) ?? tasksRef.current.find((item) => item.id === id);

    try {
      const apiTask = await taskRepository.getById(id);
      const resolvedTask = cachedOrExisting ? { ...apiTask, ...cachedOrExisting } : apiTask;

      dispatch({ type: 'SELECT_SUCCESS', payload: resolvedTask });
      return resolvedTask;
    } catch (error) {
      if (error instanceof HttpError && error.status === 404 && cachedOrExisting) {
        dispatch({ type: 'SELECT_SUCCESS', payload: cachedOrExisting });
        return cachedOrExisting;
      }

      dispatch({
        type: 'SELECT_ERROR',
        payload: getErrorMessage(error),
      });
      return null;
    }
  }, []);

  const createTask = useCallback(
    async (task: TaskInput): Promise<Task | null> => {
      if (!isAuthenticated || !hasActiveSession()) {
        dispatch({
          type: 'MUTATION_ERROR',
          payload: 'Для створення завдання потрібна авторизація',
        });
        return null;
      }

      try {
        const createdTask = await taskRepository.create({
          ...task,
          createdBy: task.createdBy ?? user?.username,
          createdAt: task.createdAt ?? new Date().toISOString(),
        });

        clientTaskCacheRef.current.set(createdTask.id, createdTask);
        dispatch({ type: 'CREATE_SUCCESS', payload: createdTask });
        return createdTask;
      } catch (error) {
        dispatch({
          type: 'MUTATION_ERROR',
          payload: getErrorMessage(error),
        });
        return null;
      }
    },
    [isAuthenticated, user]
  );

  const updateTask = useCallback(
    async (id: number, task: TaskUpdate): Promise<Task | null> => {
      if (!isAuthenticated || !hasActiveSession()) {
        dispatch({
          type: 'MUTATION_ERROR',
          payload: 'Для редагування завдання потрібна авторизація',
        });
        return null;
      }

      const existing =
        clientTaskCacheRef.current.get(id) ?? tasksRef.current.find((item) => item.id === id);

      const updatePayload: TaskUpdate = {
        ...task,
        createdBy: task.createdBy ?? existing?.createdBy,
        createdAt: task.createdAt ?? existing?.createdAt,
      };

      try {
        const updatedTask = await taskRepository.update(id, updatePayload);
        const mergedTask: Task = existing ? { ...existing, ...updatedTask } : updatedTask;

        clientTaskCacheRef.current.set(id, mergedTask);
        dispatch({ type: 'UPDATE_SUCCESS', payload: mergedTask });
        return mergedTask;
      } catch (error) {
        if (error instanceof HttpError && error.status === 404 && existing) {
          const locallyUpdated: Task = { ...existing, ...updatePayload };
          clientTaskCacheRef.current.set(id, locallyUpdated);
          dispatch({ type: 'UPDATE_SUCCESS', payload: locallyUpdated });
          return locallyUpdated;
        }

        dispatch({
          type: 'MUTATION_ERROR',
          payload: getErrorMessage(error),
        });
        return null;
      }
    },
    [isAuthenticated]
  );

  const deleteTask = useCallback(
    async (id: number): Promise<boolean> => {
      if (!isAuthenticated || !hasActiveSession()) {
        dispatch({
          type: 'MUTATION_ERROR',
          payload: 'Для видалення завдання потрібна авторизація',
        });
        return false;
      }

      try {
        await taskRepository.delete(id);
        clientTaskCacheRef.current.delete(id);
        dispatch({ type: 'DELETE_SUCCESS', payload: id });
        return true;
      } catch (error) {
        if (
          error instanceof HttpError &&
          error.status === 404 &&
          clientTaskCacheRef.current.has(id)
        ) {
          clientTaskCacheRef.current.delete(id);
          dispatch({ type: 'DELETE_SUCCESS', payload: id });
          return true;
        }

        dispatch({
          type: 'MUTATION_ERROR',
          payload: getErrorMessage(error),
        });
        return false;
      }
    },
    [isAuthenticated]
  );

  const toggleTask = useCallback(
    async (id: number): Promise<Task | null> => {
      if (!isAuthenticated || !hasActiveSession()) {
        dispatch({
          type: 'MUTATION_ERROR',
          payload: 'Для зміни статусу завдання потрібна авторизація',
        });
        return null;
      }

      const task =
        clientTaskCacheRef.current.get(id) ?? tasksRef.current.find((item) => item.id === id);

      if (!task) {
        dispatch({
          type: 'MUTATION_ERROR',
          payload: `Завдання з id ${id} не знайдено`,
        });

        return null;
      }

      return updateTask(id, {
        title: task.title,
        description: task.description,
        completed: !task.completed,
        priority: task.priority,
        category: task.category,
        createdBy: task.createdBy,
        createdAt: task.createdAt,
      });
    },
    [isAuthenticated, updateTask]
  );

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    taskRepository
      .getAll({ limit: initialState.limit, skip: initialState.skip, signal: controller.signal })
      .then((page) => {
        dispatch({ type: 'LOAD_SUCCESS', payload: mergeWithClientCache(page) });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }

        dispatch({
          type: 'LOAD_ERROR',
          payload: getErrorMessage(error),
        });
      });

    return () => controller.abort();
  }, [mergeWithClientCache]);

  const value: TaskContextValue = {
    state,
    loadTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask,
    toggleTask,
    clearError,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};
