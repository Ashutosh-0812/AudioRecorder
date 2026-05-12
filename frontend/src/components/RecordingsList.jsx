import { useEffect, useRef, useState } from 'react';
import { Settings } from 'lucide-react';

export function RecordingsList({ recordings, onGoBack, onLogout, session }) {
  const [activeRecording, setActiveRecording] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setActiveRecording(null);
        setMenuOpen(false);
      }
    }

    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener('keydown', handleEscape);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const shouldLock = Boolean(activeRecording);
    document.body.classList.toggle('modal-open', shouldLock);
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [activeRecording]);

  function openDetails(recording) {
    setActiveRecording(recording);
  }

  function closeDetails() {
    setActiveRecording(null);
  }

  return (
    <section className="records-shell">
      <div className="device-frame records-frame">
        <header className="app-header records-header">
          <button type="button" className="back-button" onClick={onGoBack}>
            Back
          </button>
          <h1>Recordings</h1>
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

        <div className="records-list">
          {recordings.length === 0 ? (
            <p className="empty-state">No recordings saved yet.</p>
          ) : (
            recordings.map((item) => (
              <article
                className="record-row"
                key={item.id}
                onClick={() => openDetails(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openDetails(item);
                  }
                }}
              >
                <div className="record-icon">REC</div>
                <div className="record-content">
                  <strong>{item.fileName}</strong>
                  <p>{formatListMeta(item)}</p>
                </div>
              </article>
            ))
          )}
        </div>
      </div>

      {activeRecording && (
        <div className="modal-overlay" onClick={closeDetails}>
          <div className="modal-card recording-modal" onClick={(event) => event.stopPropagation()}>
            <div className="section-head">
              <h3>{activeRecording.fileName}</h3>
              <button type="button" className="ghost-button" onClick={closeDetails}>
                Close
              </button>
            </div>

            <div className="recording-modal-meta">
              <p>
                <strong>User:</strong> {session?.name || session?.email || 'Unknown user'}
              </p>
              <p>
                <strong>Mode:</strong> {activeRecording.modeLabel}
              </p>
              <p>
                <strong>Keywords:</strong> {activeRecording.keywords || 'No keywords'}
              </p>
            </div>

            <div className="recording-modal-audio">
              <audio controls src={activeRecording.audioUrl} />
            </div>

            <div className="recording-modal-transcript">
              <p className="panel-label">Full transcript</p>
              <p>{activeRecording.transcript || 'Transcript not available yet.'}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function formatListMeta(item) {
  const date = item.createdAt ? new Date(item.createdAt) : null;
  const dateLabel = date && !Number.isNaN(date.getTime())
    ? date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
    : 'No date';
  return `${dateLabel} · ${item.modeLabel || 'Mode'} · ${item.speakerCount || 1} speaker(s)`;
}
