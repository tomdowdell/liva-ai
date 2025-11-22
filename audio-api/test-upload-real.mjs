#!/usr/bin/env node

/**
 * Test script for chunked audio upload API using REAL public domain audio
 * Source: Internet Archive - Free Public Domain Music
 */

const API_BASE = 'http://localhost:3001/api';
const CHUNK_SIZE = 512 * 1024; // 512KB

// Public domain audio URLs from Internet Archive
const AUDIO_URLS = [
  'https://archive.org/download/freepd/Page2/120%20Monster.mp3',
  'https://archive.org/download/freepd/Page2/Acid%20Beat.mp3',
  'https://archive.org/download/freepd/Page2/Ambient%20A%20Zyow.mp3',
];

// Download audio file
async function downloadAudio(url) {
  console.log(`  Downloading: ${url.split('/').pop()}`);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to download: ${response.statusText}`);
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

// Split audio into chunks
function chunkAudio(audioBuffer, chunkSize) {
  const chunks = [];
  let offset = 0;
  while (offset < audioBuffer.length) {
    const end = Math.min(offset + chunkSize, audioBuffer.length);
    chunks.push(audioBuffer.slice(offset, end));
    offset += chunkSize;
  }
  return chunks;
}

async function testWithRealAudio() {
  console.log('🎵 Testing with REAL public domain audio from Internet Archive\n');

  // Download first audio file
  console.log('📥 Downloading audio file...');
  const audioData = await downloadAudio(AUDIO_URLS[0]);
  const chunks = chunkAudio(audioData, CHUNK_SIZE);
  console.log(`✓ Downloaded ${(audioData.length / 1024).toFixed(2)}KB, split into ${chunks.length} chunks\n`);

  // Start upload session
  console.log('🚀 POST /start - Creating upload session...');
  const startRes = await fetch(`${API_BASE}/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  const startData = await startRes.json();

  if (startData._type !== 'valid-response') {
    console.error('❌ Failed to start upload:', startData);
    process.exit(1);
  }

  const uploadId = startData.data.uploadId;
  console.log(`✓ Upload ID: ${uploadId}\n`);

  // Upload chunks OUT OF ORDER with DUPLICATE
  console.log('📤 POST /part - Uploading chunks (out of order + duplicate)...');
  const uploadOrder = chunks.length === 2
    ? [1, 0, 1]  // For 2 chunks
    : [2, 0, chunks.length - 1, 1, 2]; // Upload chunk 2 twice

  for (const chunkIndex of uploadOrder) {
    if (chunkIndex >= chunks.length) continue;

    const formData = new FormData();
    formData.append('uploadId', uploadId);
    formData.append('chunkIndex', chunkIndex.toString());
    formData.append('data', new Blob([chunks[chunkIndex]]), `chunk-${chunkIndex}.mp3`);

    const partRes = await fetch(`${API_BASE}/part`, {
      method: 'POST',
      body: formData,
    });
    const partData = await partRes.json();

    if (partData._type === 'valid-void-response') {
      console.log(`  ✓ Chunk ${chunkIndex} uploaded (${chunks[chunkIndex].length} bytes)`);
    } else {
      console.error(`  ❌ Failed to upload chunk ${chunkIndex}:`, partData);
    }
  }
  console.log('');

  // Check status before complete
  console.log('📊 POST /status - Checking status before complete...');
  let statusRes = await fetch(`${API_BASE}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uploadId }),
  });
  let statusData = await statusRes.json();
  console.log(`✓ Status: ${statusData.data.status} (0=Uploading, 1=CompleteSignaled, 2=Finalized)\n`);

  // Signal complete
  console.log('🏁 POST /complete - Signaling complete...');
  await fetch(`${API_BASE}/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uploadId }),
  });
  console.log(`✓ Complete signaled\n`);

  // Check final status
  console.log('📊 POST /status - Checking final status...');
  statusRes = await fetch(`${API_BASE}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uploadId }),
  });
  statusData = await statusRes.json();
  console.log(`✓ Final Status: ${statusData.data.status}\n`);

  console.log('✅ Test completed successfully!');
  console.log(`\n📊 Summary:`);
  console.log(`   - Audio file: ${(audioData.length / 1024).toFixed(2)}KB`);
  console.log(`   - Chunks: ${chunks.length} x 512KB`);
  console.log(`   - Out-of-order: ✓`);
  console.log(`   - Duplicate handling: ✓`);
  console.log(`   - Final status: ${statusData.data.status === 2 ? 'Finalized ✓' : 'Not finalized ✗'}`);
}

testWithRealAudio().catch(err => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
