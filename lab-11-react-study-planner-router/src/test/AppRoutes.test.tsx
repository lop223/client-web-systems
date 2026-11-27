import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearAuthSession, saveAuthSession } from '../auth/authStorage';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import { routes } from '../routes/router';
import type { AuthUser } from '../types/auth';
import type { Task } from '../types/task';

vi.mock('../hooks/useTasks', () => ({
  useTasks: vi.fn(),
}));

vi.mock('../hooks/useAuth', () => ({
  useAuth: vi.fn(),
}));

const demoUser: AuthUser = {
  id: 1,
  username: 'emilys',
  email: 'emily@example.com',
  firstName: 'Emily',
  lastName: 'Johnson',
};

const demoTasks: Task[] = [
  {
    id: 42,
    title: 'React Router 8 Data Mode',
    description: 'Налаштувати createBrowserRouter і loader',
    category: 'Routing',
    priority: 'high',
    completed: true,
    createdBy: 'emilys',
    createdAt: '2026-01-15T10:00:00.000Z',
  },
  {
    id: 43,
    title: 'SCSS BEM Styles',
    description: 'Організувати стилі компонентів',
    category: 'CSS',
    priority: 'low',
    completed: false,
    createdBy: 'emilys',
    createdAt: '2026-01-16T11:00:00.000Z',
  },
];

const createTasksApi = (): ReturnType<typeof useTasks> => ({
  state: {
    tasks: demoTasks,
    total: 2,
    skip: 0,
    limit: 10,
    status: 'success',
    error: null,
    selectedTask: demoTasks[0],
    selectedTaskStatus: 'success',
    selectedTaskError: null,
  },
  loadTasks: vi.fn(async () => {}),
  getTaskById: vi.fn(async () => demoTasks[0]),
  createTask: vi.fn(async () => demoTasks[0]),
  updateTask: vi.fn(async () => demoTasks[0]),
  deleteTask: vi.fn(async () => true),
  toggleTask: vi.fn(async () => demoTasks[0]),
  clearError: vi.fn(),
});

const renderAtRoute = (initialEntry: string) => {
  const memoryRouter = createMemoryRouter(routes, {
    initialEntries: [initialEntry],
  });

  return render(<RouterProvider router={memoryRouter} />);
};

describe('App Data Mode Routes', () => {
  let tasksApi: ReturnType<typeof createTasksApi>;

  beforeEach(() => {
    clearAuthSession();
    tasksApi = createTasksApi();
    vi.mocked(useTasks).mockReturnValue(tasksApi);
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      login: vi.fn(async () => demoUser),
      logout: vi.fn(),
      clearError: vi.fn(),
    });
  });

  afterEach(() => {
    clearAuthSession();
  });

  it('фільтрує завдання за query params у URL', () => {
    renderAtRoute('/tasks?status=completed&priority=high');

    expect(screen.getByText('React Router 8 Data Mode')).toBeInTheDocument();
    expect(screen.queryByText('SCSS BEM Styles')).not.toBeInTheDocument();
  });

  it('перенаправляє неавторизованого користувача з /profile на /login через requireUser loader', async () => {
    renderAtRoute('/profile');

    expect(
      await screen.findByRole('heading', { name: 'Вхід у Study Planner' })
    ).toBeInTheDocument();
  });

  it('дозволяє доступ до /profile за наявності активної сесії', async () => {
    saveAuthSession({
      user: demoUser,
      accessToken: 'valid-token',
    });

    vi.mocked(useAuth).mockReturnValue({
      user: demoUser,
      accessToken: 'valid-token',
      isAuthenticated: true,
      isLoading: false,
      error: null,
      login: vi.fn(async () => demoUser),
      logout: vi.fn(),
      clearError: vi.fn(),
    });

    renderAtRoute('/profile');

    expect(await screen.findByRole('heading', { name: 'Emily Johnson' })).toBeInTheDocument();
    expect(screen.getByText('emily@example.com')).toBeInTheDocument();
  });

  it('показує деталі завдання та перенаправляє гостя на /login при натисканні Редагувати', async () => {
    renderAtRoute('/tasks/42');

    expect(await screen.findByText('React Router 8 Data Mode')).toBeInTheDocument();
    expect(screen.getByText('emilys')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Редагувати' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Вхід у Study Planner' })).toBeInTheDocument();
    });
  });
});
