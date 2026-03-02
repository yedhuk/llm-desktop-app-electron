import React, { useEffect, useState } from 'react';

const overlay = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0,0,0,0.7)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
};

const modal = {
  backgroundColor: '#0d1117',
  border: '1px solid #1e293b',
  borderRadius: '12px',
  padding: '28px',
  width: '100%',
  maxWidth: '480px',
  display: 'flex',
  flexDirection: 'column',
  gap: '20px',
};

const fieldStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
};

const labelStyle = {
  fontSize: '12px',
  fontWeight: '600',
  color: '#94a3b8',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

const inputStyle = {
  padding: '9px 12px',
  borderRadius: '6px',
  border: '1px solid #1e293b',
  backgroundColor: '#0f1117',
  color: '#e2e8f0',
  fontSize: '13px',
  outline: 'none',
  width: '100%',
};

const hintStyle = {
  fontSize: '11px',
  color: '#475569',
};

export function SettingsModal({ settings, saving, onSave, onClose }) {
  const [form, setForm] = useState({
    azure_endpoint: '',
    azure_api_key: '',
    azure_deployment: '',
    azure_api_version: '',
  });

  useEffect(() => {
    if (settings) {
      setForm({
        azure_endpoint: settings.azure_endpoint || '',
        azure_api_key: '',
        azure_deployment: settings.azure_deployment || '',
        azure_api_version: settings.azure_api_version || '',
      });
    }
  }, [settings]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {};
    if (form.azure_endpoint) payload.azure_endpoint = form.azure_endpoint;
    if (form.azure_api_key) payload.azure_api_key = form.azure_api_key;
    if (form.azure_deployment) payload.azure_deployment = form.azure_deployment;
    if (form.azure_api_version) payload.azure_api_version = form.azure_api_version;
    onSave(payload);
  };

  return (
    <div style={overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={modal}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#e2e8f0' }}>Azure OpenAI Settings</h2>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '20px', cursor: 'pointer' }}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={fieldStyle}>
            <label style={labelStyle}>Endpoint</label>
            <input
              style={inputStyle}
              value={form.azure_endpoint}
              onChange={set('azure_endpoint')}
              placeholder="https://your-resource.openai.azure.com/"
            />
            {settings?.azure_endpoint && (
              <span style={hintStyle}>Current: {settings.azure_endpoint}</span>
            )}
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>API Key</label>
            <input
              style={inputStyle}
              type="password"
              value={form.azure_api_key}
              onChange={set('azure_api_key')}
              placeholder="Enter new key to update"
            />
            {settings?.azure_api_key_masked && (
              <span style={hintStyle}>Current: {settings.azure_api_key_masked}</span>
            )}
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Deployment Name</label>
            <input
              style={inputStyle}
              value={form.azure_deployment}
              onChange={set('azure_deployment')}
              placeholder="gpt-4-1"
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>API Version</label>
            <input
              style={inputStyle}
              value={form.azure_api_version}
              onChange={set('azure_api_version')}
              placeholder="2024-12-01-preview"
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '4px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '8px 16px',
                borderRadius: '6px',
                border: '1px solid #1e293b',
                background: 'transparent',
                color: '#94a3b8',
                cursor: 'pointer',
                fontSize: '13px',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                padding: '8px 20px',
                borderRadius: '6px',
                border: 'none',
                background: saving ? '#3730a3' : '#6366f1',
                color: '#fff',
                cursor: saving ? 'not-allowed' : 'pointer',
                fontSize: '13px',
                fontWeight: '500',
              }}
            >
              {saving ? 'Saving…' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
