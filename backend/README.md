# Audio Recorder Backend

Node.js backend scaffold for saving audio to Cloudinary and metadata to MongoDB Atlas.

## Setup

1. Copy `.env.example` to `.env` and fill in your MongoDB Atlas and Cloudinary credentials.
2. Run `npm install`.
3. Start the server with `npm start`.

## API

- `GET /health` - health check
- `POST /api/recordings` - upload an audio recording
- `GET /api/recordings` - list recordings
- `GET /api/recordings/:id` - get one recording
- `DELETE /api/recordings/:id` - remove a recording and delete the Cloudinary asset

## Upload fields

Send `multipart/form-data` with:

- `audio` - audio file
- `name` - file name or title
- `mode` - solo, interview, meeting, lecture, dictation, or singing
- `keywords` - comma-separated keywords
- `speakerCount` - numeric speaker count
