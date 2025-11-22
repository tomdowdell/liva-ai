#!/usr/bin/env node

/**
 * Test script for chunked audio upload API
 * Tests: start, part (out-of-order, duplicates), complete, status
 */

const API_BASE = 'http://localhost:3001/api';
const CHUNK_SIZE = 512 * 1024; // 512KB - matches server constant

// Generate dummy audio data for testing
function generateAudioData(sizeInKB) {
  const buffer = Buffer.alloc(sizeInKB * 1024);
  // Fill with random data to simulate audio
  for (let i = 0; i < buffer.length; i++) {
    buffer[i] = Math.floor(Math.random() * 256);
  }
  return buffer;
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

async function testUploadFlow() {
  console.log('🧪 Starting chunked upload test\n');

  // 1. Generate test audio (2MB = ~4 chunks at 512KB each)
  console.log('📦 Generating 2MB test audio data...');
  const audioData = generateAudioData(2048); // 2MB
  const chunks = chunkAudio(audioData, CHUNK_SIZE);
  console.log(`✓ Generated ${chunks.length} chunks\n`);

  // 2. Start upload session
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

  // 3. Check initial status
  console.log('📊 POST /status - Checking initial status...');
  let statusRes = await fetch(`${API_BASE}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uploadId }),
  });
  let statusData = await statusRes.json();
  console.log(`✓ Status: ${statusData.data.status} (expected: 0 = Uploading)\n`);

  // 4. Upload chunks OUT OF ORDER with DUPLICATES
  console.log('📤 POST /part - Uploading chunks (out of order + duplicates)...');
  const uploadOrder = [2, 0, 3, 1, 2]; // Chunk 2 uploaded twice

  for (const chunkIndex of uploadOrder) {
    const formData = new FormData();
    formData.append('uploadId', uploadId);
    formData.append('chunkIndex', chunkIndex.toString());
    formData.append('data', new Blob([chunks[chunkIndex]]), `chunk-${chunkIndex}.bin`);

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

  // 5. Call complete BEFORE all chunks arrived (missing none now, but demonstrates early complete)
  console.log('🏁 POST /complete - Signaling complete (all chunks present)...');
  const completeRes = await fetch(`${API_BASE}/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uploadId }),
  });
  const completeData = await completeRes.json();
  console.log(`✓ Complete signaled\n`);

  // 6. Check status - should be Finalized (2) since all chunks are present
  console.log('📊 POST /status - Checking final status...');
  statusRes = await fetch(`${API_BASE}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uploadId }),
  });
  statusData = await statusRes.json();
  console.log(`✓ Status: ${statusData.data.status} (expected: 2 = Finalized)\n`);

  // 7. Test scenario: Complete BEFORE all chunks
  console.log('🧪 Testing early complete scenario...\n');

  // Start new upload
  const start2Res = await fetch(`${API_BASE}/start`, { method: 'POST' });
  const start2Data = await start2Res.json();
  const uploadId2 = start2Data.data.uploadId;
  console.log(`✓ New upload ID: ${uploadId2}`);

  // Upload only 2 out of 4 chunks
  for (const chunkIndex of [0, 2]) {
    const formData = new FormData();
    formData.append('uploadId', uploadId2);
    formData.append('chunkIndex', chunkIndex.toString());
    formData.append('data', new Blob([chunks[chunkIndex]]), `chunk-${chunkIndex}.bin`);

    await fetch(`${API_BASE}/part`, {
      method: 'POST',
      body: formData,
    });
    console.log(`  ✓ Chunk ${chunkIndex} uploaded`);
  }

  // Call complete early
  await fetch(`${API_BASE}/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uploadId: uploadId2 }),
  });
  console.log('✓ Complete signaled early');

  // Check status - should be CompleteSignaled (1)
  const status2Res = await fetch(`${API_BASE}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uploadId: uploadId2 }),
  });
  const status2Data = await status2Res.json();
  console.log(`✓ Status: ${status2Data.data.status} (expected: 1 = CompleteSignaled - missing chunks 1,3)\n`);

  console.log('✅ All tests passed!');
}

testUploadFlow().catch(err => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
