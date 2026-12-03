import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Button, Pagination, StateFeedback } from "../components";
import { DestinationCard } from "../features/destinations/DestinationCard";
import {
  DestinationsFilters,
  type DestinationSortOption,
} from "../features/destinations/DestinationsFilter";
import {
  useDestinationsQuery,
  usePrefetchDestination,
} from "../features/destinations/useDestinationsQuery";

const ITEMS_PER_PAGE = 12;
const VALID_SORTS: DestinationSortOption[] = [
  "name-asc",
  "name-desc",
  "pop-desc",
  "pop-asc",
];

export default function DestinationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    data: destinations = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useDestinationsQuery();
  const prefetchDestination = usePrefetchDestination();

  // Читання параметрів стану з URL query params
  const search = searchParams.get("q") ?? "";
  const region = searchParams.get("region") ?? "all";
  const rawSort = searchParams.get("sort") as DestinationSortOption | null;
  const sort: DestinationSortOption =
    rawSort && VALID_SORTS.includes(rawSort) ? rawSort : "name-asc";
  const rawPage = Number(searchParams.get("page") ?? "1");
  const requestedPage =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const updateParams = (
    updates: Record<string, string | null>,
    resetPage = true,
  ) => {
    const next = new URLSearchParams(searchParams);

    Object.entries(updates).forEach(([key, value]) => {
      if (
        !value ||
        value === "all" ||
        (key === "sort" && value === "name-asc")
      ) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    });

    if (resetPage) {
      next.delete("page");
    }

    setSearchParams(next, { replace: true });
  };

  const regions = useMemo(() => {
    const unique = new Set(
      destinations.map((item) => item.region).filter(Boolean),
    );
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [destinations]);

  const filteredAndSorted = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = destinations.filter((item) => {
      const matchesRegion = region === "all" || item.region === region;
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.capital.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query);

      return matchesRegion && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      switch (sort) {
        case "name-desc":
          return b.name.localeCompare(a.name);
        case "pop-desc":
          return b.population - a.population;
        case "pop-asc":
          return a.population - b.population;
        case "name-asc":
        default:
          return a.name.localeCompare(b.name);
      }
    });
  }, [destinations, search, region, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE),
  );
  const currentPage = Math.min(requestedPage, totalPages);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAndSorted.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredAndSorted, currentPage]);

  const hasActiveFilters =
    Boolean(search.trim()) || region !== "all" || sort !== "name-asc";

  const handleResetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const handlePageChange = (page: number) => {
    updateParams({ page: page <= 1 ? null : String(page) }, false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Каталог напрямків
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Оберіть країну для перегляду детальної інформації, прогнозу погоди
            та планування.
          </p>
        </div>

        {!isLoading && !isError && (
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Знайдено напрямків:{" "}
            <span className="text-slate-900 dark:text-slate-100">
              {filteredAndSorted.length}
            </span>
          </p>
        )}
      </div>

      <DestinationsFilters
        search={search}
        region={region}
        sort={sort}
        regions={regions}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={(val) => updateParams({ q: val || null })}
        onRegionChange={(val) => updateParams({ region: val })}
        onSortChange={(val) => updateParams({ sort: val })}
        onReset={handleResetFilters}
      />

      {isLoading && (
        <StateFeedback
          status="loading"
          title="Завантаження напрямків..."
          description="Отримуємо актуальний список країн із зовнішнього API."
        />
      )}

      {isError && (
        <StateFeedback
          status="error"
          title="Помилка завантаження каталогу"
          description={
            error instanceof Error ? error.message : "Не вдалося отримати дані."
          }
          onRetry={() => void refetch()}
        />
      )}

      {!isLoading && !isError && filteredAndSorted.length === 0 && (
        <StateFeedback
          status="empty"
          title="За вашим запитом нічого не знайдено"
          description="Спробуйте змінити пошуковий запит або скинути фільтри."
          action={
            hasActiveFilters ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleResetFilters}
              >
                Скинути фільтри
              </Button>
            ) : undefined
          }
        />
      )}

      {!isLoading && !isError && paginatedItems.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedItems.map((destination) => (
              <DestinationCard
                key={destination.id}
                destination={destination}
                onPrefetch={prefetchDestination}
              />
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </section>
  );
}
