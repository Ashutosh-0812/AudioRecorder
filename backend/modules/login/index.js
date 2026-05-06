const express = require('express');
const controller = require('./controllers/login.controller');
const { validateLoginRequest } = require('./validators/login.validator');

const router = express.Router();

router.post('/', validateLoginRequest, controller.login);

module.exports = router;
