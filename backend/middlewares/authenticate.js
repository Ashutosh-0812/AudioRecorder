const jwt = require('jsonwebtoken');
const { ApiError } = require('../responses/apiError');
const { config } = require('../properties');

function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new ApiError(401, 'Authorization header is missing');
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
      throw new ApiError(401, 'Invalid authorization header format. Expected: Bearer <token>');
    }

    const token = parts[1];

    if (!config.jwt.secret) {
      throw new ApiError(500, 'JWT secret is not configured');
    }

    const decoded = jwt.verify(token, config.jwt.secret);

    req.user = {
      userId: decoded.sub,
      email: decoded.email,
      role: decoded.role
    };

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return next(new ApiError(401, `Invalid token: ${error.message}`));
    }
    if (error instanceof jwt.TokenExpiredError) {
      return next(new ApiError(401, 'Token has expired'));
    }
    if (error instanceof ApiError) {
      return next(error);
    }
    next(new ApiError(401, 'Authentication failed'));
  }
}

module.exports = { authenticate };
