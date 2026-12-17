
import env from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export const notFoundHandler = (req, res, next) => {
  next(
    new ApiError(
      404,
      `Route not found: ${req.method} ${req.originalUrl}`
    )
  );
};

export const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || [];

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource ID.';
  }

  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed.';
    errors = Object.values(err.errors).map((error) => ({
      field: error.path,
      message: error.message,
    }));
  }

  // Duplicate MongoDB records
  if (err.code === 11000) {
    statusCode = 409;

    const duplicateField = Object.keys(
      err.keyPattern || err.keyValue || {}
    )[0];

    message = duplicateField
      ? `A record with this ${duplicateField} already exists.`
      : 'Duplicate record already exists.';
  }

  // Multer file upload errors
  if (err.name === 'MulterError') {
    statusCode = 400;
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Image size must be 5 MB or smaller.'
        : err.message;
  }

  // Invalid JSON request body
  if (
    err instanceof SyntaxError &&
    err.status === 400 &&
    'body' in err
  ) {
    statusCode = 400;
    message = 'Invalid JSON request body.';
  }

  // Prevent invalid HTTP status codes
  if (
    !Number.isInteger(statusCode) ||
    statusCode < 400 ||
    statusCode > 599
  ) {
    statusCode = 500;
  }

  // Do not expose internal server details in production
  if (statusCode === 500) {
    message =
      env.nodeEnv === 'development'
        ? message
        : 'Internal Server Error';
    errors = [];
  }

  if (env.nodeEnv === 'development') {
    console.error('[API Error]', err);
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors,
    ...(env.nodeEnv === 'development' && {
      stack: err.stack,
    }),
  });
};
