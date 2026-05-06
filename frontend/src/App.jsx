import { useEffect, useMemo, useRef, useState } from 'react';
import { authApi, recordingsApi } from './services/api';
import { MODES } from './components/ModeSelection';
import { AuthPage } from './pages/AuthPage';
import { ModePage } from './pages/ModePage';
import { RecorderPage } from './pages/RecorderPage';
import { RecordsPage } from './pages/RecordsPage';

const blankCredentials = {
  name: '',
  email: '',
  password: ''
};

const blankRecordingMeta = {
  fileName: '',
  keywords: '',
  speakerCount: '1'
};

function App() {
  const [session, setSession] = useState(() => authApi.getSession());
  const [view, setView] = useState(session ? 'mode' : 'auth');
  const [authTab, setAuthTab] = useState('login');
  const [selectedMode, setSelectedMode] = useState('solo');
  const [credentials, setCredentials] = useState(blankCredentials);
  const [recordingMeta, setRecordingMeta] = useState(blankRecordingMeta);
  const [speakers, setSpeakers] = useState([]);
  const [showSpeakerEditor, setShowSpeakerEditor] = useState(false);
  const [recordings, setRecordings] = useState([]);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [draftAudioUrl, setDraftAudioUrl] = useState('');
  const [draftAudioBlob, setDraftAudioBlob] = useState(null);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const mode = useMemo(
    () => MODES.find((item) => item.key === selectedMode) || MODES[0],
    [selectedMode]
  );

  useEffect(() => {
    if (!isRecording || isPaused) {
      return undefined;
    }

    timerRef.current = window.setInterval(() => {
      setElapsed((current) => current + 1);
    }, 1000);

    return () => {
      window.clearInterval(timerRef.current);
    };
  }, [isRecording, isPaused]);

  useEffect(() => {
    return () => {
      if (draftAudioUrl) {
        URL.revokeObjectURL(draftAudioUrl);
      }
    };
  }, [draftAudioUrl]);

  useEffect(() => {
    let cancelled = false;

    async function loadRecordings() {
      const items = await recordingsApi.list();
      if (!cancelled) {
        setRecordings(items);
      }
    }

    loadRecordings();

    return () => {
      cancelled = true;
    };
  }, []);

  function resetMessages() {
    setStatusMessage('');
    setErrorMessage('');
  }

  function initializeSpeakers(count) {
    const safeCount = Math.max(1, Math.min(10, Number(count) || 1));

    setSpeakers((current) => {
      const nextSpeakers = [];

      for (let i = 1; i <= safeCount; i++) {
        nextSpeakers.push(
          current[i - 1] || {
            id: `speaker_${i}`,
            name: `Speaker ${i}`,
            role: ''
          }
        );
      }

      return nextSpeakers.map((speaker, index) => ({
        ...speaker,
        id: speaker.id || `speaker_${index + 1}`,
        name: speaker.name || `Speaker ${index + 1}`,
        role: speaker.role || ''
      }));
    });
  }

  function handleModeSelect(modeKey) {
    setSelectedMode(modeKey);
    const count = modeKey === 'interview' ? 2 : (modeKey === 'meeting' ? 2 : 1);
    setRecordingMeta((current) => ({ ...current, speakerCount: String(count) }));
    if (modeKey === 'interview' || modeKey === 'meeting') {
      initializeSpeakers(count);
    } else {
      setSpeakers([]);
    }
  }

  function handleSpeakerCountChange(newCount) {
    const safeCount = Math.max(1, Math.min(10, Number(newCount) || 1));
    setRecordingMeta((current) => ({ ...current, speakerCount: String(safeCount) }));
    if (selectedMode === 'interview' || selectedMode === 'meeting') {
      initializeSpeakers(safeCount);
    }
  }

  function updateSpeaker(index, field, value) {
    setSpeakers((current) =>
      current.map((speaker, i) =>
        i === index ? { ...speaker, [field]: value } : speaker
      )
    );
  }

  async function handleRegister(event) {
    event.preventDefault();
    resetMessages();
    setIsBusy(true);

    try {
      setAuthTab('login');
      const user = await authApi.register(credentials);
      setSession(null);
      setView('auth');
      setStatusMessage('Account created. Please log in.');
      setCredentials({
        name: '',
        email: user?.email || credentials.email,
        password: ''
      });
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsBusy(false);
    }
  }

  async function handleLogin(event) {
    event.preventDefault();
    resetMessages();
    setIsBusy(true);

    try {
      const user = await authApi.login(credentials);
      setSession(user);
      setView('mode');
      setStatusMessage('Logged in successfully.');
      setCredentials(blankCredentials);
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsBusy(false);
    }
  }

  function handleLogout() {
    authApi.logout();
    setSession(null);
    setView('auth');
    setIsRecording(false);
    setIsPaused(false);
    setElapsed(0);
    setDraftAudioUrl('');
    setDraftAudioBlob(null);
    setSpeakers([]);
    setStatusMessage('Logged out.');
  }

  async function startRecording() {
    resetMessages();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setDraftAudioBlob(blob);
        setDraftAudioUrl((current) => {
          if (current) {
            URL.revokeObjectURL(current);
          }
          return url;
        });
      };

      streamRef.current = stream;
      mediaRecorderRef.current = recorder;
      recorder.start();
      setElapsed(0);
      setIsRecording(true);
      setIsPaused(false);
      setStatusMessage(`Recording started in ${mode.title} mode.`);
    } catch (error) {
      setErrorMessage('Microphone access is required to record audio.');
    }
  }

  function pauseRecording() {
    const recorder = mediaRecorderRef.current;

    if (!recorder || recorder.state !== 'recording') {
      return;
    }

    recorder.pause();
    setIsPaused(true);
    setStatusMessage('Recording paused.');
  }

  function resumeRecording() {
    const recorder = mediaRecorderRef.current;

    if (!recorder || recorder.state !== 'paused') {
      return;
    }

    recorder.resume();
    setIsPaused(false);
    setStatusMessage('Recording resumed.');
  }

  function stopRecording() {
    const recorder = mediaRecorderRef.current;

    if (!recorder) {
      return;
    }

    if (recorder.state !== 'inactive') {
      recorder.stop();
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setIsRecording(false);
    setIsPaused(false);
    setStatusMessage('Recording ended. Fill details and save it.');
  }

  async function saveRecording() {
    resetMessages();

    if (!draftAudioBlob) {
      setErrorMessage('Record audio before saving.');
      return;
    }

    const payload = {
      mode: selectedMode,
      modeLabel: mode.title,
      fileName: recordingMeta.fileName || `${mode.key}-${Date.now()}`,
      keywords: recordingMeta.keywords,
      speakerCount: Number(recordingMeta.speakerCount || 1),
      speakers,
      createdAt: new Date().toISOString(),
      audioBlob: draftAudioBlob,
      audioName: `${recordingMeta.fileName || mode.key}.webm`,
      transcript: '',
      summary: ''
    };

    try {
      setIsBusy(true);
      const saved = await recordingsApi.save(payload);
      setRecordings((current) => [saved, ...current.filter((rec) => rec.id !== saved.id)]);
      setStatusMessage('Recording saved. Generating transcript...');
      setRecordingMeta(blankRecordingMeta);
      setDraftAudioUrl('');
      setDraftAudioBlob(null);
      setElapsed(0);
      setSpeakers([]);

      // Trigger transcription if backend is available
      if (saved.id && recordingsApi.transcribe) {
        setIsTranscribing(true);
        try {
          const result = await recordingsApi.transcribe(saved.id);
          if (result) {
            setStatusMessage('Transcription completed!');
            setRecordings((current) =>
              current.map((rec) =>
                rec.id === saved.id
                  ? { ...rec, transcript: result.transcript, summary: result.summary }
                  : rec
              )
            );
          }
        } catch (transcribeError) {
          setStatusMessage('Transcript generation pending. Check back later.');
          console.error('Transcription error:', transcribeError);
        } finally {
          setIsTranscribing(false);
        }
      }

      setView('records');
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsBusy(false);
    }
  }

  function renderAuth() {
    return (
      <AuthPage
        authTab={authTab}
        setAuthTab={setAuthTab}
        credentials={credentials}
        setCredentials={setCredentials}
        onRegister={handleRegister}
        onLogin={handleLogin}
        statusMessage={statusMessage}
        errorMessage={errorMessage}
        isBusy={isBusy}
      />
    );
  }

  function renderModeSelection() {
    return (
      <ModePage
        session={session}
        selectedMode={selectedMode}
        onModeSelect={handleModeSelect}
        mode={mode}
        onLogout={handleLogout}
        onContinue={() => setView('record')}
        recordingMeta={recordingMeta}
        onSpeakerCountChange={handleSpeakerCountChange}
        speakers={speakers}
        onEditSpeakers={() => setShowSpeakerEditor(true)}
      />
    );
  }

  function renderRecorder() {
    return (
      <RecorderPage
        session={session}
        mode={mode}
        elapsed={elapsed}
        isRecording={isRecording}
        isPaused={isPaused}
        recordingMeta={recordingMeta}
        setRecordingMeta={setRecordingMeta}
        speakers={speakers}
        draftAudioUrl={draftAudioUrl}
        statusMessage={statusMessage}
        errorMessage={errorMessage}
        isBusy={isBusy}
        isTranscribing={isTranscribing}
        onGoBack={() => setView('mode')}
        onStartRecording={startRecording}
        onPauseRecording={pauseRecording}
        onResumeRecording={resumeRecording}
        onStopRecording={stopRecording}
        onSaveRecording={saveRecording}
        onShowRecords={() => setView('records')}
        onEditSpeakers={() => setShowSpeakerEditor(true)}
        onUpdateSpeaker={updateSpeaker}
        onCloseSpeakerEditor={() => setShowSpeakerEditor(false)}
        showSpeakerEditor={showSpeakerEditor}
      />
    );
  }

  function renderRecords() {
    return (
      <RecordsPage
        session={session}
        recordings={recordings}
        onGoBack={() => setView('record')}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="app-root">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="ambient ambient-three" />
      {view === 'auth' && renderAuth()}
      {view === 'mode' && renderModeSelection()}
      {view === 'record' && renderRecorder()}
      {view === 'records' && renderRecords()}
    </div>
  );
}

export default App;
