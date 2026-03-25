/**
 * Navbar.tsx – VS Code-style top navigation bar.
 *
 * Fixed at the top of the viewport. Contains:
 *   - GitChat logo/title on the left
 *   - Menu items (File, Edit, View, Terminal, Help)
 *   - Search, Settings, and Profile avatar on the right
 */

import { useState } from 'react';
import { Search, Settings, MessageSquare } from 'lucide-react';

const MENU_ITEMS = ['File', 'Edit', 'View', 'Terminal', 'Help'];

export default function Navbar() {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  function handleMenuClick(item: string) {
    console.log(`Menu clicked: ${item}`);
    setActiveMenu(activeMenu === item ? null : item);
  }

  return (
    <nav
      style={{
        height: 36,
        minHeight: 36,
        background: '#1e1e1e',
        borderBottom: '1px solid #333',
        display: 'flex',
        alignItems: 'center',
        padding: '0 8px',
        gap: 0,
        zIndex: 100,
        userSelect: 'none',
        fontFamily: 'var(--font-sans)',
        fontSize: '0.8rem',
      }}
    >
      {/* ── Logo Icon ──────────────────────── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '0 10px 0 4px',
        }}
      >
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: 4,
            background: 'linear-gradient(135deg, #6c5ce7 0%, #a29bfe 50%, #74b9ff 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <MessageSquare size={12} color="white" />
        </div>
        <span
          style={{
            fontWeight: 700,
            fontSize: '0.82rem',
            color: '#ccc',
            letterSpacing: '0.02em',
          }}
        >
          GitChat
        </span>
      </div>

      {/* ── Menu Items ─────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {MENU_ITEMS.map((item) => (
          <button
            key={item}
            onClick={() => handleMenuClick(item)}
            style={{
              background: activeMenu === item ? '#2d2d2d' : 'transparent',
              border: 'none',
              color: activeMenu === item ? '#fff' : '#b0b0b0',
              padding: '4px 10px',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontFamily: 'var(--font-sans)',
              borderRadius: 3,
              transition: 'all 0.15s',
              lineHeight: 1.4,
            }}
            onMouseEnter={(e) => {
              if (activeMenu !== item) {
                e.currentTarget.style.background = '#2a2a2a';
                e.currentTarget.style.color = '#e0e0e0';
              }
            }}
            onMouseLeave={(e) => {
              if (activeMenu !== item) {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#b0b0b0';
              }
            }}
          >
            {item}
          </button>
        ))}
      </div>

      {/* ── Spacer ─────────────────────────── */}
      <div style={{ flex: 1 }} />

      {/* ── Window Title (center) ──────────── */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          fontSize: '0.78rem',
          color: '#808080',
          pointerEvents: 'none',
        }}
      >
        GitChat – Chat Your Way Into Production-Ready Code
      </div>

      {/* ── Right Actions ──────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {/* Search */}
        <button
          onClick={() => console.log('Search clicked')}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#888',
            padding: 6,
            cursor: 'pointer',
            borderRadius: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#2a2a2a';
            e.currentTarget.style.color = '#e0e0e0';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = '#888';
          }}
          title="Search"
        >
          <Search size={15} />
        </button>

        {/* Settings */}
        <button
          onClick={() => console.log('Settings clicked')}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#888',
            padding: 6,
            cursor: 'pointer',
            borderRadius: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#2a2a2a';
            e.currentTarget.style.color = '#e0e0e0';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = '#888';
          }}
          title="Settings"
        >
          <Settings size={15} />
        </button>

        {/* Profile Avatar */}
        <button
          onClick={() => console.log('Profile clicked')}
          style={{
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #6c5ce7, #a29bfe)',
            border: 'none',
            color: 'white',
            fontSize: '0.7rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginLeft: 4,
            fontFamily: 'var(--font-sans)',
            transition: 'transform 0.15s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.1)')}
          onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          title="Profile"
        >
          G
        </button>
      </div>
    </nav>
  );
}
