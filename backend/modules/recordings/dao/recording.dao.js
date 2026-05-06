const { Recording } = require('./recording.model');

async function createRecording(data) {
  return Recording.create(data);
}

async function listRecordings() {
  return Recording.find().sort({ createdAt: -1 });
}

async function findRecordingById(id) {
  return Recording.findById(id);
}

async function deleteRecordingById(id) {
  return Recording.findByIdAndDelete(id);
}

module.exports = {
  createRecording,
  listRecordings,
  findRecordingById,
  deleteRecordingById
};
