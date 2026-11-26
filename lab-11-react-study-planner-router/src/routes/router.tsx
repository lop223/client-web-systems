import {
  createBrowserRouter,
  redirect,
  type LoaderFunctionArgs,
  type RouteObject,
} from 'react-router';
import { hasActiveSession } from '../auth/authStorage';
import AppLayout from '../layouts/AppLayout';
import LoginPage from '../pages/LoginPage';
import NotFoundPage from '../pages/NotFoundpage';
import ProfilePage from '../pages/ProfilePage';
import TaskDetailsPage from '../pages/TaskDetailsPage';
import TasksPage from '../pages/TasksPage';

export const requireUser = ({ request }: LoaderFunctionArgs) => {
  if (!hasActiveSession()) {
    const url = new URL(request.url);
    const redirectTo = `${url.pathname}${url.search}`;
    return redirect(`/login?redirectTo=${encodeURIComponent(redirectTo)}`);
  }

  return null;
};

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        loader: () => redirect('/tasks'),
      },
      {
        path: 'tasks',
        element: <TasksPage />,
      },
      {
        path: 'tasks/:taskId',
        element: <TaskDetailsPage />,
      },
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'profile',
        loader: requireUser,
        element: <ProfilePage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
