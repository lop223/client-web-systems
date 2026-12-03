import { useEffect } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Bookmark, Compass, Map, Moon, Plane, Sun } from 'lucide-react';
import { useWishlistStore } from '../features/saved/useWishlistStore';
import { usePreferencesStore } from '../shared/store/usePreferencesStore';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
  }`;

export function AppLayout() {
  const theme = usePreferencesStore((state) => state.theme);
  const toggleTheme = usePreferencesStore((state) => state.toggleTheme);
  const savedCount = useWishlistStore((state) => state.items.length);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const isDark = theme === 'dark';

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <NavLink
            to="/destinations"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 dark:text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600 text-white">
              <Plane className="h-5 w-5" />
            </span>
            <span>TravelPlanner</span>
          </NavLink>

          <nav aria-label="Головна навігація" className="flex items-center gap-1 sm:gap-2">
            <NavLink to="/destinations" className={navLinkClass}>
              <Compass className="h-4 w-4" />
              <span className="hidden sm:inline">Напрямки</span>
            </NavLink>

            <NavLink to="/saved" className={navLinkClass}>
              <Bookmark className="h-4 w-4" />
              <span className="hidden sm:inline">Збережені</span>
              {savedCount > 0 && (
                <span className="rounded-full bg-sky-600 px-1.5 py-0.2 text-[11px] font-semibold text-white dark:bg-sky-500">
                  {savedCount}
                </span>
              )}
            </NavLink>

            <NavLink to="/trips" className={navLinkClass}>
              <Map className="h-4 w-4" />
              <span className="hidden sm:inline">Подорожі</span>
            </NavLink>
          </nav>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'}
            className="cursor-pointer rounded-lg border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        Travel Planner SPA · React 19 + TanStack Query + Zustand + TypeScript
      </footer>
    </div>
  );
}