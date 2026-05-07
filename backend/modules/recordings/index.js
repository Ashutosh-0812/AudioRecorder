const express = require('express');
const { authenticate } = require('../../middlewares/authenticate');
const { uploadAudio } = require('../../middlewares/uploadAudio');
const controller = require('./controllers/recordings.controller');
const transcriptionController = require('./controllers/transcription.controller');

const router = express.Router();

// All recording routes require authentication
router.use(authenticate);

router.post('/', uploadAudio.single('audio'), controller.create);
router.post('/:id/transcribe', transcriptionController.processTranscription);
router.get('/', controller.list);
router.get('/:id', controller.details);
router.delete('/:id', controller.remove);

module.exports = router;
