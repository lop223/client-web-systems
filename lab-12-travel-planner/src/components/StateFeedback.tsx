import type { ReactNode } from "react";
import { AlertCircle, Inbox, Loader2, RotateCcw } from "lucide-react";
import { Button } from "./Button";

type FeedbackStatus = "loading" | "error" | "empty";

interface StateFeedbackProps {
  status: FeedbackStatus;
  title?: string;
  description?: string;
  onRetry?: () => void;
  action?: ReactNode;
}

const defaultMessages: Record<
  FeedbackStatus,
  { title: string; description: string }
> = {
  loading: {
    title: "Завантаження даних...",
    description: "Будь ласка, зачекайте кілька секунд.",
  },
  error: {
    title: "Не вдалося завантажити дані",
    description: "Перевірте підключення до мережі або спробуйте ще раз.",
  },
  empty: {
    title: "Нічого не знайдено",
    description: "Спробуйте змінити параметри пошуку або додати нові записи.",
  },
};

export function StateFeedback({
  status,
  title,
  description,
  onRetry,
  action,
}: StateFeedbackProps) {
  const resolvedTitle = title ?? defaultMessages[status].title;
  const resolvedDescription =
    description ?? defaultMessages[status].description;

  return (
    <div
      role={status === "error" ? "alert" : "status"}
      className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/40"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
        {status === "loading" && (
          <Loader2 className="h-6 w-6 animate-spin text-sky-600 dark:text-sky-400" />
        )}
        {status === "error" && (
          <AlertCircle className="h-6 w-6 text-rose-600 dark:text-rose-400" />
        )}
        {status === "empty" && (
          <Inbox className="h-6 w-6 text-slate-500 dark:text-slate-400" />
        )}
      </div>

      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        {resolvedTitle}
      </h3>
      <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
        {resolvedDescription}
      </p>

      {(onRetry || action) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {onRetry && status === "error" && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RotateCcw className="h-4 w-4" />}
              onClick={onRetry}
            >
              Спробувати ще раз
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}
