import { Play, Pause, Square, Save, X, Check } from 'lucide-react';

export function Recorder({
  session,
  mode,
  elapsed,
  isRecording,
  isPaused,
  recordingMeta,
  setRecordingMeta,
  draftAudioUrl,
  isBusy,
  isTranscribing,
  onGoBack,
  onStartRecording,
  onPauseRecording,
  onResumeRecording,
  onStopRecording,
  onSaveRecording
}) {
  return (
    <section className="recorder-shell">
      <div className="recorder-panel panel">
        <div className="recorder-hero">
          <div>
            <p className="eyebrow eyebrow-dark">Recording session</p>
            <div className="recorder-title-row">
              <button type="button" className="ghost-button" onClick={onGoBack}>
                ← Back
              </button>
              <div>
                <h2>Sound Recorder</h2>
              </div>
            </div>
          </div>
          <div className="recorder-status-card">
            <span className={`status-pill ${isRecording ? (isPaused ? 'paused' : 'live') : 'idle'}`}>
              {isRecording ? (isPaused ? 'Paused' : 'Recording') : 'Ready'}
            </span>
            <strong>{formatTime(elapsed)}</strong>
            <small>{mode.title} mode</small>
          </div>
        </div>

        <div className="recorder-grid">
          <div className="recorder-main">
            <div className="meta-grid recorder-meta-grid">
              <label>
                File name
                <input
                  value={recordingMeta.fileName}
                  onChange={(event) => setRecordingMeta((current) => ({ ...current, fileName: event.target.value }))}
                  placeholder="meeting-brief-01"
                />
              </label>
              <label>
                Keywords
                <input
                  value={recordingMeta.keywords}
                  onChange={(event) => setRecordingMeta((current) => ({ ...current, keywords: event.target.value }))}
                  placeholder="budget, launch, action items"
                />
              </label>
              <label>
                Transcription Model
                <select
                  value={recordingMeta.transcriptionModel || 'openai'}
                  onChange={(event) => setRecordingMeta((current) => ({ ...current, transcriptionModel: event.target.value }))}
                >
                  <option value="openai">OpenAI (Whisper)</option>
                  <option value="sargam">Sargam Model</option>
                </select>
              </label>
              {(mode.key === 'interview' || mode.key === 'meeting') && (
                <label>
                  Number of speakers
                  {mode.key === 'interview' ? (
                    <input type="number" value="2" disabled />
                  ) : (
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={recordingMeta.speakerCount}
                      onChange={(event) =>
                        setRecordingMeta((current) => ({
                          ...current,
                          speakerCount: String(Math.max(1, Math.min(10, Number(event.target.value) || 1)))
                        }))
                      }
                    />
                  )}
                </label>
              )}
            </div>

            <div className="recorder-controls-row">
              <button 
                type="button" 
                className="icon-control end-control" 
                onClick={onStopRecording} 
                disabled={!isRecording && !draftAudioUrl}
                title="End recording"
              >
                <X size={24} />
              </button>
              
              {!isRecording ? (
                <button 
                  type="button" 
                  className="icon-control record-control" 
                  onClick={onStartRecording}
                  title="Start recording"
                >
                  <Play size={28} />
                </button>
              ) : isPaused ? (
                <button 
                  type="button" 
                  className="icon-control pause-control" 
                  onClick={onResumeRecording}
                  title="Resume recording"
                >
                  <Play size={28} />
                </button>
              ) : (
                <button 
                  type="button" 
                  className="icon-control pause-control" 
                  onClick={onPauseRecording}
                  title="Pause recording"
                >
                  <Pause size={28} />
                </button>
              )}
              
              <button 
                type="button" 
                className="icon-control save-control" 
                onClick={onSaveRecording} 
                disabled={!draftAudioUrl || isBusy}
                title={isBusy ? 'Saving...' : isTranscribing ? 'Generating transcript...' : 'Save recording'}
              >
                <Check size={24} />
              </button>
            </div>
          </div>

          <aside className="recorder-side panel-soft">
            <p className="panel-label">Preview</p>

            {draftAudioUrl ? (
              <div className="audio-preview">
                <audio controls src={draftAudioUrl} />
              </div>
            ) : (
              <div className="empty-state recorder-empty">Audio preview appears here after recording.</div>
            )}

          </aside>
        </div>
      </div>
    </section>
  );
}

function formatTime(totalSeconds) {
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}
