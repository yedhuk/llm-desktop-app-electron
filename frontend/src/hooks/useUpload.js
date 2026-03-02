import { useState, useCallback } from 'react';
import { uploadPDF } from '../api/client.js';

// States: idle | uploading | processing | done | error
export function useUpload() {
  const [state, setState] = useState('idle');
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const upload = useCallback(async (file) => {
    setState('uploading');
    setProgress(0);
    setError(null);
    setResult(null);

    try {
      const data = await uploadPDF(file, (pct) => {
        setProgress(pct);
        if (pct === 100) setState('processing');
      });
      setResult(data);
      setState('done');
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Upload failed';
      setError(msg);
      setState('error');
    }
  }, []);

  const reset = useCallback(() => {
    setState('idle');
    setProgress(0);
    setResult(null);
    setError(null);
  }, []);

  return { state, progress, result, error, upload, reset };
}
