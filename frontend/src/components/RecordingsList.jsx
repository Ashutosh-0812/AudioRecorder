import { useEffect, useState } from 'react';

export function RecordingsList({ recordings, onGoBack, session }) {
  const [activeRecording, setActiveRecording] = useState(null);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setActiveRecording(null);
      }
    }

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  function openDetails(recording) {
    setActiveRecording(recording);
  }

  function closeDetails() {
    setActiveRecording(null);
  }

  return (
    <section className="records-shell">
      <header className="topbar">
        <button className="ghost-button" onClick={onGoBack}>
          ← Back
        </button>
        <div>
          <div className="eyebrow">Saved files</div>
          <h2>Recordings</h2>
        </div>
      </header>

      <div className="records-list panel">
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
              <div className="record-icon">♪</div>
              <div className="record-content">
                <strong>{item.fileName}</strong>
                <p>
                  {item.modeLabel} · {item.keywords || 'No keywords'} · {item.speakerCount} speaker(s)
                </p>
                {item.transcript && (
                  <div className="transcript-preview">
                    <strong>Transcript:</strong>
                    <p>{item.transcript.substring(0, 150)}...</p>
                  </div>
                )}
              </div>
              <div
                className="record-audio"
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => event.stopPropagation()}
              >
                <audio controls src={item.audioUrl} />
              </div>
            </article>
          ))
        )}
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
