const { ApiResponse } = require('../../../responses/apiResponse');
const { authenticateUser } = require('../services/login.service');

async function loginHandler(req, res, next) {
  try {
    const { user, token } = await authenticateUser(req.body);

    res.status(200).json(
      new ApiResponse(true, 'Login successful', {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        token
      })
    );
  } catch (error) {
    next(error);
  }
}

module.exports = { login: loginHandler };
