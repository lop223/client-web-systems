import type { Task } from '../types/task';

export const data: Array<Task> = [
  {
    id: 1,
    title: 'React Components',
    description: 'Опрацювати базові принципи компонентів React',
    completed: false,
    priority: 'high',
    category: 'React',
    createdBy: 'emilys',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 2,
    title: 'TypeScript Exercises',
    description: 'Виконати практичні вправи',
    completed: true,
    priority: 'medium',
    category: 'TypeScript',
    createdBy: 'emilys',
    createdAt: '2026-01-11T12:30:00.000Z',
  },
  {
    id: 3,
    title: 'SCSS BEM Layout',
    description: 'Стилізувати картки завдань та форму додавання',
    completed: false,
    priority: 'low',
    category: 'CSS',
    createdBy: 'emilys',
    createdAt: '2026-01-12T15:45:00.000Z',
  },
];
