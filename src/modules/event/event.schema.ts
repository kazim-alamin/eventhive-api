import { z } from "zod";

export const createEventSchema = z.object({
  title: z.string().min(1, "Title is required"),

  description: z.string().min(1, "Description is required"),

  category: z.string().min(1, "Category is required"),

  date: z.iso.datetime(),

  location: z.string().min(1, "Location is required"),

  total_seats: z.number().int().positive(),

  price: z
    .number()
    .nonnegative()
    .refine(
      (value) =>
        Number.isFinite(value * 100) &&
        Math.abs(value * 100 - Math.round(value * 100)) < 1e-8,
      "Price must have at most 2 decimal places",
    ),
});

export const getEventsSchema = z.object({
  search: z.string().trim().optional(),
});

export const getEventByIdSchema = z.object({
  id: z.uuid(),
});


export type CreateEventInput = z.infer<typeof createEventSchema>;
export type GetEventsQuery = z.infer<typeof getEventsSchema>;
export type GetEventById = z.infer<typeof getEventByIdSchema>;
