import { RotateCcw, Search, X } from 'lucide-react';
import { Button } from '../../components';

export type DestinationSortOption = 'name-asc' | 'name-desc' | 'pop-desc' | 'pop-asc';

interface DestinationsFiltersProps {
  search: string;
  region: string;
  sort: DestinationSortOption;
  regions: string[];
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onRegionChange: (value: string) => void;
  onSortChange: (value: DestinationSortOption) => void;
  onReset: () => void;
}

const inputBaseClass =
  'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500';

export function DestinationsFilters({
  search,
  region,
  sort,
  regions,
  hasActiveFilters,
  onSearchChange,
  onRegionChange,
  onSortChange,
  onReset,
}: DestinationsFiltersProps) {
  return (
    <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
      <div className="relative lg:col-span-5">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Пошук за країною або столицею..."
          aria-label="Пошук напрямку"
          className={`${inputBaseClass} w-full pr-9 pl-9`}
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Очистити пошук"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="lg:col-span-3">
        <select
          value={region}
          onChange={(e) => onRegionChange(e.target.value)}
          aria-label="Фільтр за регіоном"
          className={`${inputBaseClass} w-full`}
        >
          <option value="all">Усі регіони</option>
          {regions.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="lg:col-span-3">
        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value as DestinationSortOption)}
          aria-label="Сортування"
          className={`${inputBaseClass} w-full`}
        >
          <option value="name-asc">Назва: А → Я</option>
          <option value="name-desc">Назва: Я → А</option>
          <option value="pop-desc">Населення: більше → менше</option>
          <option value="pop-asc">Населення: менше → більше</option>
        </select>
      </div>

      <div className="flex items-center lg:col-span-1 lg:justify-end">
        <Button
          variant="ghost"
          size="md"
          disabled={!hasActiveFilters}
          onClick={onReset}
          title="Скинути фільтри"
          aria-label="Скинути фільтри"
          className="w-full lg:w-auto"
        >
          <RotateCcw className="h-4 w-4" />
          <span className="lg:hidden">Скинути</span>
        </Button>
      </div>
    </div>
  );
}