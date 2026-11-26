import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import TaskFormDialog from '../components/TaskFormDialog';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import type { TaskFormData } from '../types/task';
import type { Priority } from '../types/task';
import './TaskDetailsPage.scss';

const priorityLabels: Record<Priority, string> = {
  all: 'Усі',
  low: 'Низький',
  medium: 'Середній',
  high: 'Високий',
};

const formatDate = (isoDate: string): string => {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }

  return parsed.toLocaleString('uk-UA');
};

export default function TaskDetailsPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { state, getTaskById, updateTask, deleteTask, toggleTask, clearError } = useTasks();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const numericId = Number(taskId);
  const isValidId = Boolean(taskId && Number.isInteger(numericId) && numericId > 0);

  useEffect(() => {
    if (!isValidId) {
      return;
    }

    void getTaskById(numericId);
  }, [isValidId, numericId, getTaskById]);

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

  if (!isValidId) {
    return (
      <section className="task-details-page">
        <Link to="/tasks" className="task-details-page__back">
          ← Назад до списку
        </Link>
        <div role="alert" className="status-panel status-panel--error">
          Некоректний ідентифікатор завдання: {taskId}
        </div>
      </section>
    );
  }

  const task = state.selectedTask?.id === numericId ? state.selectedTask : null;
  const isLoading = state.selectedTaskStatus === 'loading' && !task;

  const handleOpenEdit = () => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }

    clearError();
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (formData: TaskFormData) => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }

    if (!task) {
      return;
    }

    const updated = await updateTask(task.id, {
      ...formData,
      completed: task.completed,
      createdBy: task.createdBy,
      createdAt: task.createdAt,
    });

    if (!updated) {
      throw new Error('Не вдалося оновити завдання');
    }

    setIsEditOpen(false);
    setFeedbackMessage('Завдання успішно оновлено');
  };

  const handleToggle = async () => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }

    if (!task) {
      return;
    }

    const updated = await toggleTask(task.id);
    if (updated) {
      setFeedbackMessage('Статус завдання оновлено');
    }
  };

  const handleDelete = async () => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }

    if (!task) {
      return;
    }

    const isDeleted = await deleteTask(task.id);
    if (isDeleted) {
      navigate('/tasks', {
        replace: true,
        state: { feedback: 'Завдання успішно видалено' },
      });
    }
  };

  return (
    <section className="task-details-page" aria-label="Деталі завдання">
      <Link to="/tasks" className="task-details-page__back">
        ← Назад до списку
      </Link>

      {feedbackMessage && (
        <div
          role="status"
          className="task-details-page__feedback task-details-page__feedback--success"
        >
          {feedbackMessage}
        </div>
      )}

      {state.error && (
        <div
          role="alert"
          className="task-details-page__feedback task-details-page__feedback--error"
        >
          {state.error}
        </div>
      )}

      {isLoading && (
        <div role="status" className="status-panel">
          Завантаження деталей завдання...
        </div>
      )}

      {!isLoading && state.selectedTaskError && !task && (
        <div role="alert" className="status-panel status-panel--error">
          Не вдалося завантажити завдання: {state.selectedTaskError}
        </div>
      )}

      {task && (
        <article className="task-details-page__card">
          <div className="task-details-page__header">
            <div>
              <p className="task-details-page__label">Деталі завдання #{task.id}</p>
              <h2 className="task-details-page__title">{task.title}</h2>
            </div>

            <div className="task-details-page__actions">
              <button
                type="button"
                onClick={handleOpenEdit}
                className="task-details-page__button task-details-page__button--edit"
              >
                Редагувати
              </button>
              <button
                type="button"
                onClick={handleToggle}
                className="task-details-page__button task-details-page__button--toggle"
              >
                {task.completed ? 'Повернути' : 'Виконано'}
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="task-details-page__button task-details-page__button--delete"
              >
                Видалити
              </button>
            </div>
          </div>

          <dl className="task-details-page__grid">
            <div className="task-details-page__item task-details-page__item--full">
              <dt className="task-details-page__term">Опис</dt>
              <dd className="task-details-page__value">{task.description || 'Опис відсутній'}</dd>
            </div>

            <div className="task-details-page__item">
              <dt className="task-details-page__term">Категорія</dt>
              <dd className="task-details-page__value">{task.category}</dd>
            </div>

            <div className="task-details-page__item">
              <dt className="task-details-page__term">Пріоритет</dt>
              <dd className="task-details-page__value">
                <span className={`badge badge--${task.priority}`}>
                  {priorityLabels[task.priority]}
                </span>
              </dd>
            </div>

            <div className="task-details-page__item">
              <dt className="task-details-page__term">Стан виконання</dt>
              <dd className="task-details-page__value">
                {task.completed ? 'Виконано' : 'У процесі'}
              </dd>
            </div>

            <div className="task-details-page__item">
              <dt className="task-details-page__term">Створив (client metadata)</dt>
              <dd className="task-details-page__value">{task.createdBy}</dd>
            </div>

            <div className="task-details-page__item">
              <dt className="task-details-page__term">Дата створення (client metadata)</dt>
              <dd className="task-details-page__value">{formatDate(task.createdAt)}</dd>
            </div>
          </dl>

          <TaskFormDialog
            open={isEditOpen}
            mode="edit"
            task={task}
            onClose={() => setIsEditOpen(false)}
            onSubmit={handleEditSubmit}
          />
        </article>
      )}
    </section>
  );
}
