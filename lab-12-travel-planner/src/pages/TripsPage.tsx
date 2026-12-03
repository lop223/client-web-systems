import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { Button, StateFeedback } from "../components";
import { useDestinationsQuery } from "../features/destinations/useDestinationsQuery";
import { CreateTripModal } from "../features/trips/CreateTripModal";
import { TripCard } from "../features/trips/TripCard";
import {
  useDeleteTripMutation,
  useTripsQuery,
} from "../features/trips/useTripsQuery";

export default function TripsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const destinationQueryParam = searchParams.get("destination") ?? "";

  // Зберігаємо лише факт ручного відкриття кнопкою (без дублювання query-параметра)
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [deletingTripId, setDeletingTripId] = useState<string | null>(null);

  // Похідний стан (derived state): модалка відкрита, якщо її відкрили вручну АБО є ?destination= в URL
  const isCreateModalOpen = isManualModalOpen || Boolean(destinationQueryParam);

  const {
    data: trips = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useTripsQuery();
  const { data: destinations = [] } = useDestinationsQuery();
  const deleteTripMutation = useDeleteTripMutation();

  const destinationsById = useMemo(
    () => new Map(destinations.map((dest) => [dest.id, dest])),
    [destinations],
  );

  const handleCloseModal = () => {
    setIsManualModalOpen(false);
    if (destinationQueryParam) {
      const next = new URLSearchParams(searchParams);
      next.delete("destination");
      setSearchParams(next, { replace: true });
    }
  };

  const handleDeleteTrip = async (tripId: string) => {
    setDeletingTripId(tripId);
    try {
      await deleteTripMutation.mutateAsync(tripId);
    } finally {
      setDeletingTripId(null);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Мої подорожі</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Плануйте маршрути, задавайте дати та контролюйте бюджет активностей.
          </p>
        </div>

        <Button
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => setIsManualModalOpen(true)}
        >
          Нова подорож
        </Button>
      </div>

      {deleteTripMutation.isError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
        >
          Не вдалося видалити подорож:{" "}
          {deleteTripMutation.error instanceof Error
            ? deleteTripMutation.error.message
            : "невідома помилка"}
        </div>
      )}

      {isLoading && (
        <StateFeedback
          status="loading"
          title="Завантаження подорожей..."
          description="Отримуємо ваші заплановані маршрути."
        />
      )}

      {isError && (
        <StateFeedback
          status="error"
          title="Помилка завантаження подорожей"
          description={
            error instanceof Error ? error.message : "Спробуйте ще раз."
          }
          onRetry={() => void refetch()}
        />
      )}

      {!isLoading && !isError && trips.length === 0 && (
        <StateFeedback
          status="empty"
          title="У вас ще немає запланованих подорожей"
          description="Створіть перший маршрут або оберіть країну в каталозі."
          action={
            <Button
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => setIsManualModalOpen(true)}
            >
              Створити першу подорож
            </Button>
          }
        />
      )}

      {!isLoading && !isError && trips.length > 0 && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {trips.map((trip) => (
            <TripCard
              key={trip.id}
              trip={trip}
              destination={destinationsById.get(trip.destinationId)}
              isDeleting={deletingTripId === trip.id}
              onDelete={(id) => void handleDeleteTrip(id)}
            />
          ))}
        </div>
      )}

      <CreateTripModal
        isOpen={isCreateModalOpen}
        initialDestinationId={destinationQueryParam}
        onClose={handleCloseModal}
      />
    </section>
  );
}