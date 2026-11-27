import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TaskFormDialog from '../../components/TaskFormDialog';
import type { Task } from '../../types/task';

const sampleTask: Task = {
  id: 42,
  title: 'Вивчити Zod',
  description: 'Схеми валідації форм',
  category: 'Validation',
  priority: 'high',
  completed: false,
  createdBy: 'emilys',
  createdAt: '2026-01-10T10:00:00.000Z',
};

describe('TaskFormDialog', () => {
  it('показує помилку Zod-валідації для порожньої назви', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(<TaskFormDialog open={true} mode="create" onClose={vi.fn()} onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole('button', { name: 'Додати завдання' }));

    expect(await screen.findByText('Назва завдання не може бути порожньою')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('створює завдання у режимі create', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(<TaskFormDialog open={true} mode="create" onClose={vi.fn()} onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText(/Назва/i), {
      target: { value: '  Нове завдання  ' },
    });
    fireEvent.change(screen.getByLabelText('Опис'), {
      target: { value: 'Деталі' },
    });
    fireEvent.change(screen.getByLabelText('Категорія'), {
      target: { value: 'React' },
    });
    fireEvent.change(screen.getByLabelText('Пріоритет'), {
      target: { value: 'high' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Додати завдання' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        title: 'Нове завдання',
        description: 'Деталі',
        category: 'React',
        priority: 'high',
      });
    });
  });

  it('заповнює форму даними завдання у режимі edit', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <TaskFormDialog
        open={true}
        mode="edit"
        task={sampleTask}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    expect(screen.getByRole('heading', { name: 'Редагувати завдання' })).toBeInTheDocument();
    expect(screen.getByLabelText(/Назва/i)).toHaveValue('Вивчити Zod');

    fireEvent.change(screen.getByLabelText(/Назва/i), {
      target: { value: 'Вивчити Zod + RHF' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти зміни' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        title: 'Вивчити Zod + RHF',
        description: 'Схеми валідації форм',
        category: 'Validation',
        priority: 'high',
      });
    });
  });

  it('закривається по натисканню Escape', () => {
    const onClose = vi.fn();

    render(<TaskFormDialog open={true} mode="create" onClose={onClose} onSubmit={vi.fn()} />);

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
