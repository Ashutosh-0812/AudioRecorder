const { ApiResponse } = require('../../../responses/apiResponse');
const { ApiError } = require('../../../responses/apiError');
const { Recording } = require('../dao/recording.model');

async function updateSpeakerNames(req, res, next) {
  try {
    const { id: recordingId } = req.params;
    const { speakers } = req.body;

    if (!speakers || !Array.isArray(speakers)) {
      throw new ApiError(400, 'speakers array is required');
    }

    const recording = await Recording.findByIdAndUpdate(
      recordingId,
      { speakers },
      { new: true }
    );

    if (!recording) {
      throw new ApiError(404, 'Recording not found');
    }

    res.json(
      new ApiResponse(true, 'Speaker names updated', {
        id: recording._id,
        speakers: recording.speakers
      })
    );
  } catch (error) {
    next(error);
  }
}

module.exports = { updateSpeakerNames };
