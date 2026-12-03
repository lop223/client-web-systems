import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button, Card, CardBody, CardHeader } from "../../components";
import {
  getCreateActivitySchema,
  type CreateActivityFormValues,
} from "./tripSchema";
import { useAddActivityMutation } from "./useActivityMutations";

interface AddActivityFormProps {
  tripId: string;
  durationDays: number;
}

const fieldClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";

const activityCategoryLabels = {
  excursion: "Екскурсія",
  transport: "Транспорт",
  accommodation: "Проживання",
  food: "Харчування",
} as const;

export function AddActivityForm({
  tripId,
  durationDays,
}: AddActivityFormProps) {
  const addActivityMutation = useAddActivityMutation(tripId);

  const schema = useMemo(
    () => getCreateActivitySchema(durationDays),
    [durationDays],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateActivityFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      dayNumber: 1,
      category: "excursion",
      cost: 0,
    },
  });

  const onSubmit = async (values: CreateActivityFormValues) => {
    try {
      await addActivityMutation.mutateAsync(values);
      reset({
        title: "",
        dayNumber: values.dayNumber,
        category: values.category,
        cost: 0,
      });
    } catch {
      // Помилка відображається нижче через addActivityMutation.isError
    }
  };

  return (
    <Card>
      <CardHeader>
        <h2 className="text-base font-semibold">Додати активність</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Сплануйте переліт, бронювання чи екскурсію по днях.
        </p>
      </CardHeader>

      <CardBody>
        <form
          onSubmit={(e) => void handleSubmit(onSubmit)(e)}
          className="space-y-4"
          noValidate
        >
          <div>
            <label
              htmlFor="activity-title"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Назва активності *
            </label>
            <input
              id="activity-title"
              type="text"
              placeholder="Наприклад: Екскурсія в Колізей"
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="activity-day"
                className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                День маршруту *
              </label>
              <select
                id="activity-day"
                aria-invalid={Boolean(errors.dayNumber)}
                className={fieldClass}
                {...register("dayNumber", { valueAsNumber: true })}
              >
                {Array.from({ length: durationDays }, (_, i) => i + 1).map(
                  (day) => (
                    <option key={day} value={day}>
                      День {day}
                    </option>
                  ),
                )}
              </select>
              {errors.dayNumber && (
                <p
                  role="alert"
                  className="mt-1 text-xs text-rose-600 dark:text-rose-400"
                >
                  {errors.dayNumber.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="activity-cost"
                className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Вартість (USD) *
              </label>
              <input
                id="activity-cost"
                type="number"
                min={0}
                step="1"
                aria-invalid={Boolean(errors.cost)}
                className={fieldClass}
                {...register("cost", { valueAsNumber: true })}
              />
              {errors.cost && (
                <p
                  role="alert"
                  className="mt-1 text-xs text-rose-600 dark:text-rose-400"
                >
                  {errors.cost.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="activity-category"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Категорія *
            </label>
            <select
              id="activity-category"
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? "activity-category-error" : undefined}
              className={fieldClass}
              {...register("category")}
            >
              {Object.entries(activityCategoryLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            {errors.category && (
              <p
                id="activity-category-error"
                role="alert"
                className="mt-1 text-xs text-rose-600 dark:text-rose-400"
              >
                {errors.category.message}
              </p>
            )}
          </div>

          {addActivityMutation.isError && (
            <div
              role="alert"
              className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
            >
              {addActivityMutation.error instanceof Error
                ? addActivityMutation.error.message
                : "Не вдалося додати активність"}
            </div>
          )}

          <Button
            type="submit"
            className="w-full"
            isLoading={addActivityMutation.isPending}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Додати в маршрут
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}
