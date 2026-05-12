export function AuthView({
  authTab,
  setAuthTab,
  credentials,
  setCredentials,
  onRegister,
  onLogin,
  isBusy
}) {
  return (
    <section className="auth-shell">
      <div className="device-frame auth-frame">
        <div className="brand-center">
          <span className="brand-dot" />
        </div>
        <h1>Sound Recorder</h1>
        <p className="muted">Log in to start recording and managing your audio.</p>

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
              placeholder="********"
              autoComplete={authTab === 'login' ? 'current-password' : 'new-password'}
            />
          </label>

          <button className="primary-button" disabled={isBusy} type="submit">
            {isBusy ? 'Please wait...' : authTab === 'login' ? 'Login' : 'Create account'}
          </button>
        </form>
      </div>
    </section>
  );
}
