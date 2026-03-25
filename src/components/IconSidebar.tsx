/**
 * IconSidebar.tsx – VS Code-style narrow icon sidebar.
 *
 * Fixed on the left side, below the navbar.
 * Shows icon-only buttons for: Explorer, Search, Git, Run/Debug, Extensions.
 * Highlights the active icon and has smooth hover effects.
 */

import { useState } from 'react';
import {
  Files,
  Search,
  GitBranch,
  Play,
  Blocks,
  MessageSquare,
  Settings,
} from 'lucide-react';

interface SidebarItem {
  id: string;
  icon: React.ReactNode;
  label: string;
}

const TOP_ITEMS: SidebarItem[] = [
  { id: 'explorer', icon: <Files size={22} />, label: 'Explorer' },
  { id: 'search', icon: <Search size={22} />, label: 'Search' },
  { id: 'git', icon: <GitBranch size={22} />, label: 'Source Control' },
  { id: 'chat', icon: <MessageSquare size={22} />, label: 'GitChat' },
  { id: 'run', icon: <Play size={22} />, label: 'Run and Debug' },
  { id: 'extensions', icon: <Blocks size={22} />, label: 'Extensions' },
];

const BOTTOM_ITEMS: SidebarItem[] = [
  { id: 'settings', icon: <Settings size={22} />, label: 'Settings' },
];

interface IconSidebarProps {
  activeId?: string;
  onSelect?: (id: string) => void;
}

export default function IconSidebar({ activeId = 'chat', onSelect }: IconSidebarProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  function handleClick(id: string) {
    console.log(`Sidebar icon clicked: ${id}`);
    onSelect?.(id);
  }

  function renderItem(item: SidebarItem) {
    const isActive = activeId === item.id;
    const isHovered = hoveredId === item.id;

    return (
      <button
        key={item.id}
        onClick={() => handleClick(item.id)}
        onMouseEnter={() => setHoveredId(item.id)}
        onMouseLeave={() => setHoveredId(null)}
        title={item.label}
        style={{
          width: 48,
          height: 48,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'transparent',
          border: 'none',
          borderLeft: isActive ? '2px solid #fff' : '2px solid transparent',
          color: isActive ? '#fff' : isHovered ? '#ccc' : '#6e6e6e',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
          position: 'relative',
        }}
      >
        {item.icon}

        {/* Tooltip */}
        {isHovered && (
          <div
            style={{
              position: 'absolute',
              left: 54,
              top: '50%',
              transform: 'translateY(-50%)',
              background: '#2d2d30',
              border: '1px solid #454545',
              color: '#ccc',
              padding: '4px 10px',
              borderRadius: 3,
              fontSize: '0.75rem',
              whiteSpace: 'nowrap',
              fontFamily: 'var(--font-sans)',
              zIndex: 200,
              pointerEvents: 'none',
              boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
            }}
          >
            {item.label}
          </div>
        )}
      </button>
    );
  }

  return (
    <aside
      style={{
        width: 48,
        minWidth: 48,
        background: '#1e1e1e',
        borderRight: '1px solid #333',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 4,
        paddingBottom: 8,
        overflow: 'hidden',
      }}
    >
      {/* Top icons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {TOP_ITEMS.map(renderItem)}
      </div>

      {/* Bottom icons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {BOTTOM_ITEMS.map(renderItem)}
      </div>
    </aside>
  );
}
