const express = require('express');
const { uploadAudio } = require('../../middlewares/uploadAudio');
const controller = require('./controllers/recordings.controller');
const transcriptionController = require('./controllers/transcription.controller');
const speakersController = require('./controllers/speakers.controller');

const router = express.Router();

router.post('/', uploadAudio.single('audio'), controller.create);
router.post('/:id/transcribe', transcriptionController.processTranscription);
router.put('/:id/speakers', speakersController.updateSpeakerNames);
router.get('/', controller.list);
router.get('/:id', controller.details);
router.delete('/:id', controller.remove);

module.exports = router;
