/**
 * LandingPage.tsx – Hero section with tagline, features, and CTA.
 */

import { MessageSquare, GitBranch, Cpu, Zap, Code2, BarChart3 } from 'lucide-react';

interface LandingPageProps {
  onImportRepo: () => void;
}

const features = [
  {
    icon: <GitBranch size={24} />,
    title: 'Import Any Repo',
    desc: 'Paste a GitHub URL and our system clones, chunks, and indexes the entire codebase in seconds.',
  },
  {
    icon: <MessageSquare size={24} />,
    title: 'Chat with Code',
    desc: 'Ask questions in plain English. Get explanations, code snippets, and architecture insights.',
  },
  {
    icon: <Cpu size={24} />,
    title: 'RAG-Powered AI',
    desc: 'Retrieval-Augmented Generation finds the most relevant code chunks before answering.',
  },
  {
    icon: <Zap size={24} />,
    title: 'Real-World Scaling',
    desc: 'Learn how production systems handle millions of users – even if the repo doesn\'t say it.',
  },
  {
    icon: <Code2 size={24} />,
    title: 'Code Highlighting',
    desc: 'Beautiful syntax-highlighted code blocks in every response. Copy-paste ready.',
  },
  {
    icon: <BarChart3 size={24} />,
    title: 'Production Insights',
    desc: 'Understand distributed counters, caching layers, message queues, and more.',
  },
];

export default function LandingPage({ onImportRepo }: LandingPageProps) {
  return (
    <div style={{ flex: 1, overflowY: 'auto' }}>
      {/* ── Hero Section ────────────────────── */}
      <section
        style={{
          minHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '60px 24px',
          position: 'relative',
        }}
      >
        {/* Background glow circles */}
        <div
          style={{
            position: 'absolute',
            width: 500,
            height: 500,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(108,92,231,0.15) 0%, transparent 70%)',
            top: '10%',
            left: '50%',
            transform: 'translateX(-50%)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(116,185,255,0.1) 0%, transparent 70%)',
            top: '30%',
            right: '15%',
            pointerEvents: 'none',
          }}
        />

        {/* Badge */}
        <div
          className="animate-fade-in glass"
          style={{
            padding: '6px 16px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.75rem',
            fontWeight: 600,
            color: 'var(--accent-secondary)',
            marginBottom: 24,
            letterSpacing: '0.05em',
          }}
        >
          🚀 AI-Powered Code Analysis
        </div>

        {/* Title */}
        <h1
          className="animate-slide-up"
          style={{
            fontSize: 'clamp(2.5rem, 6vw, 4rem)',
            fontWeight: 900,
            lineHeight: 1.1,
            marginBottom: 16,
            maxWidth: 700,
          }}
        >
          Chat Your Way Into{' '}
          <span className="gradient-text">Production-Ready</span> Code
        </h1>

        {/* Subtitle */}
        <p
          className="animate-slide-up"
          style={{
            fontSize: 'clamp(1rem, 2vw, 1.2rem)',
            color: 'var(--text-secondary)',
            maxWidth: 560,
            lineHeight: 1.7,
            marginBottom: 36,
            animationDelay: '0.1s',
          }}
        >
          Import any GitHub repo, ask questions in plain English, and get
          real code snippets with production-level scaling insights.
        </p>

        {/* CTA Buttons */}
        <div
          className="animate-slide-up"
          style={{
            display: 'flex',
            gap: 14,
            animationDelay: '0.2s',
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          <button
            onClick={onImportRepo}
            className="animate-pulse-glow"
            style={{
              padding: '14px 32px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              background: 'var(--accent-gradient)',
              color: 'white',
              fontWeight: 700,
              fontSize: '1rem',
              cursor: 'pointer',
              fontFamily: 'var(--font-sans)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              transition: 'transform 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          >
            <GitBranch size={18} />
            Import a Repository
          </button>

          <button
            onClick={onImportRepo}
            style={{
              padding: '14px 32px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--border)',
              background: 'transparent',
              color: 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '1rem',
              cursor: 'pointer',
              fontFamily: 'var(--font-sans)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--accent-primary)';
              e.currentTarget.style.color = 'var(--accent-secondary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border)';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }}
          >
            See How It Works
          </button>
        </div>
      </section>

      {/* ── Features Grid ───────────────────── */}
      <section
        style={{
          padding: '40px 24px 80px',
          maxWidth: 1000,
          margin: '0 auto',
        }}
      >
        <h2
          style={{
            textAlign: 'center',
            fontSize: '1.8rem',
            fontWeight: 800,
            marginBottom: 8,
          }}
        >
          Why <span className="gradient-text">GitChat</span>?
        </h2>
        <p
          style={{
            textAlign: 'center',
            color: 'var(--text-secondary)',
            marginBottom: 48,
            fontSize: '1rem',
          }}
        >
          Not just another chatbot. A production-grade code analysis engine.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 20,
          }}
        >
          {features.map((f, i) => (
            <div
              key={i}
              className="glass"
              style={{
                padding: 24,
                borderRadius: 'var(--radius-lg)',
                transition: 'all 0.3s',
                cursor: 'default',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent-primary)';
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = 'var(--shadow-glow)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-hover)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent-secondary)',
                  marginBottom: 14,
                }}
              >
                {f.icon}
              </div>
              <h3 style={{ fontWeight: 700, marginBottom: 6, fontSize: '1rem' }}>{f.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6 }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
