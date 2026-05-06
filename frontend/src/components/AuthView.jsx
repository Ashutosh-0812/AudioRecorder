export function AuthView({
  authTab,
  setAuthTab,
  credentials,
  setCredentials,
  onRegister,
  onLogin,
  statusMessage,
  errorMessage,
  isBusy
}) {
  return (
    <section className="auth-shell">
      <div className="auth-card">
        <div className="brand-mark">
          <span />
        </div>
        <h1>Sound Recorder</h1>
        <p>Register, log in, choose a mode, record, and save your audio.</p>

        <div className="auth-toggle" role="tablist" aria-label="Authentication mode">
          <button className={authTab === 'login' ? 'active' : ''} onClick={() => setAuthTab('login')}>
            Login
          </button>
          <button className={authTab === 'register' ? 'active' : ''} onClick={() => setAuthTab('register')}>
            Register
          </button>
        </div>

        <form className="auth-form" onSubmit={authTab === 'login' ? onLogin : onRegister}>
          {authTab === 'register' && (
            <label>
              Name
              <input
                value={credentials.name}
                onChange={(event) => setCredentials((current) => ({ ...current, name: event.target.value }))}
                placeholder="Your name"
                autoComplete="name"
              />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              value={credentials.email}
              onChange={(event) => setCredentials((current) => ({ ...current, email: event.target.value }))}
              placeholder="name@example.com"
              autoComplete="email"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={credentials.password}
              onChange={(event) => setCredentials((current) => ({ ...current, password: event.target.value }))}
              placeholder="••••••••"
              autoComplete={authTab === 'login' ? 'current-password' : 'new-password'}
            />
          </label>

          {errorMessage && <div className="message error">{errorMessage}</div>}
          {statusMessage && <div className="message success">{statusMessage}</div>}

          <button className="primary-button" disabled={isBusy} type="submit">
            {isBusy ? 'Please wait...' : authTab === 'login' ? 'Login' : 'Create account'}
          </button>
        </form>
      </div>
    </section>
  );
}
