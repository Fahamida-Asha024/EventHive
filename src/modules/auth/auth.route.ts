
import { Router } from "express";

import { signup, login } from "./auth.controller";

import {
  validateSignup,
  validateLogin,
} from "./auth.validation";

const router = Router();

router.post("/signup", validateSignup, signup);

router.post("/login", validateLogin, login);

export default router;
