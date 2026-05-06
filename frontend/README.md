# Audio Recorder Frontend

React + Vite frontend for the audio recorder flow.

## Flow

1. Register with name, email, and password.
2. Log in with the same credentials.
3. Select a recording mode.
4. Record audio, add file metadata, and save it.

## Run

```bash
npm install
npm run dev
```

The app currently stores users and recordings in browser localStorage and uses the browser microphone through MediaRecorder. It is structured so you can point the save path to your backend API later.
