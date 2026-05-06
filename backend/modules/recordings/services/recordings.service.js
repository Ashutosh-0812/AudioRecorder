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

function parseSpeakers(value) {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
}

async function uploadRecording(file, payload) {
  if (!file) {
    throw new ApiError(400, 'audio file is required');
  }

  const cloudinaryResult = await uploadAudio(file.buffer, buildPublicId(payload.name || path.parse(file.originalname).name));
  const providedSpeakers = parseSpeakers(payload.speakers);
  const speakers = providedSpeakers.length > 0 ? providedSpeakers : initializeSpeakers(payload.mode, payload.speakerCount);
  const speakerCount = Number(payload.speakerCount || speakers.length || 1);

  return createRecording({
    name: payload.name,
    mode: payload.mode,
    keywords: payload.keywords,
    speakerCount,
    speakers,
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

async function getAllRecordings() {
  return listRecordings();
}

async function getRecording(id) {
  const recording = await findRecordingById(id);

  if (!recording) {
    throw new ApiError(404, 'Recording not found');
  }

  return recording;
}

async function removeRecording(id) {
  const recording = await findRecordingById(id);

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
