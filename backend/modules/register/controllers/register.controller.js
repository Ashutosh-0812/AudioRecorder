const { ApiResponse } = require('../../../responses/apiResponse');
const { registerUser } = require('../services/register.service');

async function registerUserHandler(req, res, next) {
  try {
    const user = await registerUser(req.body);

    res.status(201).json(
      new ApiResponse(true, 'User registered successfully', {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      })
    );
  } catch (error) {
    next(error);
  }
}

module.exports = { registerUser: registerUserHandler };