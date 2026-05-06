const AUTH_STORAGE_KEY = 'audio-recorder-auth';
const USER_STORAGE_KEY = 'audio-recorder-user';
const RECORDINGS_STORAGE_KEY = 'audio-recorder-recordings';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const MODE_LABELS = {
  solo: 'Solo',
  interview: 'Interview',
  meeting: 'Meeting',
  lecture: 'Lecture',
  dictation: 'Dictation',
  singing: 'Singing'
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function createError(message) {
  return new Error(message);
}

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = payload?.message || 'Request failed';
    throw createError(message);
  }

  return payload?.data ?? null;
}

function storeSession(session) {
  writeJson(AUTH_STORAGE_KEY, session);
  return session;
}

function getAuthToken() {
  return readJson(AUTH_STORAGE_KEY, null)?.token || '';
}

function buildAuthHeaders(headers = {}) {
  const token = getAuthToken();

  if (!token) {
    return headers;
  }

  return {
    ...headers,
    Authorization: `Bearer ${token}`
  };
}

function normalizeRecording(recording) {
  if (!recording) {
    return null;
  }

  return {
    id: recording.id || recording._id || crypto.randomUUID(),
    fileName: recording.fileName || recording.name || 'Untitled recording',
    mode: recording.mode || 'solo',
    modeLabel: recording.modeLabel || MODE_LABELS[recording.mode] || recording.mode || 'Solo',
    keywords: Array.isArray(recording.keywords) ? recording.keywords.join(', ') : String(recording.keywords || ''),
    speakerCount: recording.speakerCount || 1,
    speakers: recording.speakers || [],
    audioUrl: recording.audioUrl || recording.audio?.secureUrl || '',
    transcript: recording.transcript || '',
    summary: recording.summary || '',
    status: recording.status || 'uploaded',
    createdAt: recording.createdAt || new Date().toISOString(),
    originalFileName: recording.originalFileName || ''
  };
}

export const authApi = {
  getSession() {
    return readJson(AUTH_STORAGE_KEY, null);
  },
  async register({ name, email, password }) {
    const users = readJson(USER_STORAGE_KEY, []);
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!name || !normalizedEmail || !password) {
      throw createError('Name, email, and password are required.');
    }

    if (users.some((user) => user.email === normalizedEmail)) {
      throw createError('This email is already registered.');
    }

    const user = {
      id: crypto.randomUUID(),
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      role: 'user'
    };

    const session = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: ''
    };

    writeJson(USER_STORAGE_KEY, [...users, user]);

    try {
      const backendUser = await requestJson('/register', {
        method: 'POST',
        body: JSON.stringify({ name, email: normalizedEmail, password })
      });

      const nextSession = backendUser || session;
      storeSession(nextSession);
      return nextSession;
    } catch (error) {
      console.warn('Backend register failed, using local storage fallback', error);
      return session;
    }
  },
  async login({ email, password }) {
    const users = readJson(USER_STORAGE_KEY, []);
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const user = users.find((item) => item.email === normalizedEmail && item.password === password);

    try {
      const backendUser = await requestJson('/login', {
        method: 'POST',
        body: JSON.stringify({ email: normalizedEmail, password })
      });

      if (backendUser) {
        return storeSession(backendUser);
      }
    } catch (error) {
      if (!user) {
        throw createError('Invalid email or password. Please register first if you do not have an account.');
      }

      const session = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: ''
      };

      return storeSession(session);
    }

    if (!user) {
      throw createError('Invalid email or password. Please register first if you do not have an account.');
    }

    const session = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: ''
    };

    return storeSession(session);
  },
  logout() {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
};

export const recordingsApi = {
  async list() {
    try {
      const response = await fetch(`${API_BASE_URL}/recordings`, {
        headers: buildAuthHeaders()
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(payload?.message || 'Failed to fetch recordings');
      }

      const recordings = Array.isArray(payload?.data) ? payload.data.map(normalizeRecording).filter(Boolean) : [];
      if (recordings.length > 0) {
        writeJson(RECORDINGS_STORAGE_KEY, recordings);
      }
      return recordings;
    } catch (error) {
      console.warn('Backend recordings list unavailable, using local storage', error);
      return readJson(RECORDINGS_STORAGE_KEY, []);
    }
  },
  async save(recording) {
    const current = readJson(RECORDINGS_STORAGE_KEY, []);

    if (!recording.audioBlob) {
      const next = [{ id: crypto.randomUUID(), ...recording }, ...current];
      writeJson(RECORDINGS_STORAGE_KEY, next);
      return Promise.resolve(next[0]);
    }

    try {
      const formData = new FormData();
      formData.append('audio', recording.audioBlob, recording.audioName || 'recording.webm');
      formData.append('name', recording.fileName || recording.name || 'Untitled recording');
      formData.append('mode', recording.mode || 'solo');
      formData.append('keywords', recording.keywords || '');
      formData.append('speakerCount', String(recording.speakerCount || 1));
      formData.append('speakers', JSON.stringify(recording.speakers || []));

      const response = await fetch(`${API_BASE_URL}/recordings`, {
        method: 'POST',
        headers: buildAuthHeaders(),
        body: formData
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(payload?.message || 'Failed to save recording');
      }

      const saved = normalizeRecording(payload?.data);
      const next = [saved, ...current.filter((item) => item.id !== saved.id)];
      writeJson(RECORDINGS_STORAGE_KEY, next);
      return saved;
    } catch (error) {
      console.warn('Backend save unavailable, using local storage fallback', error);
      const next = [{ id: crypto.randomUUID(), ...recording }, ...current];
      writeJson(RECORDINGS_STORAGE_KEY, next);
      return next[0];
    }
  },
  async transcribe(recordingId) {
    try {
      const response = await fetch(`${API_BASE_URL}/recordings/${recordingId}/transcribe`, {
        method: 'POST',
        headers: buildAuthHeaders({
          'Content-Type': 'application/json'
        })
      });

      if (!response.ok) {
        throw new Error('Transcription request failed');
      }

      const result = await response.json();
      return normalizeRecording(result.data);
    } catch (error) {
      console.warn('Transcription service unavailable, using local storage only', error);
      return null;
    }
  }
};

export { buildAuthHeaders, getAuthToken };
