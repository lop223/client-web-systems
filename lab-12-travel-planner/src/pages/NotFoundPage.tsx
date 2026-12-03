import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "../components";

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <Compass className="mb-4 h-12 w-12 text-sky-600 dark:text-sky-400" />
      <h1 className="text-3xl font-bold">404 — Сторінку не знайдено</h1>
      <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
        Схоже, ви звернули не на той маршрут. Поверніться до каталогу напрямків.
      </p>
      <Link to="/destinations" className="mt-6">
        <Button>На головну</Button>
      </Link>
    </div>
  );
}
