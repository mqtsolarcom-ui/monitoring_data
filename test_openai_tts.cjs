const fs = require('fs');
const https = require('https');

const OPENAI_API_KEY = 'YOUR_OPENAI_API_KEY_HERE';

const text = '目前發電狀況：同昌肉品發電 54.39 千瓦，今日發電 109.74 度。永沛斗六西平路發電 24.87 千瓦。';
const outputFile = '/home/jyhming40/.openclaw/workspace/monitoring/openai_tts_test.mp3';

const postData = JSON.stringify({
  model: 'tts-1',
  voice: 'alloy',
  input: text,
  response_format: 'mp3'
});

const options = {
  hostname: 'api.openai.com',
  path: '/v1/audio/speech',
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${OPENAI_API_KEY}`,
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

console.log('Testing OpenAI TTS...');
console.log('Text:', text);

const req = https.request(options, (res) => {
  if (res.statusCode !== 200) {
    console.error('Error:', res.statusCode, res.statusMessage);
    let errorData = '';
    res.on('data', chunk => errorData += chunk);
    res.on('end', () => console.error('Response:', errorData));
    return;
  }

  const chunks = [];
  res.on('data', chunk => chunks.push(chunk));
  res.on('end', () => {
    const buffer = Buffer.concat(chunks);
    fs.writeFileSync(outputFile, buffer);
    console.log('Saved to:', outputFile);
    console.log('File size:', buffer.length, 'bytes');
  });
});

req.on('error', (e) => {
  console.error('Request error:', e.message);
});

req.write(postData);
req.end();
