import { useMutation, useQueryClient } from "@tanstack/react-query";
import { tripKeys } from "./tripKeys";
import { TripRepository } from "./tripRepository";
import type { CreateActivityInput, Trip } from "./types";

export function useAddActivityMutation(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateActivityInput) =>
      TripRepository.addActivity(tripId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: tripKeys.detail(tripId) });
      void queryClient.invalidateQueries({ queryKey: tripKeys.list() });
    },
  });
}

export function useToggleActivityMutation(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (activityId: string) =>
      TripRepository.toggleActivity(tripId, activityId),
    onMutate: async (activityId) => {
      await queryClient.cancelQueries({ queryKey: tripKeys.detail(tripId) });
      const previousTrip = queryClient.getQueryData<Trip>(
        tripKeys.detail(tripId),
      );

      if (previousTrip) {
        queryClient.setQueryData<Trip>(tripKeys.detail(tripId), {
          ...previousTrip,
          activities: previousTrip.activities.map((item) =>
            item.id === activityId
              ? { ...item, isCompleted: !item.isCompleted }
              : item,
          ),
        });
      }

      return { previousTrip };
    },
    onError: (_err, _activityId, context) => {
      if (context?.previousTrip) {
        queryClient.setQueryData(tripKeys.detail(tripId), context.previousTrip);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: tripKeys.detail(tripId) });
      void queryClient.invalidateQueries({ queryKey: tripKeys.list() });
    },
  });
}

export function useDeleteActivityMutation(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (activityId: string) =>
      TripRepository.deleteActivity(tripId, activityId),
    onMutate: async (activityId) => {
      await queryClient.cancelQueries({ queryKey: tripKeys.detail(tripId) });
      const previousTrip = queryClient.getQueryData<Trip>(
        tripKeys.detail(tripId),
      );

      if (previousTrip) {
        queryClient.setQueryData<Trip>(tripKeys.detail(tripId), {
          ...previousTrip,
          activities: previousTrip.activities.filter(
            (item) => item.id !== activityId,
          ),
        });
      }

      return { previousTrip };
    },
    onError: (_err, _activityId, context) => {
      if (context?.previousTrip) {
        queryClient.setQueryData(tripKeys.detail(tripId), context.previousTrip);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: tripKeys.detail(tripId) });
      void queryClient.invalidateQueries({ queryKey: tripKeys.list() });
    },
  });
}
