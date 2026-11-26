import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Enter username!'),
  password: z
    .string()
    .trim()
    .min(1, 'Enter password')
    .min(6, 'The password must contain at least 6 characters.'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
