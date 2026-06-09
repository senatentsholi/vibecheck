function errorMiddleware(error, req, res, next) {
  const status = error.statusCode || 500;
  const payload = {
    message: error.message || 'Server error',
    code: error.code || 'SERVER_ERROR',
  };

  if (process.env.NODE_ENV !== 'production' && error.stack) {
    payload.details = error.stack;
  }

  res.status(status).json(payload);
}

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function createError(statusCode, message, code) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

module.exports = { errorMiddleware, asyncHandler, createError };
