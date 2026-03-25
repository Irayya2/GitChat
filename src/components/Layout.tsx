/**
 * Layout.tsx – VS Code-style page layout wrapper.
 *
 * Structure:
 *   ┌──────────────────────────────────────┐
 *   │           Navbar (full width)        │  ← 36px fixed
 *   ├─────┬────────────┬──────────────────┤
 *   │ Icon │  Sidebar   │   Main Content   │
 *   │ Bar  │  (repos)   │                  │
 *   │ 48px │  240px     │   flex: 1        │
 *   └─────┴────────────┴──────────────────┘
 */

import { ReactNode } from 'react';
import Navbar from './Navbar';
import IconSidebar from './IconSidebar';

interface LayoutProps {
  sidebar: ReactNode;
  children: ReactNode;
  activeIcon: string;
  onIconSelect: (id: string) => void;
}

export default function Layout({ sidebar, children, activeIcon, onIconSelect }: LayoutProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflow: 'hidden',
        background: '#1e1e1e',
      }}
    >
      {/* ── Top Navbar (full width) ──────── */}
      <Navbar />

      {/* ── Body: IconSidebar + Sidebar + Content ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Narrow icon sidebar */}
        <IconSidebar activeId={activeIcon} onSelect={onIconSelect} />

        {/* Repo / panel sidebar */}
        {sidebar}

        {/* Main content area */}
        <main
          style={{
            flex: 1,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            background: '#1e1e1e',
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
