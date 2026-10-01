/**
 * Global error handler — must be registered LAST in Express app.
 */
export function errorHandler(err, req, res, _next) {
  console.error(`[ERROR] ${req.method} ${req.path}`, err);

  // Zod validation errors
  if (err.name === "ZodError") {
    return res.status(400).json({
      error: "Validation failed.",
      details: err.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      })),
    });
  }

  // JWT errors (shouldn't reach here normally, but just in case)
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    return res.status(401).json({ error: "Invalid or expired token." });
  }

  // Generic fallback
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal server error.";
  res.status(status).json({ error: message });
}

/**
 * 404 handler — register BEFORE errorHandler, AFTER all routes.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found.` });
}
