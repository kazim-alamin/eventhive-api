import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.js";
import { AppError } from "../../utils/AppError.js";
import { GetEventsQuery } from "./event.schema.js";
import {
  createEvent,
  deleteEvent,
  getAllEvents,
  getEventById,
  updateEvent,
} from "./event.service.js";

export const create = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }

  const event = await createEvent(req.body, req.user.id);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Event created successfully",
    data: event,
  });
};

export const getAll = async (req: Request, res: Response) => {
  const query = req.query as GetEventsQuery;

  const events = await getAllEvents(query);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Events retrieved successfully",
    data: events,
  });
};

export const getSingle = async (req: Request, res: Response) => {
  // console.log(res.locals);
  const { id } = res.locals.validated;

  const event = await getEventById(id);

  if (!event) {
    return sendResponse(res, {
      statusCode: 404,
      success: false,
      message: "Event not found",
    });
  }

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event retrieved successfully",
    data: event,
  });
};

export const updateEventController = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }

  const { id } = res.locals.validated;
  const event = await updateEvent(id, req.user, req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event updated successfully",
    data: event,
  });
};

export const deleteEventController = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }

  const { id: eventId } = res.locals.validated;
  const organizerId = req.user.id;

  const result = await deleteEvent(eventId, organizerId);

  if (result.status === 200) {
    return sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  }
};
