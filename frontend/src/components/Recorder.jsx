export function Recorder({
  session,
  mode,
  elapsed,
  isRecording,
  isPaused,
  recordingMeta,
  setRecordingMeta,
  speakers,
  draftAudioUrl,
  statusMessage,
  errorMessage,
  isBusy,
  isTranscribing,
  onGoBack,
  onStartRecording,
  onPauseRecording,
  onResumeRecording,
  onStopRecording,
  onSaveRecording,
  onShowRecords,
  onEditSpeakers
}) {
  return (
    <section className="recorder-shell">
      <div className="phone-frame">
        <div className="phone-top">
          <span>9:41</span>
          <span className="status-dots">◔ ◔ ◔</span>
        </div>

        <div className="phone-header">
          <button type="button" className="icon-button" onClick={onGoBack}>
            ←
          </button>
          <div>
            <h2>Sound Recorder</h2>
            <p>{session?.email}</p>
          </div>
          <button type="button" className="icon-button">⚙</button>
        </div>

        <div className="timer-block">
          <div className="timer">{formatTime(elapsed)}</div>
          <p>{isRecording ? (isPaused ? 'Paused...' : 'Recording...') : 'Ready to record'}</p>
        </div>

        <div className="waveform" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>

        <div className="mode-pill">{mode.title} Mode</div>

        <div className="meta-grid">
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
          {speakers.length > 0 && (
            <div className="speakers-display">
              {speakers.map((speaker) => (
                <div key={speaker.id} className="speaker-badge">
                  {speaker.name}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="controls">
          <button type="button" className="control-button end" onClick={onStopRecording} disabled={!isRecording && !draftAudioUrl}>
            End
          </button>
          {!isRecording ? (
            <button type="button" className="control-button start" onClick={onStartRecording}>
              Record
            </button>
          ) : isPaused ? (
            <button type="button" className="control-button pause" onClick={onResumeRecording}>
              Resume
            </button>
          ) : (
            <button type="button" className="control-button pause" onClick={onPauseRecording}>
              Pause
            </button>
          )}
          <button type="button" className="control-button records" onClick={onShowRecords}>
            Records
          </button>
        </div>

        {speakers.length > 0 && (
          <button
            type="button"
            className="primary-button"
            onClick={onEditSpeakers}
            style={{ marginBottom: '0.5rem' }}
          >
            Edit speaker names
          </button>
        )}

        <div className="action-row">
          <button type="button" className="primary-button" onClick={onSaveRecording} disabled={!draftAudioUrl || isBusy}>
            {isBusy ? 'Saving...' : isTranscribing ? 'Generating transcript...' : 'Save recording'}
          </button>
        </div>

        {draftAudioUrl && (
          <div className="audio-preview">
            <audio controls src={draftAudioUrl} />
          </div>
        )}

        {errorMessage && <div className="message error">{errorMessage}</div>}
        {statusMessage && <div className="message success">{statusMessage}</div>}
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
