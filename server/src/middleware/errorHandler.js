/**
 * Middleware for unmatched routes (404).
 * Forwards an error with status 404 to the central error handler.
 */
export const notFoundHandler = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Central error-handling middleware.
 * Returns JSON { message } with the appropriate status code.
 * Hides stack traces in production.
 */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  const message = err.message || "Internal Server Error";

  const response = { message };

  // Include stack trace only outside production for easier debugging
  if (process.env.NODE_ENV !== "production" && err.stack) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};
