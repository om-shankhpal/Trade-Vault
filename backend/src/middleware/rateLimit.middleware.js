import { rateLimit } from "express-rate-limit";

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const ONE_HOUR_MS = 60 * 60 * 1000;

const rateLimitHandler = (req, res, _next, options) => {
  res.status(options.statusCode).json({
    success: false,
    message: options.message,
    data: null,
  });
};

export const createAuthRateLimiter = ({
  windowMs,
  limit,
  message,
}) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message,
    handler: rateLimitHandler,
  });

export const loginRateLimiter = createAuthRateLimiter({
  windowMs: FIFTEEN_MINUTES_MS,
  limit: 10,
  message: "Too many login attempts. Please try again later.",
});

export const registerRateLimiter = createAuthRateLimiter({
  windowMs: ONE_HOUR_MS,
  limit: 10,
  message: "Too many registration attempts. Please try again later.",
});

export const changePasswordRateLimiter = createAuthRateLimiter({
  windowMs: FIFTEEN_MINUTES_MS,
  limit: 5,
  message: "Too many password change attempts. Please try again later.",
});
