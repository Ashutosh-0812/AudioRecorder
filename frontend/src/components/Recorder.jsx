import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Settings, Square } from 'lucide-react';
import { MODES } from './ModeSelection';

export function Recorder({
  mode,
  selectedMode,
  elapsed,
  isRecording,
  isPaused,
  recordingMeta,
  setRecordingMeta,
  draftAudioUrl,
  isBusy,
  isTranscribing,
  onModeSelect,
  onStartRecording,
  onPauseRecording,
  onResumeRecording,
  onStopRecording,
  onSaveRecording,
  onOpenRecords,
  onLogout
}) {
  const [isModeOpen, setIsModeOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  function handleSaveClick() {
    setIsSaveModalOpen(true);
  }

  function handleConfirmSave() {
    setIsSaveModalOpen(false);
    onSaveRecording();
  }

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setIsModeOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    const shouldLock = isModeOpen || isSaveModalOpen;
    document.body.classList.toggle('modal-open', shouldLock);
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [isModeOpen, isSaveModalOpen]);

  return (
    <section className="recorder-shell">
      <div className="device-frame">
        <header className="app-header">
          <h1>Sound Recorder</h1>
          <div className={`settings-menu ${menuOpen ? 'open' : ''}`} ref={menuRef}>
            <button
              type="button"
              className="icon-only"
              onClick={() => setMenuOpen((current) => !current)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Settings"
            >
              <Settings size={20} />
            </button>
            <div className="menu-pop" role="menu">
              <button
                type="button"
                className="menu-item danger"
                onClick={() => {
                  setMenuOpen(false);
                  onLogout();
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        <div className="timer-block">
          <div className="timer-display">{formatTime(elapsed)}</div>
          <div className="timer-status">
            {isRecording ? (isPaused ? 'Paused' : 'Recording...') : 'Ready to record'}
          </div>
          <div className={`waveform ${isRecording && !isPaused ? 'active' : ''}`} aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>

        <button type="button" className="mode-pill" onClick={() => setIsModeOpen(true)}>
          {mode.title} Mode
        </button>

        <div className="control-strip">
          <div className="control-item">
            <button
              type="button"
              className="control-circle end"
              onClick={onStopRecording}
              disabled={!isRecording && !draftAudioUrl}
            >
              <Square size={18} />
            </button>
            <span className="control-label">End</span>
          </div>

          <div className="control-item">
            {!isRecording ? (
              <button type="button" className="control-circle primary" onClick={onStartRecording}>
                <Play size={22} />
              </button>
            ) : isPaused ? (
              <button type="button" className="control-circle primary" onClick={onResumeRecording}>
                <Play size={22} />
              </button>
            ) : (
              <button type="button" className="control-circle primary" onClick={onPauseRecording}>
                <Pause size={22} />
              </button>
            )}
            <span className="control-label">{isRecording ? (isPaused ? 'Resume' : 'Pause') : 'Record'}</span>
          </div>

          <div className="control-item">
            <button type="button" className="control-circle ghost" onClick={onOpenRecords}>
              <span className="list-dot" />
            </button>
            <span className="control-label">Records</span>
          </div>
        </div>

        {draftAudioUrl && (
          <button
            type="button"
            className="save-pill"
            onClick={handleSaveClick}
            disabled={isBusy}
          >
            {isBusy ? 'Saving...' : isTranscribing ? 'Generating transcript...' : 'Save recording'}
          </button>
        )}
      </div>

      {isModeOpen && (
        <div className="modal-overlay" onClick={() => setIsModeOpen(false)}>
          <div className="modal-card mode-modal" onClick={(event) => event.stopPropagation()}>
            <div className="section-head">
              <h3>Recording mode</h3>
              <button type="button" className="ghost-button" onClick={() => setIsModeOpen(false)}>
                Close
              </button>
            </div>
            <div className="mode-list">
              {MODES.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`mode-option ${selectedMode === item.key ? 'selected' : ''}`}
                  onClick={() => {
                    onModeSelect(item.key);
                    setIsModeOpen(false);
                  }}
                >
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {isSaveModalOpen && (
        <div className="modal-overlay" onClick={() => setIsSaveModalOpen(false)}>
          <div className="modal-card save-modal" onClick={(event) => event.stopPropagation()}>
            <div className="section-head">
              <h3>Recording information</h3>
              <button type="button" className="ghost-button" onClick={() => setIsSaveModalOpen(false)}>
                Cancel
              </button>
            </div>
            <div className="save-form">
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
                    <select
                      value={recordingMeta.speakerCount}
                      onChange={(event) =>
                        setRecordingMeta((current) => ({
                          ...current,
                          speakerCount: String(Number(event.target.value))
                        }))
                      }
                    >
                      {Array.from({ length: 5 }, (_, i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1}
                        </option>
                      ))}
                    </select>
                  )}
                </label>
              )}
              <button
                type="button"
                className="primary-button"
                onClick={handleConfirmSave}
                disabled={isBusy}
              >
                {isBusy ? 'Saving...' : 'Save recording'}
              </button>
            </div>
          </div>
        </div>
      )}

    </section>
  );
}

function formatTime(totalSeconds) {
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}
