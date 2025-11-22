'use client';

import { useState, useEffect } from 'react';
import { TEST_AUDIO_URLS, getFileName } from '@/lib/test-audio-urls';
import { UploadStatus } from '@/types/api-types';

const CHUNK_SIZE = 512 * 1024;
const API_BASE = '/api';

interface UploadState {
  url: string;
  uploadId: string | null;
  status: UploadStatus | null;
  chunksUploaded: number;
  totalChunks: number;
  error: string | null;
}

export default function Dashboard() {
  const [uploads, setUploads] = useState<UploadState[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  async function startAll() {
    setIsRunning(true);

    // Initialize upload states
    const initialStates: UploadState[] = TEST_AUDIO_URLS.map(url => ({
      url,
      uploadId: null,
      status: null,
      chunksUploaded: 0,
      totalChunks: 0,
      error: null,
    }));
    setUploads(initialStates);

    // Start all uploads concurrently
    await Promise.all(
      TEST_AUDIO_URLS.map((url, index) => uploadFile(url, index))
    );

    setIsRunning(false);
  }

  async function uploadFile(url: string, index: number) {
    try {
      // Download audio
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = new Uint8Array(arrayBuffer);

      // Calculate chunks
      const totalChunks = Math.ceil(audioBuffer.length / CHUNK_SIZE);

      // Start upload session
      const startRes = await fetch(`${API_BASE}/start`, { method: 'POST' });
      const startData = await startRes.json();
      const uploadId = startData.data.uploadId;

      updateUpload(index, { uploadId, totalChunks, status: UploadStatus.Uploading });

      // Upload chunks
      for (let i = 0; i < totalChunks; i++) {
        const start = i * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, audioBuffer.length);
        const chunk = audioBuffer.slice(start, end);

        const formData = new FormData();
        formData.append('uploadId', uploadId);
        formData.append('chunkIndex', i.toString());
        formData.append('data', new Blob([chunk]), `chunk-${i}.mp3`);

        await fetch(`${API_BASE}/part`, { method: 'POST', body: formData });

        updateUpload(index, { chunksUploaded: i + 1 });
      }

      // Complete
      await fetch(`${API_BASE}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uploadId }),
      });

      // Get final status
      const statusRes = await fetch(`${API_BASE}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uploadId }),
      });
      const statusData = await statusRes.json();

      updateUpload(index, { status: statusData.data.status });
    } catch (error) {
      updateUpload(index, { error: (error as Error).message });
    }
  }

  function updateUpload(index: number, partial: Partial<UploadState>) {
    setUploads(prev => {
      const next = [...prev];
      next[index] = { ...next[index], ...partial };
      return next;
    });
  }

  function getStatusLabel(status: UploadStatus | null): string {
    if (status === null) return 'Pending';
    if (status === UploadStatus.Uploading) return 'Uploading';
    if (status === UploadStatus.CompleteSignaled) return 'Complete Signaled';
    if (status === UploadStatus.Finalized) return 'Finalized';
    return 'Unknown';
  }

  function getStatusColor(status: UploadStatus | null): string {
    if (status === UploadStatus.Finalized) return 'bg-green-500';
    if (status === UploadStatus.CompleteSignaled) return 'bg-yellow-500';
    if (status === UploadStatus.Uploading) return 'bg-blue-500';
    return 'bg-gray-500';
  }

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Audio Upload Dashboard</h1>
          <button
            onClick={startAll}
            disabled={isRunning}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {isRunning ? 'Uploading...' : 'Start All Uploads'}
          </button>
          {uploads.length > 0 && (
            <span className="ml-4 text-gray-600">
              {uploads.filter(u => u.status === UploadStatus.Finalized).length} / {uploads.length} completed
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {uploads.map((upload, index) => (
            <div key={index} className="bg-white rounded-lg shadow p-4 border border-gray-200">
              <div className="text-sm font-semibold text-gray-800 mb-2 truncate" title={getFileName(upload.url)}>
                {getFileName(upload.url)}
              </div>

              {upload.error ? (
                <div className="text-red-500 text-xs">{upload.error}</div>
              ) : (
                <>
                  <div className="text-xs text-gray-500 mb-2">
                    {upload.uploadId ? upload.uploadId.slice(0, 8) : 'Pending...'}
                  </div>

                  <div className="mb-2">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getStatusColor(upload.status)}`}
                        style={{
                          width: upload.totalChunks > 0
                            ? `${(upload.chunksUploaded / upload.totalChunks) * 100}%`
                            : '0%'
                        }}
                      />
                    </div>
                  </div>

                  <div className="text-xs text-gray-600">
                    {upload.totalChunks > 0 && (
                      <div>Chunks: {upload.chunksUploaded} / {upload.totalChunks}</div>
                    )}
                    <div>Status: {getStatusLabel(upload.status)}</div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
