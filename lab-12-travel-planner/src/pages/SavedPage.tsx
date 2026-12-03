import { useMemo } from "react";
import { Link } from "react-router-dom";
import { CalendarPlus, Compass, Trash2 } from "lucide-react";
import { Button, StateFeedback } from "../components";
import { DestinationCard } from "../features/destinations/DestinationCard";
import {
  useDestinationsQuery,
  usePrefetchDestination,
} from "../features/destinations/useDestinationsQuery";
import { SaveDestinationButton } from "../features/saved/SaveDestinationButton";
import { useWishlistStore } from "../features/saved/useWishlistStore";
import { formatDate } from "../shared/lib/formatters";

export default function SavedPage() {
  const savedItems = useWishlistStore((state) => state.items);
  const clearAll = useWishlistStore((state) => state.clearAll);
  const prefetchDestination = usePrefetchDestination();

  const {
    data: destinations = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useDestinationsQuery();

  const resolvedSaved = useMemo(() => {
    const byId = new Map(destinations.map((dest) => [dest.id, dest]));
    return savedItems
      .map((entry) => {
        const destination = byId.get(entry.destinationId);
        return destination ? { destination, addedAt: entry.addedAt } : null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [destinations, savedItems]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Збережені місця</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Ваш список бажаних напрямків (Wishlist), синхронізований з
            localStorage.
          </p>
        </div>

        {savedItems.length > 0 && (
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Trash2 className="h-4 w-4" />}
            onClick={clearAll}
          >
            Очистити список ({savedItems.length})
          </Button>
        )}
      </div>

      {savedItems.length === 0 && (
        <StateFeedback
          status="empty"
          title="У вас ще немає збережених напрямків"
          description="Додайте цікаві країни в каталозі, щоб повернутися до них пізніше або спланувати подорож."
          action={
            <Link to="/destinations">
              <Button size="sm" leftIcon={<Compass className="h-4 w-4" />}>
                Перейти до каталогу
              </Button>
            </Link>
          }
        />
      )}

      {savedItems.length > 0 && isLoading && (
        <StateFeedback
          status="loading"
          title="Завантаження збережених напрямків..."
          description="Підтягуємо актуальну інформацію про обрані країни."
        />
      )}

      {savedItems.length > 0 && isError && (
        <StateFeedback
          status="error"
          title="Не вдалося завантажити дані країн"
          description={
            error instanceof Error ? error.message : "Сталася помилка."
          }
          onRetry={() => void refetch()}
        />
      )}

      {savedItems.length > 0 &&
        !isLoading &&
        !isError &&
        resolvedSaved.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {resolvedSaved.map(({ destination, addedAt }) => (
              <div key={destination.id} className="flex flex-col gap-2">
                <DestinationCard
                  destination={destination}
                  onPrefetch={prefetchDestination}
                  actionSlot={
                    <div className="flex items-center gap-1">
                      <Link
                        to={`/trips?destination=${destination.id}`}
                        title="Спланувати подорож"
                        aria-label={`Спланувати подорож до ${destination.name}`}
                        className="rounded-lg p-2 text-sky-600 transition-colors hover:bg-sky-50 dark:text-sky-400 dark:hover:bg-sky-950/50"
                      >
                        <CalendarPlus className="h-4 w-4" />
                      </Link>
                      <SaveDestinationButton destinationId={destination.id} />
                    </div>
                  }
                />
                <p className="px-1 text-[11px] text-slate-400">
                  Додано: {formatDate(addedAt)}
                </p>
              </div>
            ))}
          </div>
        )}
    </section>
  );
}
