const bcrypt = require('bcryptjs');
const { ApiError } = require('../../../responses/apiError');
const { createUser, findUserByEmail } = require('../dao/user.dao');

async function registerUser(payload) {
  const existingUser = await findUserByEmail(payload.email);

  if (existingUser) {
    throw new ApiError(409, 'Email is already registered');
  }

  const hashedPassword = await bcrypt.hash(payload.password, 10);

  return createUser({
    name: payload.name,
    email: payload.email,
    password: hashedPassword,
    role: 'user'
  });
}

module.exports = { registerUser };