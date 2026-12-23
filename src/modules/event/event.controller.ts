import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.js";
import { GetEventsQuery } from "./event.schema.js";
import {
  createEvent,
  deleteEvent,
  getAllEvents,
  getEventById,
  updateEvent,
} from "./event.service.js";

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
  // console.log(req.params);
  // console.log(req.user);

  const event = await updateEvent(req.params.id as string, req.user!, req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event updated successfully",
    data: event,
  });
};

export const deleteEventController = async (req: Request, res: Response) => {
  console.log(req.params);
  console.log(req.user);
  const result = await deleteEvent(req.params.id, req.user?.userId!);

  if (result.status === 200) {
    return sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  }
};
