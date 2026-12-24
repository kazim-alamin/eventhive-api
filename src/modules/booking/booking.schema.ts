import { z } from "zod";

export const createBookingSchema = z
  .object({
    event_id: z.uuid(),
    tickets_booked: z.number().int().positive(),
  })
  .strict();

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
