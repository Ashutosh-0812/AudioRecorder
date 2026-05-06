const express = require('express');
const controller = require('./controllers/register.controller');
const { validateRegistrationRequest } = require('./validators/register.validator');

const router = express.Router();

router.post('/', validateRegistrationRequest, controller.registerUser);

module.exports = router;
