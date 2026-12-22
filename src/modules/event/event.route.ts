
import { Router } from "express";

import {
  createEventController,
  getAllEventsController,
  getSingleEventController,
  updateEventController,
  deleteEventController,
} from "./event.controller";

import {
  validateCreateEvent,
  validateUpdateEvent,
  validateEventId,
} from "./event.validation";

import {
  authenticate,
  authorize,
} from "../../middleware/auth.middleware";

const router = Router();

// Create event - Organizer only
router.post(
  "/",
  authenticate,
  authorize("organizer"),
  validateCreateEvent,
  createEventController
);

// Get all events - Public
router.get("/", getAllEventsController);

// Get single event - Public
router.get(
  "/:id",
  validateEventId,
  getSingleEventController
);

// Update event - Organizer only
router.patch(
  "/:id",
  authenticate,
  authorize("organizer"),
  validateEventId,
  validateUpdateEvent,
  updateEventController
);

// Delete event - Organizer only
router.delete(
  "/:id",
  authenticate,
  authorize("organizer"),
  validateEventId,
  deleteEventController
);

export default router;
