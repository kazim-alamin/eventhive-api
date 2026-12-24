import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.js";
import {
  cancelBooking,
  createBooking,
  getUserBookings,
} from "./booking.service.js";

export const bookEventController = async (req: Request, res: Response) => {
  //   console.log(req.user);
  //   console.log(req.body);

  const result = await createBooking(req.user.userId!, req.body);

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
  const bookings = await getUserBookings(req.user?.userId!);

  return sendResponse(res, {
    success: true,
    statusCode: 200,
    message: "Bookings retrieved successfully",
    data: bookings,
  });
};

export const cancelBookingController = async (req: Request, res: Response) => {
  const result = await cancelBooking(req.params.id, req.user?.userId!);

  return sendResponse(res, {
    success: result.status === 200,
    statusCode: result.status,
    message: result.message,
    data: result.data ?? null,
  });
};
