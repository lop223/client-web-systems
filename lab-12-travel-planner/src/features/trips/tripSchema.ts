import { z } from "zod";

export const createTripSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Назва має містити щонайменше 3 символи")
      .max(80, "Назва не може перевищувати 80 символів"),
    destinationId: z.string().min(2, "Оберіть країну призначення"),
    startDate: z.string().min(1, "Вкажіть дату початку"),
    endDate: z.string().min(1, "Вкажіть дату завершення"),
    totalBudget: z
      .number()
      .refine((val) => Number.isFinite(val), "Введіть суму бюджету числом")
      .refine((val) => val >= 1, "Бюджет має бути більше 0")
      .refine((val) => val <= 1_000_000, "Максимальний бюджет — 1 000 000"),
    notes: z.string().max(400, "Максимум 400 символів").optional(),
  })
  .refine(
    (data) =>
      !data.startDate || !data.endDate || data.endDate >= data.startDate,
    {
      message: "Дата завершення не може бути раніше дати початку",
      path: ["endDate"],
    },
  );

export type CreateTripFormValues = z.infer<typeof createTripSchema>;

export const updateTripSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Назва має містити щонайменше 3 символи")
      .max(80, "Назва не може перевищувати 80 символів"),
    startDate: z.string().min(1, "Вкажіть дату початку"),
    endDate: z.string().min(1, "Вкажіть дату завершення"),
    totalBudget: z
      .number()
      .refine((val) => Number.isFinite(val), "Введіть суму бюджету числом")
      .refine((val) => val >= 1, "Бюджет має бути більше 0")
      .refine((val) => val <= 1_000_000, "Максимальний бюджет — 1 000 000"),
    notes: z.string().max(400, "Максимум 400 символів").optional(),
  })
  .refine(
    (data) =>
      !data.startDate || !data.endDate || data.endDate >= data.startDate,
    {
      message: "Дата завершення не може бути раніше дати початку",
      path: ["endDate"],
    },
  );

export type UpdateTripFormValues = z.infer<typeof updateTripSchema>;
