import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.js";
import { createEvent } from "./event.service.js";

export const create = async (req: Request, res: Response) => {
  //   console.log(req.user);

  const event = await createEvent(req.body, req.user.userId);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Event created successfully",
    data: event,
  });
};
