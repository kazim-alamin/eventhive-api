import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError.js";
import sendResponse from "../../utils/sendResponse.js";
import {
  cancelBooking,
  createBooking,
  getUserBookings,
} from "./booking.service.js";

export const bookEventController = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }

  const result = await createBooking(req.user.id, req.body);

  if (result.status === 201) {
    return sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result.data,
    });
  }
};

export const getUserBookingsController = async (
  req: Request,
  res: Response,
) => {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }

  const bookings = await getUserBookings(req.user.id);

  return sendResponse(res, {
    success: true,
    statusCode: 200,
    message: "Bookings retrieved successfully",
    data: bookings,
  });
};

export const cancelBookingController = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }

  const { id: bookingId } = res.locals.validated;

  const result = await cancelBooking(bookingId, req.user.id);

  return sendResponse(res, {
    success: result.status === 200,
    statusCode: result.status,
    message: result.message,
    data: result.data ?? null,
  });
};
