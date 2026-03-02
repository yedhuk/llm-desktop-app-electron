import axios from 'axios';

async function getBackendPort() {
  if (window.electronAPI) {
    return await window.electronAPI.getBackendPort();
  }
  return 8765;
}

let _client = null;

async function getClient() {
  if (!_client) {
    const port = await getBackendPort();
    _client = axios.create({
      baseURL: `http://localhost:${port}`,
      timeout: 120000,
    });
  }
  return _client;
}

export async function uploadPDF(file, onProgress) {
  const client = await getClient();
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await client.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    },
  });
  return data;
}

export async function getSettings() {
  const client = await getClient();
  const { data } = await client.get('/settings');
  return data;
}

export async function saveSettings(payload) {
  const client = await getClient();
  const { data } = await client.post('/settings', payload);
  return data;
}
