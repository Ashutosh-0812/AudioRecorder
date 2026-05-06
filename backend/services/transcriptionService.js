const fs = require('fs');
const path = require('path');
const os = require('os');
const https = require('https');
const { OpenAI } = require('openai');
const { config } = require('../properties');

const openai = new OpenAI({
  apiKey: config.openai.apiKey
});

async function downloadAudio(audioUrl) {
  return new Promise((resolve, reject) => {
    https.get(audioUrl, (response) => {
      const chunks = [];
      response.on('data', (chunk) => chunks.push(chunk));
      response.on('end', () => resolve(Buffer.concat(chunks)));
      response.on('error', reject);
    }).on('error', reject);
  });
}

async function transcribeAudio(audioUrl, mode) {
  if (!config.openai.apiKey) {
    throw new Error('OpenAI API key not configured');
  }

  try {
    // Download audio from URL
    const audioBuffer = await downloadAudio(audioUrl);
    
    // Create temporary file (cross-platform)
    const tempFile = path.join(os.tmpdir(), `audio_${Date.now()}.webm`);
    fs.writeFileSync(tempFile, audioBuffer);

    try {
      // Call Whisper API using OpenAI SDK
      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(tempFile),
        model: 'whisper-1',
        language: mode === 'dictation' ? 'en' : undefined
      });

      return transcription.text;
    } finally {
      // Clean up temp file
      if (fs.existsSync(tempFile)) {
        fs.unlinkSync(tempFile);
      }
    }
  } catch (error) {
    throw new Error(`Audio transcription failed: ${error.message}`);
  }
}

async function generateSummary(transcript, keywords) {
  const keywordString = keywords && keywords.length > 0 ? keywords.join(', ') : 'general topics';
  
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are an expert at creating concise, accurate summaries of transcripts.'
      },
      {
        role: 'user',
        content: `Summarize the following transcript in 2-3 sentences. Focus on these keywords: ${keywordString}.\n\nTranscript:\n${transcript}`
      }
    ],
    max_tokens: 200
  });

  return completion.choices[0].message.content;
}

async function refineTranscript(transcript, keywords, mode) {
  let instructions = 'Review and refine the following transcript. Ensure accuracy and clarity.';

  if (keywords && keywords.length > 0) {
    instructions += ` Pay special attention to these keywords: ${keywords.join(', ')}.`;
  }

  if (mode === 'dictation') {
    instructions += ' Remove all disfluencies (ums, ahs, false starts) and produce clean prose.';
  } else if (mode === 'singing') {
    instructions += ' Preserve line breaks and use minimal punctuation.';
  }

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are a transcription refinement expert. Correct errors while preserving the speaker intent.'
      },
      {
        role: 'user',
        content: `${instructions}\n\nTranscript:\n${transcript}`
      }
    ],
    max_tokens: 4000
  });

  return completion.choices[0].message.content;
}

module.exports = {
  transcribeAudio,
  generateSummary,
  refineTranscript
};
