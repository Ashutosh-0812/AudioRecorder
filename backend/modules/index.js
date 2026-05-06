const express = require('express');

const registerRouter = require('./register');
const loginRouter = require('./login');
const recordingsRouter = require('./recordings');

const modulesRouter = express.Router();

modulesRouter.use('/register', registerRouter);
modulesRouter.use('/login', loginRouter);
modulesRouter.use('/recordings', recordingsRouter);

module.exports = { modulesRouter };
