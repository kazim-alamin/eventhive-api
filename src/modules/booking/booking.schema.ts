import { z } from "zod";

export const createBookingSchema = z
  .object({
    event_id: z.uuid(),
    tickets_booked: z.number().int().positive(),
  })
  .strict();

export const cancelBookingSchema = z.object({
  id: z.uuid(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type CancelBookingParams = z.infer<typeof cancelBookingSchema>;
