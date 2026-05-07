export const MODES = [
  {
    key: 'solo',
    title: 'Solo',
    description: 'Single speaker, clean default transcript',
    notes: 'Default'
  },
  {
    key: 'interview',
    title: 'Interview',
    description: 'Two speakers with role separation',
    notes: 'Two speakers'
  },
  {
    key: 'meeting',
    title: 'Meeting',
    description: 'Multi-speaker discussion with turns',
    notes: 'N speakers'
  },
  {
    key: 'lecture',
    title: 'Lecture',
    description: 'Long-form speech and summaries',
    notes: 'Long-form'
  },
  {
    key: 'dictation',
    title: 'Dictation',
    description: 'Clean prose with stripped disfluencies',
    notes: 'Clean prose'
  },
  {
    key: 'singing',
    title: 'Singing',
    description: 'Line breaks and minimal punctuation',
    notes: 'Lyrics-friendly'
  }
];

export function ModeSelection({
  session,
  selectedMode,
  onModeSelect,
  mode,
  onContinue,
  recordingMeta,
  onSpeakerCountChange
}) {
  return (
    <section className="app-shell">

      <div className="content-grid">
        <aside className="panel intro-panel">
          <p className="panel-label">Step 1</p>
          <h3>Select a mode</h3>
          <p>Choose the recording mode that matches the way you want the transcript refined.</p>
          <div className="mode-summary">
            <span>{mode.title}</span>
            <small>{mode.description}</small>
          </div>

          {(selectedMode === 'interview' || selectedMode === 'meeting') && (
            <div className="speaker-config">
              {selectedMode === 'interview' ? (
                <label>
                  Number of speakers
                  <input type="number" value="2" disabled />
                </label>
              ) : (
                <label>
                  Number of speakers
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={recordingMeta.speakerCount}
                    onChange={(e) => onSpeakerCountChange(Number(e.target.value))}
                  />
                </label>
              )}
            </div>
          )}
        </aside>

        <main className="panel mode-grid-panel">
          <div className="section-head">
            <h3>Modes</h3>
            <button className="ghost-button" onClick={onContinue}>
              Continue
            </button>
          </div>
          <div className="mode-grid">
            {MODES.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`mode-card ${selectedMode === item.key ? 'selected' : ''}`}
                onClick={() => onModeSelect(item.key)}
              >
                <span>{item.title}</span>
                <strong>{item.notes}</strong>
                <small>{item.description}</small>
              </button>
            ))}
          </div>
        </main>
      </div>
    </section>
  );
}
