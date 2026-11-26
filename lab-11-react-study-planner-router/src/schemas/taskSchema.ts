import { z } from 'zod';

export const taskSchema = z.object({
  title: z.string().trim().min(1, 'Enter title!'),
  description: z.string().trim(),
  category: z.string().trim(),
  priority: z.enum(['low', 'medium', 'high']),
});

export type TaskSchemaValues = z.infer<typeof taskSchema>;
