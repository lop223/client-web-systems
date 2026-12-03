import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "./AppLayout";
import { StateFeedback } from "../components";

const DestinationsPage = lazy(() => import("../pages/DestinationsPage"));
const DestinationDetailPage = lazy(
  () => import("../pages/DestinationDetailPage"),
);
const SavedPage = lazy(() => import("../pages/SavedPage"));
const TripsPage = lazy(() => import("../pages/TripsPage"));
const TripDetailPage = lazy(() => import("../pages/TripDetailPage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));

function withSuspense(node: ReactNode) {
  return (
    <Suspense
      fallback={
        <StateFeedback status="loading" title="Завантаження сторінки..." />
      }
    >
      {node}
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/destinations" replace />,
      },
      {
        path: "destinations",
        element: withSuspense(<DestinationsPage />),
      },
      {
        path: "destinations/:code",
        element: withSuspense(<DestinationDetailPage />),
      },
      {
        path: "saved",
        element: withSuspense(<SavedPage />),
      },
      {
        path: "trips",
        element: withSuspense(<TripsPage />),
      },
      {
        path: "trips/:tripId",
        element: withSuspense(<TripDetailPage />),
      },
      {
        path: "*",
        element: withSuspense(<NotFoundPage />),
      },
    ],
  },
]);
