const { Recording } = require('./recording.model');

async function createRecording(data) {
  return Recording.create(data);
}

async function listRecordings(userId) {
  return Recording.find({ userId }).sort({ createdAt: -1 });
}

async function findRecordingById(id, userId = null) {
  const query = { _id: id };
  if (userId) {
    query.userId = userId;
  }
  return Recording.findOne(query);
}

async function deleteRecordingById(id, userId = null) {
  const query = { _id: id };
  if (userId) {
    query.userId = userId;
  }
  return Recording.findOneAndDelete(query);
}

module.exports = {
  createRecording,
  listRecordings,
  findRecordingById,
  deleteRecordingById
};
