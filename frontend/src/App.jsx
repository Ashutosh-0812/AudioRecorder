import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { authApi, recordingsApi } from './services/api';
import { MODES } from './components/ModeSelection';
import { TopNav } from './components/TopNav';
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
  speakerCount: '1',
  transcriptionModel: 'openai'
};

function App() {
  const [session, setSession] = useState(() => authApi.getSession());
  const [authTab, setAuthTab] = useState('login');
  const [selectedMode, setSelectedMode] = useState('solo');
  const [credentials, setCredentials] = useState(blankCredentials);
  const [recordingMeta, setRecordingMeta] = useState(blankRecordingMeta);
  const [recordings, setRecordings] = useState([]);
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
  const navigate = useNavigate();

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


  function handleModeSelect(modeKey) {
    setSelectedMode(modeKey);
    const count = modeKey === 'interview' ? 2 : (modeKey === 'meeting' ? 2 : 1);
    setRecordingMeta((current) => ({ ...current, speakerCount: String(count) }));
  }

  function handleSpeakerCountChange(newCount) {
    if (selectedMode === 'interview') {
      setRecordingMeta((current) => ({ ...current, speakerCount: '2' }));
      return;
    }

    const safeCount = Math.max(1, Math.min(10, Number(newCount) || 1));
    setRecordingMeta((current) => ({ ...current, speakerCount: String(safeCount) }));
  }

  async function handleRegister(event) {
    event.preventDefault();
    setIsBusy(true);

    try {
      setAuthTab('login');
      const user = await authApi.register(credentials);
      setSession(null);
      navigate('/auth', { replace: true });
      toast.success('Account created. Please log in.');
      setCredentials({
        name: '',
        email: user?.email || credentials.email,
        password: ''
      });
    } catch (error) {
      toast.error(error.message || 'Registration failed.');
    } finally {
      setIsBusy(false);
    }
  }

  async function handleLogin(event) {
    event.preventDefault();
    setIsBusy(true);

    try {
      const user = await authApi.login(credentials);
      setSession(user);
      navigate('/mode', { replace: true });
      toast.success('Logged in successfully.');
      setCredentials(blankCredentials);
    } catch (error) {
      toast.error(error.message || 'Login failed.');
    } finally {
      setIsBusy(false);
    }
  }

  function handleLogout() {
    authApi.logout();
    setSession(null);
    navigate('/auth', { replace: true });
    setIsRecording(false);
    setIsPaused(false);
    setElapsed(0);
    setDraftAudioUrl('');
    setDraftAudioBlob(null);
    toast.success('Logged out.');
  }

  async function startRecording() {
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
      toast.success(`Recording started in ${mode.title} mode.`);
    } catch (error) {
      toast.error('Microphone access is required to record audio.');
    }
  }

  function pauseRecording() {
    const recorder = mediaRecorderRef.current;

    if (!recorder || recorder.state !== 'recording') {
      return;
    }

    recorder.pause();
    setIsPaused(true);
    toast('Recording paused.');
  }

  function resumeRecording() {
    const recorder = mediaRecorderRef.current;

    if (!recorder || recorder.state !== 'paused') {
      return;
    }

    recorder.resume();
    setIsPaused(false);
    toast.success('Recording resumed.');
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
    toast('Recording ended. Fill details and save it.');
  }

  async function saveRecording() {
    if (!draftAudioBlob) {
      toast.error('Record audio before saving.');
      return;
    }

    const payload = {
      mode: selectedMode,
      modeLabel: mode.title,
      fileName: recordingMeta.fileName || `${mode.key}-${Date.now()}`,
      keywords: recordingMeta.keywords,
      speakerCount: Number(recordingMeta.speakerCount || 1),
      transcriptionModel: recordingMeta.transcriptionModel || 'openai',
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
      toast.success('Recording saved. Generating transcript...');
      setRecordingMeta(blankRecordingMeta);
      setDraftAudioUrl('');
      setDraftAudioBlob(null);
      setElapsed(0);

      // Trigger transcription if backend is available
      if (saved.id && recordingsApi.transcribe) {
        setIsTranscribing(true);
        try {
          const result = await recordingsApi.transcribe(saved.id);
          if (result) {
            toast.success('Transcription completed!');
            setRecordings((current) =>
              current.map((rec) =>
                rec.id === saved.id
                  ? { ...rec, transcript: result.transcript, summary: result.summary }
                  : rec
              )
            );
          }
        } catch (transcribeError) {
          toast.error('Transcript generation pending. Check back later.');
          console.error('Transcription error:', transcribeError);
        } finally {
          setIsTranscribing(false);
        }
      }

      navigate('/recordings');
    } catch (error) {
      toast.error(error.message || 'Failed to save recording.');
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
        isBusy={isBusy}
      />
    );
  }

  function renderModeSelection() {
    return (
      <div className="dashboard-shell">
        <TopNav session={session} onHome={() => navigate('/mode')} onRecording={() => navigate('/recordings')} onLogout={handleLogout} />
        <ModePage
          session={session}
          selectedMode={selectedMode}
          onModeSelect={handleModeSelect}
          mode={mode}
          onContinue={() => navigate('/record')}
          recordingMeta={recordingMeta}
          onSpeakerCountChange={handleSpeakerCountChange}
        />
      </div>
    );
  }

  function renderRecorder() {
    return (
      <div className="dashboard-shell">
        <TopNav session={session} onHome={() => navigate('/mode')} onRecording={() => navigate('/recordings')} onLogout={handleLogout} />
        <RecorderPage
          session={session}
          mode={mode}
          elapsed={elapsed}
          isRecording={isRecording}
          isPaused={isPaused}
          recordingMeta={recordingMeta}
          setRecordingMeta={setRecordingMeta}
          draftAudioUrl={draftAudioUrl}
          isBusy={isBusy}
          isTranscribing={isTranscribing}
          onGoBack={() => navigate('/mode')}
          onStartRecording={startRecording}
          onPauseRecording={pauseRecording}
          onResumeRecording={resumeRecording}
          onStopRecording={stopRecording}
          onSaveRecording={saveRecording}
        />
      </div>
    );
  }

  function renderRecords() {
    return (
      <div className="dashboard-shell">
        <TopNav session={session} onHome={() => navigate('/mode')} onRecording={() => navigate('/recordings')} onLogout={handleLogout} />
        <RecordsPage
          session={session}
          recordings={recordings}
          onGoBack={() => navigate('/record')}
        />
      </div>
    );
  }

  return (
    <div className="app-root">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 2800,
          style: {
            borderRadius: '12px',
            border: '1px solid rgba(15, 23, 42, 0.08)',
            boxShadow: '0 10px 30px rgba(15, 23, 42, 0.12)'
          }
        }}
      />
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="ambient ambient-three" />
      <Routes>
        <Route path="/" element={<Navigate to={session ? '/mode' : '/auth'} replace />} />
        <Route path="/auth" element={session ? <Navigate to="/mode" replace /> : renderAuth()} />
        <Route path="/mode" element={session ? renderModeSelection() : <Navigate to="/auth" replace />} />
        <Route path="/record" element={session ? renderRecorder() : <Navigate to="/auth" replace />} />
        <Route path="/recordings" element={session ? renderRecords() : <Navigate to="/auth" replace />} />
        <Route path="*" element={<Navigate to={session ? '/mode' : '/auth'} replace />} />
      </Routes>
    </div>
  );
}

export default App;
