export type ActivityCategories =
  | "transport"
  | "hotel"
  | "excursion"
  | "food"
  | "other";

export interface Activity {
  id: string;
  tripId: string;
  dayNumber: number;
  title: string;
  category: ActivityCategories;
  cost: number;
  isCompleted: boolean;
}

export interface Trip {
  id: string;
  destinationId: string;
  title: string;
  startDate: string;
  endDate: string;
  totalBudget: number;
  notes: string;
  activities: Array<Activity>;
  createdAt: string;
}

export interface CreateTripInput {
  destinationId: string;
  title: string;
  startDate: string;
  endDate: string;
  totalBudget: number;
  notes?: string;
}

export interface UpdateTripInput {
  destinationId: string;
  title: string;
  startDate: string;
  endDate: string;
  totalBudget: number;
  notes?: string;
}

export interface CreateActivityInput {
  dayNumber: number;
  title: string;
  category: ActivityCategories;
  cost: number;
}
