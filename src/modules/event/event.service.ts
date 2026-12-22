
import { AppError } from "../../utils/AppError";

import {
  createEvent as createEventRepository,
  getAllEvents,
  getEventById,
  updateEvent as updateEventRepository,
  deleteEvent as deleteEventRepository,
  CreateEventData,
  UpdateEventData,
} from "./event.repository";

export const createNewEvent = async (
  data: Omit<CreateEventData, "organizer_id">,
  organizerId: number
) => {
  return createEventRepository({
    ...data,
    organizer_id: organizerId,
  });
};

export const getEvents = async (search?: string) => {
  return getAllEvents(search);
};

export const getSingleEvent = async (id: number) => {
  const event = await getEventById(id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  return event;
};

export const updateExistingEvent = async (
  id: number,
  organizerId: number,
  data: UpdateEventData
) => {
  const event = await getEventById(id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  if (event.organizer_id !== organizerId) {
    throw new AppError(
      "You are not allowed to update this event",
      403
    );
  }

  return updateEventRepository(id, data);
};

export const removeEvent = async (
  id: number,
  organizerId: number
) => {
  const event = await getEventById(id);

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  if (event.organizer_id !== organizerId) {
    throw new AppError(
      "You are not allowed to delete this event",
      403
    );
  }

  await deleteEventRepository(id);

  return null;
};
