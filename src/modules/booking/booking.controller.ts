import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.js";
import { createBooking } from "./booking.service.js";

export const bookEvent = async (req: Request, res: Response) => {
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
