const mongoose = require('mongoose');

const speakerSegmentSchema = new mongoose.Schema(
  {
    speaker: String,
    startTime: Number,
    endTime: Number,
    text: String
  },
  { _id: false }
);

const speakerSchema = new mongoose.Schema(
  {
    id: String,
    name: String,
    role: String
  },
  { _id: false }
);

const recordingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    mode: {
      type: String,
      required: true,
      enum: ['solo', 'interview', 'meeting', 'lecture', 'dictation', 'singing'],
      default: 'solo'
    },
    keywords: {
      type: [String],
      default: []
    },
    speakerCount: {
      type: Number,
      default: 1,
      min: 1
    },
    speakers: [speakerSchema],
    originalFileName: {
      type: String,
      required: true
    },
    audio: {
      publicId: {
        type: String,
        required: true
      },
      secureUrl: {
        type: String,
        required: true
      },
      duration: {
        type: Number,
        default: 0
      },
      bytes: {
        type: Number,
        default: 0
      },
      format: {
        type: String,
        default: ''
      }
    },
    transcript: {
      type: String,
      default: ''
    },
    transcriptSegments: [speakerSegmentSchema],
    summary: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['uploaded', 'processing', 'completed', 'failed'],
      default: 'uploaded'
    },
    transcriptionModel: {
      type: String,
      enum: ['openai', 'sargam'],
      default: 'openai'
    }
  },
  {
    timestamps: true
  }
);

const Recording = mongoose.model('Recording', recordingSchema);

module.exports = { Recording };
