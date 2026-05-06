const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { ApiError } = require('../../../responses/apiError');
const { config } = require('../../../properties');
const { User } = require('../../register/dao/user.model');

async function authenticateUser(payload) {
  const user = await User.findOne({ email: payload.email });

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const passwordMatch = await bcrypt.compare(payload.password, user.password);

  if (!passwordMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!config.jwt.secret) {
    throw new ApiError(500, 'JWT secret is not configured');
  }

  const token = jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      role: user.role
    },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  return {
    user,
    token
  };
}

module.exports = { authenticateUser };
