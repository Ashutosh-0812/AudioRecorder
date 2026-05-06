export function RecordingsList({ session, recordings, onGoBack, onLogout }) {
  return (
    <section className="app-shell records-shell">
      <header className="topbar">
        <button className="ghost-button" onClick={onGoBack}>
          ← Back
        </button>
        <div>
          <div className="eyebrow">Saved files</div>
          <h2>Recordings</h2>
        </div>
        <button className="ghost-button" onClick={onLogout}>
          Logout
        </button>
      </header>

      <div className="records-list panel">
        {recordings.length === 0 ? (
          <p className="empty-state">No recordings saved yet.</p>
        ) : (
          recordings.map((item) => (
            <article className="record-row" key={item.id}>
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
                {item.summary && (
                  <div className="summary-preview">
                    <strong>Summary:</strong>
                    <p>{item.summary}</p>
                  </div>
                )}
              </div>
              <audio controls src={item.audioUrl} />
            </article>
          ))
        )}
      </div>
    </section>
  );
}
