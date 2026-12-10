export function notFoundHandler(req, res, next) {
  const error = new Error(`Endpoint tidak ditemukan: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 && process.env.NODE_ENV === 'production'
      ? 'Terjadi kesalahan internal pada server.'
      : err.message || 'Terjadi kesalahan pada server.';

  if (statusCode >= 500) {
    console.error('[ERROR]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}