const { ApiResponse } = require('../../../responses/apiResponse');
const { ApiError } = require('../../../responses/apiError');
const { validateRecordingInput } = require('../validators/recording.validator');
const {
  uploadRecording,
  getAllRecordings,
  getRecording,
  removeRecording
} = require('../services/recordings.service');

async function create(req, res, next) {
  try {
    const { errors, value } = validateRecordingInput(req.body);

    if (errors.length > 0) {
      throw new ApiError(400, errors.join(', '));
    }

    const recording = await uploadRecording(req.file, value, req.user.userId);

    res.status(201).json(new ApiResponse(true, 'Recording uploaded successfully', recording));
  } catch (error) {
    next(error);
  }
}

async function list(req, res, next) {
  try {
    const recordings = await getAllRecordings(req.user.userId);
    res.json(new ApiResponse(true, 'Recordings fetched successfully', recordings));
  } catch (error) {
    next(error);
  }
}

async function details(req, res, next) {
  try {
    const recording = await getRecording(req.params.id, req.user.userId);
    res.json(new ApiResponse(true, 'Recording fetched successfully', recording));
  } catch (error) {
    next(error);
  }
}

async function remove(req, res, next) {
  try {
    const recording = await removeRecording(req.params.id, req.user.userId);
    res.json(new ApiResponse(true, 'Recording deleted successfully', recording));
  } catch (error) {
    next(error);
  }
}

module.exports = {
  create,
  list,
  details,
  remove
};
