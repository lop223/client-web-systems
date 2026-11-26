import { useState } from 'react';
import type { Task, TaskFilter } from './types/task';
import Header from './components/Header';
import TaskStats from './components/TaskStats';
import TaskList from './components/TaskList';
import TaskForm from './components/TaskForm';
import TaskFilters from './components/TaskFilters';
import TaskDetails from './components/TaskDetails';
import { useTasks } from './hooks/useTasks';

export default function App() {
  const { state, loadTasks, createTask, toggleTask, deleteTask, getTaskById } = useTasks();

  const [filter, setFilter] = useState<TaskFilter>('all');
  const [isDetailsVisible, setIsDetailsVisible] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const handleAddTask = async (newTaskData: Omit<Task, 'id' | 'completed'>): Promise<boolean> => {
    const createdTask = await createTask(newTaskData);

    if (!createdTask) {
      return false;
    }

    setFeedbackMessage('Завдання успішно додано');
    return true;
  };

  const handleToggleTask = async (id: number) => {
    const updatedTask = await toggleTask(id);

    if (updatedTask) {
      setFeedbackMessage('Статус завдання оновлено');
    }
  };

  const handleDeleteTask = async (id: number) => {
    const isDeleted = await deleteTask(id);

    if (isDeleted) {
      setFeedbackMessage('Завдання успішно видалено');
    }
  };

  const handleSelectTask = async (id: number) => {
    setIsDetailsVisible(true);
    await getTaskById(id);
  };

  const filteredTasks = state.tasks.filter((task) => {
    if (filter === 'completed') {
      return task.completed;
    }

    if (filter === 'active') {
      return !task.completed;
    }

    return true;
  });

  const isInitialLoading = state.status === 'loading' && state.tasks.length === 0;

  const currentPage = Math.floor(state.skip / state.limit);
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
    <div className="app">
      <main className="app__main">
        <Header />

        {feedbackMessage && (
          <div role="status" className="app__feedback app__feedback--success">
            {feedbackMessage}
          </div>
        )}

        {state.error && (
          <div role="alert" className="app__feedback app__feedback--error">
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
            {isDetailsVisible && (
              <TaskDetails
                task={state.selectedTask}
                isLoading={state.selectedTaskStatus === 'loading'}
                error={state.selectedTaskError}
                onClose={() => setIsDetailsVisible(false)}
              />
            )}

            <TaskStats tasks={state.tasks} />

            <TaskForm onAddTask={handleAddTask} />

            <TaskFilters currentFilter={filter} onFilterChange={setFilter} />

            <TaskList
              tasks={filteredTasks}
              totalTasksCount={state.total}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onSelectTask={handleSelectTask}
            />
            {totalPages > 1 && (
              <nav className="pagination" aria-label="Пагінація завдань">
                <button
                  type="button"
                  className="pagination__button"
                  onClick={handlePreviousPage}
                  disabled={state.status === 'loading' || state.skip === 0}
                >
                  Попередня
                </button>

                <span className="pagination__status">
                  Сторінка {currentPage} з {totalPages}
                </span>

                <button
                  type="button"
                  className="pagination__button"
                  onClick={handleNextPage}
                  disabled={state.status === 'loading' || state.skip + state.limit >= state.total}
                >
                  Наступна
                </button>
              </nav>
            )}
          </>
        )}
      </main>
    </div>
  );
}
