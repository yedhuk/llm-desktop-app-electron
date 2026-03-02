import React, { useCallback, useState } from 'react';

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: '40px',
  },
  zone: (isDragging) => ({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    maxWidth: '480px',
    minHeight: '260px',
    border: `2px dashed ${isDragging ? '#6366f1' : '#334155'}`,
    borderRadius: '16px',
    backgroundColor: isDragging ? '#1e1b4b' : '#0d1117',
    cursor: 'pointer',
    transition: 'all 0.2s',
    padding: '40px 24px',
    gap: '16px',
  }),
  icon: {
    fontSize: '48px',
    opacity: 0.7,
  },
  title: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#e2e8f0',
  },
  subtitle: {
    fontSize: '13px',
    color: '#64748b',
    textAlign: 'center',
  },
  browseBtn: {
    padding: '8px 20px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#6366f1',
    color: '#fff',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    marginTop: '8px',
  },
  progressContainer: {
    width: '100%',
    maxWidth: '480px',
    textAlign: 'center',
  },
  progressLabel: {
    fontSize: '14px',
    color: '#94a3b8',
    marginBottom: '12px',
  },
  progressBar: {
    width: '100%',
    height: '6px',
    backgroundColor: '#1e293b',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  progressFill: (pct) => ({
    height: '100%',
    width: `${pct}%`,
    backgroundColor: '#6366f1',
    borderRadius: '3px',
    transition: 'width 0.3s ease',
  }),
  errorBox: {
    maxWidth: '480px',
    padding: '12px 16px',
    borderRadius: '8px',
    backgroundColor: '#1a0a0a',
    border: '1px solid #7f1d1d',
    color: '#fca5a5',
    fontSize: '13px',
    textAlign: 'center',
    marginTop: '16px',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '3px solid #1e293b',
    borderTop: '3px solid #6366f1',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
    margin: '0 auto 16px',
  },
};

export function UploadZone({ state, progress, error, onUpload }) {
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback((file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert('Please select a PDF file.');
      return;
    }
    onUpload(file);
  }, [onUpload]);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  }, [handleFile]);

  const onDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = () => setIsDragging(false);

  const onFileInput = (e) => handleFile(e.target.files[0]);

  if (state === 'uploading' || state === 'processing') {
    return (
      <div style={styles.container}>
        <div style={styles.progressContainer}>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          {state === 'processing' ? (
            <>
              <div style={styles.spinner} />
              <div style={styles.progressLabel}>Analyzing document with AI…</div>
              <div style={{ fontSize: '12px', color: '#475569' }}>This may take 15–60 seconds</div>
            </>
          ) : (
            <>
              <div style={styles.progressLabel}>Uploading… {progress}%</div>
              <div style={styles.progressBar}>
                <div style={styles.progressFill(progress)} />
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div
        style={styles.zone(isDragging)}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => document.getElementById('pdf-input').click()}
      >
        <span style={styles.icon}>📄</span>
        <span style={styles.title}>Drop your PDF here</span>
        <span style={styles.subtitle}>
          Or click to browse. The document will be analyzed by Azure OpenAI to extract its outline.
        </span>
        <button
          style={styles.browseBtn}
          onClick={(e) => { e.stopPropagation(); document.getElementById('pdf-input').click(); }}
        >
          Browse PDF
        </button>
        <input
          id="pdf-input"
          type="file"
          accept=".pdf"
          style={{ display: 'none' }}
          onChange={onFileInput}
        />
      </div>
      {state === 'error' && error && (
        <div style={styles.errorBox}>
          <strong>Error:</strong> {error}
        </div>
      )}
    </div>
  );
}
