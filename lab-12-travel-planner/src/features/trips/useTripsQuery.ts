import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tripKeys } from './tripKeys';
import { TripRepository } from './tripRepository';
import type { CreateTripInput, UpdateTripInput } from './types';

export function useTripsQuery() {
  return useQuery({
    queryKey: tripKeys.list(),
    queryFn: () => TripRepository.getAll(),
  });
}

export function useTripQuery(tripId: string | undefined) {
  const id = (tripId ?? '').trim();

  return useQuery({
    queryKey: tripKeys.detail(id),
    queryFn: () => TripRepository.getById(id),
    enabled: Boolean(id),
  });
}

export function useCreateTripMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateTripInput) => TripRepository.createTrip(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: tripKeys.list() });
    },
  });
}

export function useUpdateTripMutation(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateTripInput) => TripRepository.updateTrip(tripId, input),
    onSuccess: (updatedTrip) => {
      queryClient.setQueryData(tripKeys.detail(tripId), updatedTrip);
      void queryClient.invalidateQueries({ queryKey: tripKeys.list() });
    },
  });
}

export function useDeleteTripMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (tripId: string) => TripRepository.deleteTrip(tripId),
    onSuccess: (_, deletedId) => {
      queryClient.removeQueries({ queryKey: tripKeys.detail(deletedId) });
      void queryClient.invalidateQueries({ queryKey: tripKeys.list() });
    },
  });
}