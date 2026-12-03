import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  ExternalLink,
  Pencil,
  Trash2,
  Wallet,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  StateFeedback,
} from "../components";
import { useDestinationQuery } from "../features/destinations/useDestinationsQuery";
import { AddActivityForm } from "../features/trips/AddActivityForm";
import { EditTripModal } from "../features/trips/EditTripModal";
import type { Activity } from "../features/trips/types";
import { activityCategoryLabels } from "../features/trips/types";
import {
  useDeleteActivityMutation,
  useToggleActivityMutation,
} from "../features/trips/useActivityMutations";
import { useTripQuery } from "../features/trips/useTripsQuery";
import { WeatherForecastWidget } from "../features/weather/WeatherForecastWidget";
import {
  formatCurrency,
  formatDate,
  getTripDurationDays,
} from "../shared/lib/formatters";

export default function TripDetailPage() {
  const { tripId = "" } = useParams<{ tripId: string }>();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const {
    data: trip,
    isLoading,
    isError,
    error,
    refetch,
  } = useTripQuery(tripId);
  const { data: destination } = useDestinationQuery(trip?.destinationId);

  const toggleActivityMutation = useToggleActivityMutation(tripId);
  const deleteActivityMutation = useDeleteActivityMutation(tripId);

  const durationDays = trip
    ? getTripDurationDays(trip.startDate, trip.endDate)
    : 1;

  const { spentBudget, completedCount, groupedByDay } = useMemo(() => {
    if (!trip) {
      return {
        spentBudget: 0,
        completedCount: 0,
        groupedByDay: new Map<number, Activity[]>(),
      };
    }

    const spent = trip.activities.reduce((sum, item) => sum + item.cost, 0);
    const completed = trip.activities.filter((item) => item.isCompleted).length;
    const grouped = new Map<number, Activity[]>();

    for (const act of trip.activities) {
      const clampedDay = Math.min(Math.max(1, act.dayNumber), durationDays);
      const list = grouped.get(clampedDay) ?? [];
      list.push(act);
      grouped.set(clampedDay, list);
    }

    return {
      spentBudget: spent,
      completedCount: completed,
      groupedByDay: grouped,
    };
  }, [trip, durationDays]);

  const sortedDays = useMemo(
    () => Array.from(groupedByDay.keys()).sort((a, b) => a - b),
    [groupedByDay],
  );

  const remainingBudget = trip ? trip.totalBudget - spentBudget : 0;
  const isOverBudget = remainingBudget < 0;
  const budgetPercent =
    trip && trip.totalBudget > 0
      ? Math.min(100, Math.round((spentBudget / trip.totalBudget) * 100))
      : 0;

  return (
    <section className="space-y-6">
      <div>
        <Link to="/trips" className="inline-block">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            До списку подорожей
          </Button>
        </Link>
      </div>

      {isLoading && (
        <StateFeedback
          status="loading"
          title="Завантаження маршруту..."
          description="Отримуємо деталі вашої подорожі та список активностей."
        />
      )}

      {isError && (
        <StateFeedback
          status="error"
          title="Не вдалося завантажити подорож"
          description={
            error instanceof Error
              ? error.message
              : "Можливо, маршрут було видалено."
          }
          onRetry={() => void refetch()}
          action={
            <Link to="/trips">
              <Button variant="secondary" size="sm">
                Повернутися до подорожей
              </Button>
            </Link>
          }
        />
      )}

      {!isLoading && !isError && trip && (
        <>
          {/* Шапка подорожі */}
          <Card>
            <CardBody className="space-y-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="flex items-start gap-3">
                  {destination?.flagUrl && (
                    <img
                      src={destination.flagUrl}
                      alt={destination.name}
                      className="mt-1 h-10 w-14 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                    />
                  )}
                  <div>
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <Link
                        to={`/destinations/${trip.destinationId}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 hover:underline dark:text-sky-400"
                      >
                        <span>{destination?.name ?? trip.destinationId}</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                      <Badge variant="info">{durationDays} дн.</Badge>
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                      {trip.title}
                    </h1>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {formatDate(trip.startDate)} —{" "}
                        {formatDate(trip.endDate)}
                      </span>
                    </p>
                  </div>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Pencil className="h-4 w-4" />}
                  onClick={() => setIsEditModalOpen(true)}
                >
                  Редагувати
                </Button>
              </div>

              {trip.notes && (
                <p className="rounded-xl bg-slate-50 p-3.5 text-sm text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                  {trip.notes}
                </p>
              )}

              {/* Панель бюджету */}
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Wallet className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                    <span>Бюджет подорожі</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span>
                      Витрачено: <strong>{formatCurrency(spentBudget)}</strong>{" "}
                      з <strong>{formatCurrency(trip.totalBudget)}</strong> (
                      {budgetPercent}%)
                    </span>
                    {isOverBudget ? (
                      <Badge variant="danger">
                        Перевищено на{" "}
                        {formatCurrency(Math.abs(remainingBudget))}
                      </Badge>
                    ) : (
                      <Badge variant="success">
                        Залишок: {formatCurrency(remainingBudget)}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isOverBudget ? "bg-rose-500" : "bg-sky-500"
                    }`}
                    style={{ width: `${budgetPercent}%` }}
                  />
                </div>
                {isOverBudget && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>
                      Заплановані активності перевищують встановлений бюджет.
                    </span>
                  </p>
                )}
              </div>
            </CardBody>
          </Card>

          {(toggleActivityMutation.isError ||
            deleteActivityMutation.isError) && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
            >
              Помилка оновлення активності. Зміни відкочено.
            </div>
          )}

          {/* Основний конструктор: список активностей + Форма №2 */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">План по днях</h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Виконано: {completedCount} / {trip.activities.length}
                </span>
              </div>

              {trip.activities.length === 0 ? (
                <StateFeedback
                  status="empty"
                  title="Маршрут поки порожній"
                  description="Скористайтеся формою праворуч, щоб додати першу активність."
                />
              ) : (
                <div className="space-y-4">
                  {sortedDays.map((day) => {
                    const items = groupedByDay.get(day) ?? [];
                    const dayTotal = items.reduce(
                      (sum, item) => sum + item.cost,
                      0,
                    );

                    return (
                      <Card key={day}>
                        <CardHeader className="flex items-center justify-between py-3">
                          <h3 className="text-sm font-semibold">День {day}</h3>
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Разом за день: {formatCurrency(dayTotal)}
                          </span>
                        </CardHeader>
                        <CardBody className="divide-y divide-slate-100 p-0 dark:divide-slate-800">
                          {items.map((activity) => (
                            <div
                              key={activity.id}
                              className="flex items-center justify-between gap-3 px-5 py-3.5"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() =>
                                    toggleActivityMutation.mutate(activity.id)
                                  }
                                  aria-label={
                                    activity.isCompleted
                                      ? `Позначити "${activity.title}" як невиконану`
                                      : `Позначити "${activity.title}" як виконану`
                                  }
                                  aria-pressed={activity.isCompleted}
                                  className={`flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border transition-colors ${
                                    activity.isCompleted
                                      ? "border-emerald-500 bg-emerald-500 text-white"
                                      : "border-slate-300 bg-white hover:border-sky-500 dark:border-slate-600 dark:bg-slate-800"
                                  }`}
                                >
                                  {activity.isCompleted && (
                                    <Check className="h-3.5 w-3.5" />
                                  )}
                                </button>

                                <div className="min-w-0">
                                  <p
                                    className={`truncate text-sm font-medium ${
                                      activity.isCompleted
                                        ? "text-slate-400 line-through dark:text-slate-500"
                                        : "text-slate-900 dark:text-slate-100"
                                    }`}
                                  >
                                    {activity.title}
                                  </p>
                                  <div className="mt-0.5 flex items-center gap-2">
                                    <Badge variant="default">
                                      {
                                        activityCategoryLabels[
                                          activity.category
                                        ]
                                      }
                                    </Badge>
                                  </div>
                                </div>
                              </div>

                              <div className="flex shrink-0 items-center gap-3">
                                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                                  {activity.cost > 0
                                    ? formatCurrency(activity.cost)
                                    : "Безкоштовно"}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    deleteActivityMutation.mutate(activity.id)
                                  }
                                  aria-label={`Видалити активність ${activity.title}`}
                                  className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </CardBody>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-24">
                <AddActivityForm tripId={trip.id} durationDays={durationDays} />
              </div>
            </div>
          </div>

          {/* Прогноз погоди для країни подорожі (ланцюжок Dependent Queries) */}
          {destination && (
            <WeatherForecastWidget
              destinationId={destination.id}
              destinationName={destination.name}
              coordinates={destination.coordinates}
            />
          )}

          <EditTripModal
            trip={trip}
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
          />
        </>
      )}
    </section>
  );
}
