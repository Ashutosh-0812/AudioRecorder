import { useEffect, useRef, useState } from 'react';

export function TopNav({ session, onHome, onRecording, onLogout }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="top-nav">
      <button type="button" className="top-nav-brand" onClick={onHome}>
        <div className="brand-mark brand-mark-inline">
          <span />
        </div>
        <div>
          <div className="eyebrow eyebrow-dark">Audio Recorder</div>
          <h1>Workspace</h1>
        </div>
      </button>

      <div
        className={`user-menu ${open ? 'open' : ''}`}
        ref={menuRef}
      >
        <button type="button" className="user-button" onClick={() => setOpen((current) => !current)} aria-haspopup="menu" aria-expanded={open}>
          <span className="user-avatar">{(session?.name || session?.email || 'U').charAt(0).toUpperCase()}</span>
          <span className="user-meta">
            <strong>{session?.name || 'User'}</strong>
            <small>{session?.email}</small>
          </span>
          <span className="user-caret">▾</span>
        </button>

        <div className="user-dropdown" role="menu">
          <button
            type="button"
            className="dropdown-item"
            onClick={() => {
              setOpen(false);
              onRecording();
            }}
          >
            Recording
          </button>
          <button
            type="button"
            className="dropdown-item danger"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
