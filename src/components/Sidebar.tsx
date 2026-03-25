/**
 * Sidebar.tsx – Explorer panel showing imported repos + new repo button.
 *
 * Sits between the IconSidebar and the main content area.
 * Styled to match VS Code's explorer panel (#252526 background).
 */

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { GitBranch, Plus, Loader2, AlertCircle, CheckCircle2, ChevronDown } from 'lucide-react';
import { listRepos, type Repo } from '../lib/api';

interface SidebarProps {
  onNewRepo: () => void;
  refreshTrigger: number;
}

const statusIcons: Record<string, React.ReactNode> = {
  cloning:  <Loader2 size={12} className="animate-spin" style={{ color: '#e2b93d' }} />,
  indexing: <Loader2 size={12} className="animate-spin" style={{ color: '#a29bfe' }} />,
  ready:    <CheckCircle2 size={12} style={{ color: '#4ec9b0' }} />,
  error:    <AlertCircle size={12} style={{ color: '#f44747' }} />,
};

export default function Sidebar({ onNewRepo, refreshTrigger }: SidebarProps) {
  const [repos, setRepos] = useState<Repo[]>([]);
  const navigate = useNavigate();
  const { repoId } = useParams();

  useEffect(() => {
    loadRepos();
    const interval = setInterval(loadRepos, 3000);
    return () => clearInterval(interval);
  }, [refreshTrigger]);

  async function loadRepos() {
    try {
      const data = await listRepos();
      setRepos(data);
    } catch {
      // silent
    }
  }

  return (
    <aside
      style={{
        width: 240,
        minWidth: 240,
        background: '#252526',
        borderRight: '1px solid #333',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        fontFamily: 'var(--font-sans)',
      }}
    >
      {/* ── Panel Title ───────────────────── */}
      <div
        style={{
          padding: '8px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.7rem',
          fontWeight: 600,
          color: '#bbb',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          borderBottom: '1px solid #333',
        }}
      >
        <span>Repositories</span>
        <button
          onClick={onNewRepo}
          title="Import Repository"
          style={{
            background: 'transparent',
            border: 'none',
            color: '#888',
            cursor: 'pointer',
            padding: 2,
            display: 'flex',
            alignItems: 'center',
            borderRadius: 3,
            transition: 'color 0.15s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#fff')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#888')}
        >
          <Plus size={16} />
        </button>
      </div>

      {/* ── Section Header ────────────────── */}
      <div
        style={{
          padding: '4px 8px',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          fontSize: '0.72rem',
          fontWeight: 600,
          color: '#ccc',
          background: '#2d2d2d',
          cursor: 'pointer',
        }}
      >
        <ChevronDown size={14} />
        <span>Imported Projects</span>
      </div>

      {/* ── Repo List ─────────────────────── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '2px 0' }}>
        {repos.length === 0 && (
          <p
            style={{
              fontSize: '0.75rem',
              color: '#6e6e6e',
              textAlign: 'center',
              marginTop: 32,
              padding: '0 16px',
              lineHeight: 1.7,
            }}
          >
            No repos imported yet.
            <br />
            <span
              onClick={onNewRepo}
              style={{
                color: '#6c5ce7',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              Import one now →
            </span>
          </p>
        )}

        {repos.map((repo) => (
          <button
            key={repo.id}
            onClick={() => repo.status === 'ready' && navigate(`/chat/${repo.id}`)}
            style={{
              width: '100%',
              padding: '5px 8px 5px 20px',
              border: 'none',
              background: repoId === repo.id ? '#37373d' : 'transparent',
              color: repoId === repo.id ? '#fff' : '#ccc',
              cursor: repo.status === 'ready' ? 'pointer' : 'default',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.78rem',
              fontFamily: 'var(--font-sans)',
              textAlign: 'left',
              transition: 'background 0.1s',
              opacity: repo.status === 'ready' ? 1 : 0.55,
            }}
            onMouseEnter={(e) => {
              if (repo.status === 'ready' && repoId !== repo.id)
                e.currentTarget.style.background = '#2a2d2e';
            }}
            onMouseLeave={(e) => {
              if (repoId !== repo.id)
                e.currentTarget.style.background = 'transparent';
            }}
          >
            <GitBranch size={14} style={{ flexShrink: 0, color: '#e2b93d' }} />
            <span
              style={{
                flex: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {repo.name}
            </span>
            {statusIcons[repo.status]}
          </button>
        ))}
      </div>
    </aside>
  );
}
