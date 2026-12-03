import { useQuery, useQueryClient } from "@tanstack/react-query";
import { destinationKeys } from "./destinationKeys";
import { destinationRepository } from "./destinationRepository";

export function useDestinationsQuery() {
  return useQuery({
    queryKey: destinationKeys.list(),
    queryFn: () => destinationRepository.getAll(),
    staleTime: 1000 * 60 * 30,
  });
}

export function useDestinationQuery(code: string | undefined) {
  const normalizedCode = (code ?? "").trim().toUpperCase();

  return useQuery({
    queryKey: destinationKeys.detail(normalizedCode),
    queryFn: () => destinationRepository.getByCode(normalizedCode),
    enabled: Boolean(normalizedCode),
    staleTime: 1000 * 60 * 30,
  });
}

export function usePrefetchDestination() {
  const queryClient = useQueryClient();

  return (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return;

    void queryClient.prefetchQuery({
      queryKey: destinationKeys.detail(normalized),
      queryFn: () => destinationRepository.getByCode(normalized),
      staleTime: 1000 * 60 * 30,
    });
  };
}
