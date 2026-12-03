import { ApiError } from "../../shared/api/httpClient";

import type {
  Activity,
  Trip,
  CreateTripInput,
  UpdateTripInput,
  CreateActivityInput,
} from "./types";

const STORAGE_KEY = "travel-planner:trips:v1";
const SIMULATED_DELAY_MS = 220;

const generateId = (): string => {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
};

const delay = (ms: number = SIMULATED_DELAY_MS): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

const readTripsFromStorage = (): Trip[] => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Trip[]) : [];
  } catch {
    return [];
  }
};

const writeTripsToStorage = (trips: Trip[]): void => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
};

export const TripRepository = {
  async getAll(): Promise<Trip[]> {
    await delay();
    return readTripsFromStorage().sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  },

  async getById(tripId: string): Promise<Trip> {
    await delay();
    const trip = readTripsFromStorage().find((trip) => trip.id === tripId);
    if (!trip) {
      throw new ApiError(404, "Подорож не знайдено.");
    }
    return trip;
  },

  async createTrip(input: CreateTripInput): Promise<Trip> {
    delay();
    const trips = readTripsFromStorage();

    const newTrip: Trip = {
      id: generateId(),
      title: input.title,
      destinationId: input.destinationId,
      startDate: input.startDate,
      endDate: input.endDate,
      totalBudget: input.totalBudget,
      notes: input.notes ?? "",
      activities: [],
      createdAt: new Date().toISOString(),
    };

    writeTripsToStorage([...trips, newTrip]);
    return newTrip;
  },

  async updateTrip(tripId: string, input: UpdateTripInput): Promise<Trip> {
    await delay();
    const trips = readTripsFromStorage();
    const index = trips.findIndex((item) => item.id === tripId);
    if (index === -1) {
      throw new ApiError(404, "Подорож не знайдено");
    }

    const updated: Trip = {
      ...trips[index],
      title: input.title.trim(),
      startDate: input.startDate,
      endDate: input.endDate,
      totalBudget: input.totalBudget,
      notes: input.notes?.trim() ?? "",
    };

    const nextTrips = [...trips];
    nextTrips[index] = updated;
    writeTripsToStorage(nextTrips);
    return updated;
  },

  async deleteTrip(tripId: string): Promise<void> {
    await delay();
    const trips = readTripsFromStorage();
    const filtered = trips.filter((item) => item.id !== tripId);
    if (filtered.length === trips.length) {
      throw new ApiError(404, "Подорож не знайдено");
    }
    writeTripsToStorage(filtered);
  },

  async addActivity(
    tripId: string,
    input: CreateActivityInput,
  ): Promise<Activity> {
    await delay();
    const trips = readTripsFromStorage();
    const index = trips.findIndex((item) => item.id === tripId);
    if (index === -1) {
      throw new ApiError(404, "Подорож не знайдено");
    }

    const newActivity: Activity = {
      id: generateId(),
      tripId,
      dayNumber: input.dayNumber,
      title: input.title.trim(),
      category: input.category,
      cost: input.cost,
      isCompleted: false,
    };

    const updatedTrip: Trip = {
      ...trips[index],
      activities: [...trips[index].activities, newActivity],
    };

    const nextTrips = [...trips];
    nextTrips[index] = updatedTrip;
    writeTripsToStorage(nextTrips);
    return newActivity;
  },

  async toggleActivity(tripId: string, activityId: string): Promise<Trip> {
    await delay(150);
    const trips = readTripsFromStorage();
    const index = trips.findIndex((item) => item.id === tripId);
    if (index === -1) {
      throw new ApiError(404, "Подорож не знайдено");
    }

    const updatedTrip: Trip = {
      ...trips[index],
      activities: trips[index].activities.map((act) =>
        act.id === activityId ? { ...act, isCompleted: !act.isCompleted } : act,
      ),
    };

    const nextTrips = [...trips];
    nextTrips[index] = updatedTrip;
    writeTripsToStorage(nextTrips);
    return updatedTrip;
  },

  async deleteActivity(tripId: string, activityId: string): Promise<Trip> {
    await delay(150);
    const trips = readTripsFromStorage();
    const index = trips.findIndex((item) => item.id === tripId);
    if (index === -1) {
      throw new ApiError(404, "Подорож не знайдено");
    }

    const updatedTrip: Trip = {
      ...trips[index],
      activities: trips[index].activities.filter(
        (act) => act.id !== activityId,
      ),
    };

    const nextTrips = [...trips];
    nextTrips[index] = updatedTrip;
    writeTripsToStorage(nextTrips);
    return updatedTrip;
  },
};
