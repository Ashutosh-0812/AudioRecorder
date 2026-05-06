const { ApiError } = require('../responses/apiError');
const { error: logError } = require('../logging/logger');

function errorHandler(err, req, res, next) {
  const statusCode = err instanceof ApiError ? err.statusCode : err.statusCode || 500;
  const message = err.message || 'Internal server error';

  logError(`${req.method} ${req.originalUrl} - ${message}`);

  res.status(statusCode).json({
    success: false,
    message
  });
}

module.exports = { errorHandler };
