const validModes = new Set(['solo', 'interview', 'meeting', 'lecture', 'dictation', 'singing']);

function parseKeywords(value) {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseSpeakers(value) {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
}

function validateRecordingInput(body) {
  const errors = [];
  const name = String(body.name || '').trim();
  const mode = String(body.mode || 'solo').trim().toLowerCase();
  const speakerCount = Number(body.speakerCount || 1);
  const keywords = parseKeywords(body.keywords);
  const speakers = parseSpeakers(body.speakers);

  if (!name) {
    errors.push('name is required');
  }

  if (!validModes.has(mode)) {
    errors.push('mode must be one of solo, interview, meeting, lecture, dictation, singing');
  }

  if (!Number.isInteger(speakerCount) || speakerCount < 1) {
    errors.push('speakerCount must be a positive integer');
  }

  return {
    errors,
    value: {
      name,
      mode,
      keywords,
      speakerCount,
      speakers
    }
  };
}

module.exports = { validateRecordingInput, parseKeywords, parseSpeakers };
