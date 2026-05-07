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

async function transcribeAudioWithOpenAI(audioUrl, mode) {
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
    throw new Error(`Audio transcription failed with OpenAI: ${error.message}`);
  }
}

async function transcribeAudioWithSargam(audioUrl, mode) {
  if (!config.sargam.apiKey) {
    throw new Error('Sargam API key not configured');
  }

  try {
    // Download audio from URL
    const audioBuffer = await downloadAudio(audioUrl);
    
    // Use Sargam API for transcription
    const formData = new FormData();
    const blob = new Blob([audioBuffer], { type: 'audio/webm' });
    formData.append('file', blob, `audio_${Date.now()}.webm`);
    formData.append('language', mode === 'dictation' ? 'en' : 'auto');

    const response = await fetch('https://api.sargamtech.com/v1/transcribe', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.sargam.apiKey}`
      },
      body: formData
    });

    const responseText = await response.text();

    if (!response.ok) {
      let errorDetails = responseText.trim();

      try {
        const parsed = JSON.parse(responseText);
        errorDetails = parsed.message || parsed.error || parsed.detail || errorDetails;
      } catch {
        // Keep the raw body text when the API does not return JSON.
      }

      const error = new Error(
        `Sargam API error (${response.status}${response.statusText ? ` ${response.statusText}` : ''})${errorDetails ? `: ${errorDetails}` : ''}`
      );
      error.statusCode = response.status;
      throw error;
    }

    let data = {};

    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      data = { transcript: responseText };
    }

    return data.transcript || data.text || responseText;
  } catch (error) {
    throw new Error(`Audio transcription failed with Sargam: ${error.message}`);
  }
}

async function transcribeAudio(audioUrl, mode, transcriptionModel = 'openai') {
  const model = String(transcriptionModel).toLowerCase();
  
  if (model === 'sargam') {
    return transcribeAudioWithSargam(audioUrl, mode);
  } else if (model === 'openai') {
    return transcribeAudioWithOpenAI(audioUrl, mode);
  } else {
    throw new Error(`Unknown transcription model: ${model}. Must be 'openai' or 'sargam'`);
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

async function refineTranscript(transcript, keywords, mode, speakerCount = 1) {
  let instructions = 'Review and refine the following transcript. Ensure accuracy and clarity.';

  if (keywords && keywords.length > 0) {
    instructions += ` Pay special attention to these keywords: ${keywords.join(', ')}.`;
  }

  if (mode === 'dictation') {
    instructions += ' Remove all disfluencies (ums, ahs, false starts) and produce clean prose.';
  } else if (mode === 'singing') {
    instructions += ' Preserve line breaks and use minimal punctuation.';
  } else if ((mode === 'interview' || mode === 'meeting') && speakerCount > 1) {
    instructions += ` Format dialogue with neutral speaker labels as Speaker 1 to Speaker ${speakerCount} when speaker turns are clear.`;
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
