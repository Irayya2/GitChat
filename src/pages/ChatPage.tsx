/**
 * ChatPage.tsx – Full chat interface for a specific repository.
 *
 * Shows message history, input box, and auto-scrolls on new messages.
 */

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, Sparkles, AlertCircle } from 'lucide-react';
import ChatMessage from '../components/ChatMessage';
import ChatInput from '../components/ChatInput';
import { getHistory, getRepo, askQuestion, type ChatMsg, type Repo } from '../lib/api';

const SUGGESTED_QUESTIONS = [
  '🏗️ How is this project structured?',
  '⚡ How does this project handle scalability?',
  '🔐 What authentication patterns are used?',
  '❤️ How does this repo handle high traffic likes?',
  '📦 What are the main dependencies?',
  '🧪 How is testing implemented?',
];

export default function ChatPage() {
  const { repoId } = useParams<{ repoId: string }>();
  const [repo, setRepo] = useState<Repo | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  // ── Load repo info + history ─────────────────────────
  useEffect(() => {
    if (!repoId) return;

    async function load() {
      try {
        const [r, hist] = await Promise.all([
          getRepo(repoId!),
          getHistory(repoId!),
        ]);
        setRepo(r);
        setMessages(hist);
      } catch {
        setError('Failed to load repository');
      }
    }

    load();
  }, [repoId]);

  // ── Auto-scroll ──────────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ── Send message ─────────────────────────────────────
  async function handleSend(question: string) {
    if (!repoId) return;
    setError('');
    setLoading(true);

    // Optimistic: add user message immediately
    const tempUserMsg: ChatMsg = {
      id: 'temp-' + Date.now(),
      repo_id: repoId,
      role: 'user',
      content: question,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const res = await askQuestion(repoId, question);
      // Replace temp message with real one, add assistant response
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== tempUserMsg.id),
        res.user_message,
        res.assistant_message,
      ]);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to get response');
      // Remove the temp message on error
      setMessages((prev) => prev.filter((m) => m.id !== tempUserMsg.id));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflow: 'hidden',
      }}
    >
      {/* ── Header ──────────────────────────── */}
      <div
        style={{
          padding: '14px 24px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-secondary)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <Sparkles size={18} style={{ color: 'var(--accent-secondary)' }} />
        <div>
          <h2 style={{ fontSize: '0.95rem', fontWeight: 700 }}>
            {repo?.name || 'Loading...'}
          </h2>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            {repo?.url || ''}
          </p>
        </div>
        {repo && repo.status !== 'ready' && (
          <div
            style={{
              marginLeft: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.75rem',
              color: 'var(--warning)',
            }}
          >
            <Loader2 size={14} className="animate-spin" />
            {repo.status === 'cloning' ? 'Cloning repository...' : 'Indexing code...'}
          </div>
        )}
      </div>

      {/* ── Messages Area ───────────────────── */}
      <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 16 }}>
        {messages.length === 0 && !loading ? (
          /* Empty state with suggested questions */
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              padding: 24,
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 'var(--radius-xl)',
                background: 'var(--accent-gradient)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 20,
              }}
            >
              <Sparkles size={32} color="white" />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 6 }}>
              Start chatting with this repo
            </h3>
            <p
              style={{
                color: 'var(--text-secondary)',
                fontSize: '0.9rem',
                marginBottom: 28,
                textAlign: 'center',
                maxWidth: 440,
              }}
            >
              Ask anything about the codebase. Architecture, implementation details,
              scaling patterns – I'll find the relevant code and explain.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: 10,
                width: '100%',
                maxWidth: 600,
              }}
            >
              {SUGGESTED_QUESTIONS.map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(q)}
                  disabled={repo?.status !== 'ready'}
                  style={{
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                    background: 'var(--bg-card)',
                    color: 'var(--text-secondary)',
                    fontSize: '0.82rem',
                    cursor: repo?.status === 'ready' ? 'pointer' : 'not-allowed',
                    fontFamily: 'var(--font-sans)',
                    textAlign: 'left',
                    transition: 'all 0.2s',
                    opacity: repo?.status === 'ready' ? 1 : 0.5,
                  }}
                  onMouseEnter={(e) => {
                    if (repo?.status === 'ready') {
                      e.currentTarget.style.borderColor = 'var(--accent-primary)';
                      e.currentTarget.style.color = 'var(--text-primary)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border)';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}

            {/* Loading indicator */}
            {loading && (
              <div
                className="animate-fade-in"
                style={{
                  display: 'flex',
                  gap: 12,
                  padding: '16px 24px',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Loader2
                    size={18}
                    className="animate-spin"
                    style={{ color: 'var(--accent-secondary)' }}
                  />
                </div>
                <div
                  style={{
                    padding: '12px 18px',
                    borderRadius: 'var(--radius-lg)',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-secondary)',
                    fontSize: '0.85rem',
                  }}
                >
                  Analyzing code and generating response...
                </div>
              </div>
            )}
          </>
        )}

        {/* Error message */}
        {error && (
          <div
            style={{
              display: 'flex',
              gap: 8,
              padding: '12px 24px',
              alignItems: 'center',
              color: 'var(--error)',
              fontSize: '0.85rem',
            }}
          >
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* ── Input ───────────────────────────── */}
      <ChatInput
        onSend={handleSend}
        loading={loading}
        disabled={repo?.status !== 'ready'}
      />
    </div>
  );
}
