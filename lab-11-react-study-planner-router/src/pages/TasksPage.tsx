import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import TaskFilters from '../components/TaskFilters';
import TaskFormDialog from '../components/TaskFormDialog';
import TaskList from '../components/TaskList';
import TaskStats from '../components/TaskStats';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import type { Priority, TaskFilter, TaskFormData } from '../types/task';
import './TasksPage.scss';

const parseStatusFilter = (value: string | null): TaskFilter => {
  if (value === 'completed' || value === 'active') {
    return value;
  }

  return 'all';
};

const parsePriorityFilter = (value: string | null): Priority => {
  if (value === 'low' || value === 'medium' || value === 'high') {
    return value;
  }

  return 'all';
};

export default function TasksPage() {
  const { state, loadTasks, createTask, toggleTask, deleteTask, clearError } = useTasks();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const statusFilter = parseStatusFilter(searchParams.get('status'));
  const priorityFilter = parsePriorityFilter(searchParams.get('priority'));

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(
    (location.state as { feedback?: string } | null)?.feedback ?? null
  );

  useEffect(() => {
    if (!feedbackMessage) {
      return;
    }

    const timerId = window.setTimeout(() => {
      setFeedbackMessage(null);
    }, 3500);

    return () => window.clearTimeout(timerId);
  }, [feedbackMessage]);

  const redirectToLogin = () => {
    const returnUrl = `${location.pathname}${location.search}`;
    navigate(`/login?redirectTo=${encodeURIComponent(returnUrl)}`);
  };

  const handleStatusChange = (nextStatus: TaskFilter) => {
    const nextParams = new URLSearchParams(searchParams);

    if (nextStatus === 'all') {
      nextParams.delete('status');
    } else {
      nextParams.set('status', nextStatus);
    }

    setSearchParams(nextParams);
  };

  const handlePriorityChange = (nextPriority: Priority) => {
    const nextParams = new URLSearchParams(searchParams);

    if (nextPriority === 'all') {
      nextParams.delete('priority');
    } else {
      nextParams.set('priority', nextPriority);
    }

    setSearchParams(nextParams);
  };

  const handleOpenCreate = () => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }

    clearError();
    setIsCreateOpen(true);
  };

  const handleCreateTask = async (formData: TaskFormData) => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }

    const createdTask = await createTask(formData);

    if (!createdTask) {
      throw new Error('Не вдалося створити завдання');
    }

    setIsCreateOpen(false);
    setFeedbackMessage('Завдання успішно додано');
  };

  const handleToggleTask = async (id: number) => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }

    const updatedTask = await toggleTask(id);

    if (updatedTask) {
      setFeedbackMessage('Статус завдання оновлено');
    }
  };

  const handleDeleteTask = async (id: number) => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }

    const isDeleted = await deleteTask(id);

    if (isDeleted) {
      setFeedbackMessage('Завдання успішно видалено');
    }
  };

  const handleSelectTask = (id: number) => {
    navigate(`/tasks/${id}`);
  };

  const filteredTasks = state.tasks.filter((task) => {
    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'completed'
          ? task.completed
          : !task.completed;

    const matchesPriority = priorityFilter === 'all' ? true : task.priority === priorityFilter;

    return matchesStatus && matchesPriority;
  });

  const isInitialLoading = state.status === 'loading' && state.tasks.length === 0;
  const currentPage = Math.floor(state.skip / state.limit) + 1;
  const totalPages = Math.ceil(state.total / state.limit);

  const handlePreviousPage = () => {
    void loadTasks({
      limit: state.limit,
      skip: Math.max(0, state.skip - state.limit),
    });
  };

  const handleNextPage = () => {
    void loadTasks({
      limit: state.limit,
      skip: state.skip + state.limit,
    });
  };

  return (
    <section className="tasks-page" aria-label="Список навчальних завдань">
      <div className="tasks-page__toolbar">
        <h2 className="tasks-page__heading">Навчальні завдання</h2>
        <button
          type="button"
          onClick={handleOpenCreate}
          aria-label="Додати завдання"
          className="tasks-page__add-button"
        >
          <span aria-hidden="true" className="tasks-page__add-icon">
            +
          </span>
          Додати завдання
        </button>
      </div>

      {feedbackMessage && (
        <div role="status" className="tasks-page__feedback tasks-page__feedback--success">
          {feedbackMessage}
        </div>
      )}

      {state.error && (
        <div role="alert" className="tasks-page__feedback tasks-page__feedback--error">
          Не вдалося виконати операцію: {state.error}
        </div>
      )}

      {isInitialLoading && (
        <div role="status" className="status-panel">
          Завантаження завдань...
        </div>
      )}

      {!isInitialLoading && (
        <>
          <TaskStats tasks={state.tasks} />

          <TaskFilters
            currentFilter={statusFilter}
            currentPriority={priorityFilter}
            onFilterChange={handleStatusChange}
            onPriorityChange={handlePriorityChange}
          />

          <TaskList
            tasks={filteredTasks}
            totalTasksCount={state.total}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onSelectTask={handleSelectTask}
          />

          {totalPages > 1 && (
            <nav className="tasks-page__pagination" aria-label="Пагінація завдань">
              <button
                type="button"
                className="tasks-page__page-button"
                onClick={handlePreviousPage}
                disabled={state.status === 'loading' || state.skip === 0}
              >
                Попередня
              </button>

              <span className="tasks-page__page-status">
                Сторінка {currentPage} з {totalPages}
              </span>

              <button
                type="button"
                className="tasks-page__page-button"
                onClick={handleNextPage}
                disabled={state.status === 'loading' || state.skip + state.limit >= state.total}
              >
                Наступна
              </button>
            </nav>
          )}
        </>
      )}

      <TaskFormDialog
        open={isCreateOpen}
        mode="create"
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreateTask}
      />
    </section>
  );
}
