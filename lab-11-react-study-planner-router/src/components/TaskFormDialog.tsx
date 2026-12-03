import { useEffect, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { taskSchema, type TaskSchemaValues } from '../schemas/taskSchema';
import type { Task, TaskFormData } from '../types/task';
import './TaskFormDialog.scss';

export interface TaskFormDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  task?: Task;
  onClose: () => void;
  onSubmit: (data: TaskFormData) => Promise<void>;
}

const TaskFormDialog = ({ open, mode, task, onClose, onSubmit }: TaskFormDialogProps) => {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const previousFocusedElementRef = useRef<HTMLElement | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskSchemaValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      category: '',
      priority: 'medium',
    },
  });

  useEffect(() => {
    if (!open) {
      return;
    }

    if (!previousFocusedElementRef.current) {
      previousFocusedElementRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }

    reset({
      title: mode === 'edit' && task ? task.title : '',
      description: mode === 'edit' && task ? task.description : '',
      category: mode === 'edit' && task ? task.category : '',
      priority: mode === 'edit' && task && task.priority !== 'all' ? task.priority : 'medium',
    });

    const focusTimer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 0);

    return () => {
      window.clearTimeout(focusTimer);
    };
  }, [open, mode, task, reset]);

  useEffect(() => {
    if (open) {
      return;
    }

    previousFocusedElementRef.current?.focus();
    previousFocusedElementRef.current = null;
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, isSubmitting, onClose]);

  if (!open) {
    return null;
  }

  const { ref: titleRegisterRef, ...titleRegisterProps } = register('title');

  const handleFormSubmit = async (values: TaskSchemaValues) => {
    setSubmitError(null);

    try {
      await onSubmit({
        title: values.title,
        description: values.description,
        category: values.category || 'General',
        priority: values.priority,
      });
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Не вдалося зберегти завдання. Спробуйте ще раз.'
      );
    }
  };

  const closeDialog = () => {
    setSubmitError(null);
    onClose();
  };

  const dialogTitle = mode === 'edit' ? 'Редагувати завдання' : 'Додати нове завдання';
  const submitLabel =
    mode === 'edit'
      ? isSubmitting
        ? 'Збереження...'
        : 'Зберегти зміни'
      : isSubmitting
        ? 'Додавання...'
        : 'Додати завдання';

  return (
    <div
      className="task-dialog-backdrop"
      onClick={() => {
        if (!isSubmitting) {
          closeDialog();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-dialog-title"
        className="task-dialog"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="task-dialog__header">
          <h2 id="task-dialog-title" className="task-dialog__title">
            {dialogTitle}
          </h2>
          <button
            type="button"
            disabled={isSubmitting}
            aria-label="Закрити діалог"
            className="task-dialog__close"
            onClick={closeDialog}
          >
            ✕
          </button>
        </div>

        {submitError && (
          <div role="alert" className="task-dialog__error">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit(handleFormSubmit)} className="task-dialog__form" noValidate>
          <div className="task-dialog__field">
            <label htmlFor="task-title" className="task-dialog__label">
              Назва <span className="task-dialog__required">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              placeholder="Наприклад: Вивчити React Router 8"
              aria-invalid={Boolean(errors.title)}
              className={`task-dialog__input ${errors.title ? 'task-dialog__input--invalid' : ''}`}
              {...titleRegisterProps}
              ref={(element) => {
                titleRegisterRef(element);
                titleInputRef.current = element;
              }}
            />
            {errors.title && (
              <p role="alert" className="task-dialog__field-error">
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="task-dialog__field">
            <label htmlFor="task-description" className="task-dialog__label">
              Опис
            </label>
            <textarea
              id="task-description"
              rows={3}
              placeholder="Короткий опис або деталі завдання..."
              className="task-dialog__textarea"
              {...register('description')}
            />
          </div>

          <div className="task-dialog__row">
            <div className="task-dialog__field">
              <label htmlFor="task-category" className="task-dialog__label">
                Категорія
              </label>
              <input
                id="task-category"
                type="text"
                placeholder="React, TypeScript, Бази даних..."
                className="task-dialog__input"
                {...register('category')}
              />
            </div>

            <div className="task-dialog__field">
              <label htmlFor="task-priority" className="task-dialog__label">
                Пріоритет
              </label>
              <select id="task-priority" className="task-dialog__select" {...register('priority')}>
                <option value="low">Низький (Low)</option>
                <option value="medium">Середній (Medium)</option>
                <option value="high">Високий (High)</option>
              </select>
            </div>
          </div>

          <div className="task-dialog__actions">
            <button
              type="button"
              onClick={closeDialog}
              disabled={isSubmitting}
              className="task-dialog__button task-dialog__button--cancel"
            >
              Скасувати
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="task-dialog__button task-dialog__button--submit"
            >
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskFormDialog;
