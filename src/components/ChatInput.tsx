/**
 * ChatInput.tsx – Text input + send button for the chat interface.
 */

import { useState, useRef, useEffect } from 'react';
import { Send, Loader2 } from 'lucide-react';

interface ChatInputProps {
  onSend: (question: string) => void;
  loading: boolean;
  disabled?: boolean;
}

export default function ChatInput({ onSend, loading, disabled }: ChatInputProps) {
  const [text, setText] = useState('');
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize the textarea
  useEffect(() => {
    const ta = textAreaRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = Math.min(ta.scrollHeight, 160) + 'px';
    }
  }, [text]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || loading || disabled) return;
    onSend(trimmed);
    setText('');
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: 'flex',
        gap: 10,
        padding: '16px 24px',
        background: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border)',
        alignItems: 'flex-end',
      }}
    >
      <textarea
        ref={textAreaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={
          disabled
            ? 'Waiting for repository to finish indexing...'
            : 'Ask something about this repo...'
        }
        disabled={loading || disabled}
        rows={1}
        style={{
          flex: 1,
          background: 'var(--bg-input)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          padding: '12px 16px',
          color: 'var(--text-primary)',
          fontSize: '0.9rem',
          fontFamily: 'var(--font-sans)',
          resize: 'none',
          outline: 'none',
          lineHeight: 1.6,
          transition: 'border-color 0.2s',
          maxHeight: 160,
        }}
        onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--accent-primary)')}
        onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
      />

      <button
        type="submit"
        disabled={loading || disabled || !text.trim()}
        style={{
          width: 44,
          height: 44,
          borderRadius: 'var(--radius-md)',
          border: 'none',
          background:
            loading || disabled || !text.trim()
              ? 'var(--bg-tertiary)'
              : 'var(--accent-gradient)',
          color: loading || disabled || !text.trim() ? 'var(--text-muted)' : 'white',
          cursor: loading || disabled || !text.trim() ? 'not-allowed' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.2s',
          flexShrink: 0,
        }}
      >
        {loading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
      </button>
    </form>
  );
}
