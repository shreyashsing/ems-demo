import rateLimit from "express-rate-limit";

const rateLimitResponse = (req, res) => {
  res.status(429).json({
    success: false,
    message: "Too many attempts. Please try again later.",
    retryAfter: Math.ceil((req.rateLimit.resetTime.getTime() - Date.now()) / 1000),
  });
};

// Login: 10 failed attempts per 15 min per IP
// skipSuccessfulRequests: true -> only counts failures, not successful logins
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: rateLimitResponse,
});

// Signup: 5 attempts per hour per IP (bootstrap route, rarely used)
export const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: rateLimitResponse,
});
