import { useEffect, useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button, Modal } from "../../components";
import { useDestinationsQuery } from "../destinations/useDestinationsQuery";
import { createTripSchema, type CreateTripFormValues } from "./tripSchema";
import { useCreateTripMutation } from "./useTripsQuery";

interface CreateTripModalProps {
  isOpen: boolean;
  initialDestinationId?: string;
  onClose: () => void;
}

function getDefaultDates() {
  const start = new Date();
  start.setDate(start.getDate() + 7);
  const end = new Date(start);
  end.setDate(end.getDate() + 5);

  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };
}

const fieldClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";

export function CreateTripModal({
  isOpen,
  initialDestinationId = "",
  onClose,
}: CreateTripModalProps) {
  const { data: destinations = [], isLoading: isDestinationsLoading } =
    useDestinationsQuery();
  const createTripMutation = useCreateTripMutation();

  const sortedDestinations = useMemo(
    () => [...destinations].sort((a, b) => a.name.localeCompare(b.name)),
    [destinations],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateTripFormValues>({
    resolver: zodResolver(createTripSchema),
    defaultValues: {
      title: "",
      destinationId: initialDestinationId.toUpperCase(),
      ...getDefaultDates(),
      totalBudget: 1200,
      notes: "",
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    createTripMutation.reset();
    reset({
      title: "",
      destinationId: initialDestinationId.toUpperCase(),
      ...getDefaultDates(),
      totalBudget: 1200,
      notes: "",
    });
  }, [isOpen, initialDestinationId, reset]);

  const onSubmit = async (values: CreateTripFormValues) => {
    try {
      await createTripMutation.mutateAsync({
        title: values.title,
        destinationId: values.destinationId,
        startDate: values.startDate,
        endDate: values.endDate,
        totalBudget: values.totalBudget,
        notes: values.notes,
      });
      onClose();
    } catch {
      // Помилка відображається через createTripMutation.isError
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Створити нову подорож">
      <form
        onSubmit={(e) => void handleSubmit(onSubmit)(e)}
        className="space-y-4"
        noValidate
      >
        <div>
          <label
            htmlFor="trip-title"
            className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Назва подорожі *
          </label>
          <input
            id="trip-title"
            type="text"
            placeholder="Наприклад: Вікенд у Римі"
            aria-invalid={Boolean(errors.title)}
            className={fieldClass}
            {...register("title")}
          />
          {errors.title && (
            <p
              role="alert"
              className="mt-1 text-xs text-rose-600 dark:text-rose-400"
            >
              {errors.title.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="trip-destination"
            className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Країна призначення *
          </label>
          <select
            id="trip-destination"
            disabled={isDestinationsLoading}
            aria-invalid={Boolean(errors.destinationId)}
            className={fieldClass}
            {...register("destinationId")}
          >
            <option value="">
              {isDestinationsLoading
                ? "Завантаження країн..."
                : "Оберіть країну"}
            </option>
            {sortedDestinations.map((dest) => (
              <option key={dest.id} value={dest.id}>
                {dest.name} ({dest.id})
              </option>
            ))}
          </select>
          {errors.destinationId && (
            <p
              role="alert"
              className="mt-1 text-xs text-rose-600 dark:text-rose-400"
            >
              {errors.destinationId.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="trip-start"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Дата початку *
            </label>
            <input
              id="trip-start"
              type="date"
              aria-invalid={Boolean(errors.startDate)}
              className={fieldClass}
              {...register("startDate")}
            />
            {errors.startDate && (
              <p
                role="alert"
                className="mt-1 text-xs text-rose-600 dark:text-rose-400"
              >
                {errors.startDate.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="trip-end"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Дата завершення *
            </label>
            <input
              id="trip-end"
              type="date"
              aria-invalid={Boolean(errors.endDate)}
              className={fieldClass}
              {...register("endDate")}
            />
            {errors.endDate && (
              <p
                role="alert"
                className="mt-1 text-xs text-rose-600 dark:text-rose-400"
              >
                {errors.endDate.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="trip-budget"
            className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Плановий бюджет (USD) *
          </label>
          <input
            id="trip-budget"
            type="number"
            min={1}
            step="10"
            aria-invalid={Boolean(errors.totalBudget)}
            className={fieldClass}
            {...register("totalBudget", { valueAsNumber: true })}
          />
          {errors.totalBudget && (
            <p
              role="alert"
              className="mt-1 text-xs text-rose-600 dark:text-rose-400"
            >
              {errors.totalBudget.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="trip-notes"
            className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Нотатки
          </label>
          <textarea
            id="trip-notes"
            rows={2}
            placeholder="Ідеї, побажання, бронювання..."
            aria-invalid={Boolean(errors.notes)}
            className={fieldClass}
            {...register("notes")}
          />
          {errors.notes && (
            <p
              role="alert"
              className="mt-1 text-xs text-rose-600 dark:text-rose-400"
            >
              {errors.notes.message}
            </p>
          )}
        </div>

        {createTripMutation.isError && (
          <div
            role="alert"
            className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
          >
            {createTripMutation.error instanceof Error
              ? createTripMutation.error.message
              : "Не вдалося створити подорож"}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={createTripMutation.isPending}
          >
            Скасувати
          </Button>
          <Button type="submit" isLoading={createTripMutation.isPending}>
            Створити подорож
          </Button>
        </div>
      </form>
    </Modal>
  );
}
