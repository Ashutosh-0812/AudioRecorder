function validateRegistrationRequest(req, res, next) {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '').trim();
  const errors = [];

  if (!name) {
    errors.push('name is required');
  }

  if (!email) {
    errors.push('email is required');
  }

  if (!password) {
    errors.push('password is required');
  }

  if (password && password.length < 6) {
    errors.push('password must be at least 6 characters long');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join(', ')
    });
  }

  req.body.name = name;
  req.body.email = email;
  req.body.password = password;

  return next();
}

module.exports = { validateRegistrationRequest };