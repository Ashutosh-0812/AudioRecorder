export function SpeakerEditor({ speakers, onUpdateSpeaker, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h3>Speaker Names</h3>
        <div className="speaker-list">
          {speakers.map((speaker, index) => (
            <div key={speaker.id} className="speaker-item">
              <label>
                Speaker {index + 1} name
                <input
                  value={speaker.name}
                  onChange={(e) => onUpdateSpeaker(index, 'name', e.target.value)}
                  placeholder={`Speaker ${index + 1}`}
                />
              </label>
              <label>
                Role
                <input
                  value={speaker.role}
                  onChange={(e) => onUpdateSpeaker(index, 'role', e.target.value)}
                  placeholder="e.g., Interviewer, Candidate"
                />
              </label>
            </div>
          ))}
        </div>
        <button type="button" className="primary-button" onClick={onClose}>
          Done
        </button>
      </div>
    </div>
  );
}
