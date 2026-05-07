const validModes = new Set(['solo', 'interview', 'meeting', 'lecture', 'dictation', 'singing']);
const validTranscriptionModels = new Set(['openai', 'sargam']);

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

function validateRecordingInput(body) {
  const errors = [];
  const name = String(body.name || '').trim();
  const mode = String(body.mode || 'solo').trim().toLowerCase();
  const rawSpeakerCount = Number(body.speakerCount || 1);
  const speakerCount = mode === 'interview' ? 2 : rawSpeakerCount;
  const keywords = parseKeywords(body.keywords);
  const transcriptionModel = String(body.transcriptionModel || 'openai').trim().toLowerCase();

  if (!name) {
    errors.push('name is required');
  }

  if (!validModes.has(mode)) {
    errors.push('mode must be one of solo, interview, meeting, lecture, dictation, singing');
  }

  if (!Number.isInteger(rawSpeakerCount) || rawSpeakerCount < 1) {
    errors.push('speakerCount must be a positive integer');
  }

  if (!validTranscriptionModels.has(transcriptionModel)) {
    errors.push('transcriptionModel must be either openai or sargam');
  }

  return {
    errors,
    value: {
      name,
      mode,
      keywords,
      speakerCount,
      transcriptionModel
    }
  };
}

module.exports = { validateRecordingInput, parseKeywords };
