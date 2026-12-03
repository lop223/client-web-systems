import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button, Modal } from "../../components";
import { updateTripSchema, type UpdateTripFormValues } from "./tripSchema";
import type { Trip } from "./types";
import { useUpdateTripMutation } from "./useTripsQuery";

interface EditTripModalProps {
  trip: Trip;
  isOpen: boolean;
  onClose: () => void;
}

const fieldClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";

export function EditTripModal({ trip, isOpen, onClose }: EditTripModalProps) {
  const updateMutation = useUpdateTripMutation(trip.id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateTripFormValues>({
    resolver: zodResolver(updateTripSchema),
    defaultValues: {
      title: trip.title,
      startDate: trip.startDate,
      endDate: trip.endDate,
      totalBudget: trip.totalBudget,
      notes: trip.notes,
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    updateMutation.reset();
    reset({
      title: trip.title,
      startDate: trip.startDate,
      endDate: trip.endDate,
      totalBudget: trip.totalBudget,
      notes: trip.notes,
    });
  }, [isOpen, trip, reset]);

 const onSubmit = async (values: UpdateTripFormValues) => {
    try {
      await updateMutation.mutateAsync({
        ...values,
        destinationId: trip.destinationId,
      });
      onClose();
    } catch {
      // Помилка відображається через updateMutation.isError
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Редагувати подорож">
      <form
        onSubmit={(e) => void handleSubmit(onSubmit)(e)}
        className="space-y-4"
        noValidate
      >
        <div>
          <label
            htmlFor="edit-title"
            className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Назва подорожі *
          </label>
          <input
            id="edit-title"
            type="text"
            className={fieldClass}
            aria-invalid={Boolean(errors.title)}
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="edit-start"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Дата початку *
            </label>
            <input
              id="edit-start"
              type="date"
              className={fieldClass}
              aria-invalid={Boolean(errors.startDate)}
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
              htmlFor="edit-end"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Дата завершення *
            </label>
            <input
              id="edit-end"
              type="date"
              className={fieldClass}
              aria-invalid={Boolean(errors.endDate)}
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
            htmlFor="edit-budget"
            className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Плановий бюджет (USD) *
          </label>
          <input
            id="edit-budget"
            type="number"
            min={1}
            step="10"
            className={fieldClass}
            aria-invalid={Boolean(errors.totalBudget)}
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
            htmlFor="edit-notes"
            className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Нотатки
          </label>
          <textarea
            id="edit-notes"
            rows={3}
            className={fieldClass}
            aria-invalid={Boolean(errors.notes)}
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

        {updateMutation.isError && (
          <div
            role="alert"
            className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
          >
            {updateMutation.error instanceof Error
              ? updateMutation.error.message
              : "Не вдалося оновити подорож"}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={updateMutation.isPending}
          >
            Скасувати
          </Button>
          <Button type="submit" isLoading={updateMutation.isPending}>
            Зберегти зміни
          </Button>
        </div>
      </form>
    </Modal>
  );
}
