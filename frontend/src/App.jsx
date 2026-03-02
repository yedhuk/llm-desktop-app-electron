import React, { useState, useEffect } from 'react';
import { UploadZone } from './components/UploadZone.jsx';
import { TreeView } from './components/TreeView.jsx';
import { SettingsModal } from './components/SettingsModal.jsx';
import { useUpload } from './hooks/useUpload.js';
import { useSettings } from './hooks/useSettings.js';

const headerStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '0 20px',
  height: '52px',
  borderBottom: '1px solid #1e293b',
  backgroundColor: '#0d1117',
  flexShrink: 0,
  WebkitAppRegion: 'drag',
};

const logoStyle = {
  fontSize: '15px',
  fontWeight: '700',
  color: '#e2e8f0',
  letterSpacing: '-0.01em',
};

const settingsBtnStyle = {
  padding: '5px 12px',
  borderRadius: '6px',
  border: '1px solid #1e293b',
  backgroundColor: 'transparent',
  color: '#94a3b8',
  fontSize: '13px',
  cursor: 'pointer',
  WebkitAppRegion: 'no-drag',
};

export default function App() {
  const { state, progress, result, error, upload, reset } = useUpload();
  const { settings, loading: settingsLoading, saving, load: loadSettings, save: saveSettings } = useSettings();
  const [showSettings, setShowSettings] = useState(false);

  const openSettings = () => {
    loadSettings();
    setShowSettings(true);
  };

  const handleSave = async (payload) => {
    const ok = await saveSettings(payload);
    if (ok) setShowSettings(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      {/* Header */}
      <header style={headerStyle}>
        <span style={logoStyle}>PDF Outline Extractor</span>
        <button style={settingsBtnStyle} onClick={openSettings}>
          ⚙ Settings
        </button>
      </header>

      {/* Main content */}
      <main style={{ flex: 1, overflow: 'hidden' }}>
        {state === 'done' && result ? (
          <TreeView result={result} onReset={reset} />
        ) : (
          <UploadZone state={state} progress={progress} error={error} onUpload={upload} />
        )}
      </main>

      {/* Settings modal */}
      {showSettings && (
        <SettingsModal
          settings={settings}
          saving={saving}
          onSave={handleSave}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
