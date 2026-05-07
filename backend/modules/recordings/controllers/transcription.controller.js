const { ApiResponse } = require('../../../responses/apiResponse');
const { ApiError } = require('../../../responses/apiError');
const { findRecordingById } = require('../dao/recording.dao');
const { transcribeAudio, generateSummary, refineTranscript } = require('../../../services/transcriptionService');

async function processTranscription(req, res, next) {
  try {
    const { id: recordingId } = req.params;
    
    const recording = await findRecordingById(recordingId, req.user.userId);
    if (!recording) {
      throw new ApiError(404, 'Recording not found');
    }

    if (!recording.audio.secureUrl) {
      throw new ApiError(400, 'Recording audio URL is missing');
    }

    // Update status to processing
    recording.status = 'processing';
    await recording.save();

    try {
      // Transcribe audio using selected model
      const rawTranscript = await transcribeAudio(
        recording.audio.secureUrl, 
        recording.mode,
        recording.transcriptionModel
      );

      // Refine transcript based on mode and keywords
      const refinedTranscript = await refineTranscript(
        rawTranscript,
        recording.keywords,
        recording.mode,
        recording.speakerCount
      );

      // Generate summary
      const summary = await generateSummary(refinedTranscript, recording.keywords);

      // Update recording with transcript and summary
      recording.transcript = refinedTranscript;
      recording.summary = summary;
      recording.status = 'completed';
      await recording.save();

      res.json(
        new ApiResponse(true, 'Transcription completed', {
          id: recording._id,
          transcript: recording.transcript,
          summary: recording.summary,
          status: recording.status,
          transcriptionModel: recording.transcriptionModel
        })
      );
    } catch (transcriptionError) {
      recording.status = 'failed';
      await recording.save();
      throw new ApiError(transcriptionError.statusCode || 500, `Transcription failed: ${transcriptionError.message}`);
    }
  } catch (error) {
    next(error);
  }
}

module.exports = { processTranscription };
