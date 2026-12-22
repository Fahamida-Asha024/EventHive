
import { Request, Response } from "express";
import { AuthRequest } from "../../middleware/auth.middleware";

import {
  createNewEvent,
  getEvents,
  getSingleEvent,
  updateExistingEvent,
  removeEvent,
} from "./event.service";

export const createEventController = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const event = await createNewEvent(
    req.body,
    req.user!.id
  );

  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: event,
  });
};

export const getAllEventsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const search =
    typeof req.query.search === "string"
      ? req.query.search
      : undefined;

  const events = await getEvents(search);

  res.status(200).json({
    success: true,
    message: "Events retrieved successfully",
    data: events,
  });
};

export const getSingleEventController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const event = await getSingleEvent(Number(req.params.id));

  res.status(200).json({
    success: true,
    message: "Event retrieved successfully",
    data: event,
  });
};

export const updateEventController = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const event = await updateExistingEvent(
    Number(req.params.id),
    req.user!.id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Event updated successfully",
    data: event,
  });
};

export const deleteEventController = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  await removeEvent(
    Number(req.params.id),
    req.user!.id
  );

  res.status(200).json({
    success: true,
    message: "Event deleted successfully",
    data: null,
  });
};
