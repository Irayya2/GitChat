/**
 * RepoInput.tsx – Modal to import a GitHub repository.
 */

import { useState } from 'react';
import { X, GitBranch, Loader2, ArrowRight } from 'lucide-react';
import { uploadRepo } from '../lib/api';

interface RepoInputProps {
  open: boolean;
  onClose: () => void;
  onImported: () => void;
}

export default function RepoInput({ open, onClose, onImported }: RepoInputProps) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const trimmed = url.trim();
    if (!trimmed) {
      setError('Please enter a GitHub URL');
      return;
    }

    if (!trimmed.includes('github.com')) {
      setError('Please enter a valid GitHub repository URL');
      return;
    }

    setLoading(true);
    try {
      await uploadRepo(trimmed);
      setUrl('');
      onImported();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to import repository');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(4px)',
      }}
      onClick={onClose}
    >
      <div
        className="animate-slide-up glass"
        style={{
          width: '100%',
          maxWidth: 520,
          borderRadius: 'var(--radius-lg)',
          padding: 32,
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: 4,
          }}
        >
          <X size={20} />
        </button>

        {/* Icon */}
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 'var(--radius-lg)',
            background: 'var(--accent-gradient)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 20,
          }}
        >
          <GitBranch size={28} color="white" />
        </div>

        <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 6 }}>
          Import Repository
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 24 }}>
          Paste a public GitHub repo URL. We'll clone it, analyze the code, and make it chat-ready.
        </p>

        <form onSubmit={handleSubmit}>
          <div
            style={{
              display: 'flex',
              gap: 8,
              background: 'var(--bg-input)',
              border: `1px solid ${error ? 'var(--error)' : 'var(--border)'}`,
              borderRadius: 'var(--radius-md)',
              padding: '4px 4px 4px 14px',
              alignItems: 'center',
              transition: 'border-color 0.2s',
            }}
          >
            <GitBranch size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            <input
              type="text"
              value={url}
              onChange={(e) => { setUrl(e.target.value); setError(''); }}
              placeholder="https://github.com/user/repo"
              disabled={loading}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--text-primary)',
                fontSize: '0.9rem',
                fontFamily: 'var(--font-sans)',
                padding: '10px 0',
              }}
            />
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '10px 18px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: 'var(--accent-gradient)',
                color: 'white',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.85rem',
                fontFamily: 'var(--font-sans)',
                opacity: loading ? 0.7 : 1,
                transition: 'opacity 0.2s',
              }}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  Import
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>

          {error && (
            <p style={{ color: 'var(--error)', fontSize: '0.8rem', marginTop: 8 }}>
              {error}
            </p>
          )}
        </form>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 16 }}>
          💡 Try: <code style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-secondary)' }}>
            https://github.com/expressjs/express
          </code>
        </p>
      </div>
    </div>
  );
}
