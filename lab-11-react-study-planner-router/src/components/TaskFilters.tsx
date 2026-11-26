import type { Priority, TaskFilter } from '../types/task';
import './TaskFilters.scss';

interface TaskFiltersProps {
  currentFilter: TaskFilter;
  currentPriority: Priority;
  onFilterChange: (filter: TaskFilter) => void;
  onPriorityChange: (priority: Priority) => void;
}

const TaskFilters = ({
  currentFilter,
  currentPriority,
  onFilterChange,
  onPriorityChange,
}: TaskFiltersProps) => {
  const filterButtons: { label: string; value: TaskFilter }[] = [
    { label: 'Всі', value: 'all' },
    { label: 'Виконані', value: 'completed' },
    { label: 'Не виконані', value: 'active' },
  ];

  return (
    <div className="filters">
      <div className="filters__group" role="group" aria-label="Фільтр за статусом">
        {filterButtons.map(({ label, value }) => {
          const isActive = currentFilter === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => onFilterChange(value)}
              className={`filters__button ${isActive ? 'filters__button--active' : ''}`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="filters__priority">
        <label htmlFor="priority-filter" className="filters__label">
          Пріоритет:
        </label>
        <select
          id="priority-filter"
          value={currentPriority}
          onChange={(event) => onPriorityChange(event.target.value as Priority)}
          className="filters__select"
        >
          <option value="all">Усі</option>
          <option value="low">Низький</option>
          <option value="medium">Середній</option>
          <option value="high">Високий</option>
        </select>
      </div>
    </div>
  );
};

export default TaskFilters;
