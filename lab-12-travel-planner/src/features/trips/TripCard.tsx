import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Trash2,
  Wallet,
} from "lucide-react";
import { Badge, Button, Card, CardBody } from "../../components";
import {
  formatCurrency,
  formatDate,
  getTripDurationDays,
} from "../../shared/lib/formatters";
import type { Destination } from "../destinations/types";
import type { Trip } from "./types";

interface TripCardProps {
  trip: Trip;
  destination?: Destination;
  isDeleting: boolean;
  onDelete: (tripId: string) => void;
}

export function TripCard({
  trip,
  destination,
  isDeleting,
  onDelete,
}: TripCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const durationDays = getTripDurationDays(trip.startDate, trip.endDate);
  const spentBudget = trip.activities.reduce((sum, item) => sum + item.cost, 0);
  const completedCount = trip.activities.filter(
    (item) => item.isCompleted,
  ).length;
  const budgetRatio =
    trip.totalBudget > 0
      ? Math.min(100, (spentBudget / trip.totalBudget) * 100)
      : 0;
  const isOverBudget = spentBudget > trip.totalBudget;

  return (
    <Card hoverable className="flex flex-col justify-between">
      <CardBody className="flex flex-1 flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {destination?.flagUrl ? (
                <img
                  src={destination.flagUrl}
                  alt={destination.name}
                  className="h-7 w-10 rounded border border-slate-200 object-cover dark:border-slate-700"
                />
              ) : (
                <span className="flex h-7 w-10 items-center justify-center rounded bg-slate-100 font-mono text-xs dark:bg-slate-800">
                  {trip.destinationId}
                </span>
              )}
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {destination?.name ?? trip.destinationId}
                </p>
                <Link
                  to={`/trips/${trip.id}`}
                  className="text-lg font-semibold text-slate-900 transition-colors hover:text-sky-600 dark:text-slate-100 dark:hover:text-sky-400"
                >
                  {trip.title}
                </Link>
              </div>
            </div>

            <Badge variant="info">{durationDays} дн.</Badge>
          </div>

          <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
            <p className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <span>
                {formatDate(trip.startDate)} — {formatDate(trip.endDate)}
              </span>
            </p>
            <p className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-slate-400" />
              <span>
                Активності: {completedCount} / {trip.activities.length} виконано
              </span>
            </p>
          </div>

          {/* Прогрес бюджету */}
          <div className="space-y-1.5 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                <Wallet className="h-3.5 w-3.5" />
                Бюджет
              </span>
              <span
                className={`font-semibold ${
                  isOverBudget
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-slate-800 dark:text-slate-200"
                }`}
              >
                {formatCurrency(spentBudget)} /{" "}
                {formatCurrency(trip.totalBudget)}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className={`h-full rounded-full transition-all ${
                  isOverBudget ? "bg-rose-500" : "bg-sky-500"
                }`}
                style={{ width: `${budgetRatio}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
          <Link to={`/trips/${trip.id}`}>
            <Button variant="ghost" size="sm">
              <span>Конструктор</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>

          {!confirmDelete ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmDelete(true)}
              aria-label={`Видалити подорож ${trip.title}`}
              className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          ) : (
            <div className="flex items-center gap-1.5">
              <Button
                variant="danger"
                size="sm"
                isLoading={isDeleting}
                onClick={() => onDelete(trip.id)}
              >
                Підтвердити
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={isDeleting}
                onClick={() => setConfirmDelete(false)}
              >
                Ні
              </Button>
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  );
}
