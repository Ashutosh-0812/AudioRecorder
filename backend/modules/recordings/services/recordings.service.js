const path = require('path');
const { ApiError } = require('../../../responses/apiError');
const { uploadAudio, deleteAudio } = require('../../../services/cloudinaryAudio.service');
const {
  createRecording,
  listRecordings,
  findRecordingById,
  deleteRecordingById
} = require('../dao/recording.dao');

function buildPublicId(name) {
  return `${name}-${Date.now()}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

function initializeSpeakers(mode, speakerCount) {
  const speakers = [];

  if (mode === 'interview' || mode === 'meeting') {
    for (let i = 1; i <= speakerCount; i++) {
      speakers.push({
        id: `speaker_${i}`,
        name: `Speaker ${i}`,
        role: ''
      });
    }
  }

  return speakers;
}

async function uploadRecording(file, payload, userId) {
  if (!file) {
    throw new ApiError(400, 'audio file is required');
  }

  const cloudinaryResult = await uploadAudio(file.buffer, buildPublicId(payload.name || path.parse(file.originalname).name));
  const speakerCount = payload.mode === 'interview' ? 2 : Number(payload.speakerCount || 1);
  const speakers = initializeSpeakers(payload.mode, speakerCount);

  return createRecording({
    userId,
    name: payload.name,
    mode: payload.mode,
    keywords: payload.keywords,
    speakerCount,
    speakers,
    transcriptionModel: payload.transcriptionModel || 'openai',
    originalFileName: file.originalname,
    audio: {
      publicId: cloudinaryResult.public_id,
      secureUrl: cloudinaryResult.secure_url,
      duration: cloudinaryResult.duration || 0,
      bytes: cloudinaryResult.bytes || 0,
      format: cloudinaryResult.format || ''
    },
    status: 'uploaded'
  });
}

async function getAllRecordings(userId) {
  return listRecordings(userId);
}

async function getRecording(id, userId) {
  const recording = await findRecordingById(id, userId);

  if (!recording) {
    throw new ApiError(404, 'Recording not found');
  }

  return recording;
}

async function removeRecording(id, userId) {
  const recording = await findRecordingById(id, userId);

  if (!recording) {
    throw new ApiError(404, 'Recording not found');
  }

  await deleteAudio(recording.audio.publicId);
  await deleteRecordingById(id);

  return recording;
}

module.exports = {
  uploadRecording,
  getAllRecordings,
  getRecording,
  removeRecording
};
