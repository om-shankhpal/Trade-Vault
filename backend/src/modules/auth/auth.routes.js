import { Router } from "express";

import validate from "../../middleware/validate.middleware.js";
import authenticate from "../../middleware/auth.middleware.js";
import {
  changePasswordRateLimiter,
  loginRateLimiter,
  registerRateLimiter,
} from "../../middleware/rateLimit.middleware.js";

import { register, login, updatePassword } from "./auth.controller.js";

import {
  registerValidator,
  loginValidator,
  changePasswordValidator,
} from "./auth.validation.js";

const router = Router();

router.post(
  "/register",
  registerRateLimiter,
  registerValidator,
  validate,
  register,
);

router.post("/login", loginRateLimiter, loginValidator, validate, login);

router.patch(
  "/change-password",
  changePasswordRateLimiter,
  authenticate,
  changePasswordValidator,
  validate,
  updatePassword,
);

export default router;
