/**
 * ChatMessage.tsx – Renders a single chat message bubble.
 *
 * User messages: right-aligned, accent background.
 * AI messages: left-aligned, with markdown + syntax-highlighted code blocks.
 */

import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { User, Bot } from 'lucide-react';
import type { ChatMsg } from '../lib/api';

interface ChatMessageProps {
  message: ChatMsg;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div
      className="animate-fade-in"
      style={{
        display: 'flex',
        gap: 12,
        padding: '16px 24px',
        flexDirection: isUser ? 'row-reverse' : 'row',
        alignItems: 'flex-start',
      }}
    >
      {/* Avatar */}
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 'var(--radius-full)',
          background: isUser ? 'var(--accent-gradient)' : 'var(--bg-tertiary)',
          border: isUser ? 'none' : '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {isUser ? <User size={18} color="white" /> : <Bot size={18} color="var(--accent-secondary)" />}
      </div>

      {/* Message Bubble */}
      <div
        style={{
          maxWidth: isUser ? '70%' : '80%',
          padding: isUser ? '12px 18px' : '16px 20px',
          borderRadius: isUser
            ? 'var(--radius-lg) var(--radius-lg) 4px var(--radius-lg)'
            : 'var(--radius-lg) var(--radius-lg) var(--radius-lg) 4px',
          background: isUser ? 'var(--accent-primary)' : 'var(--bg-card)',
          border: isUser ? 'none' : '1px solid var(--border)',
          color: isUser ? 'white' : 'var(--text-primary)',
        }}
      >
        {isUser ? (
          <p style={{ fontSize: '0.9rem', lineHeight: 1.6, margin: 0 }}>{message.content}</p>
        ) : (
          <div className="markdown-body">
            <ReactMarkdown
              components={{
                code({ className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  const codeString = String(children).replace(/\n$/, '');

                  if (match) {
                    return (
                      <SyntaxHighlighter
                        style={oneDark}
                        language={match[1]}
                        PreTag="div"
                        customStyle={{
                          margin: '0.75em 0',
                          borderRadius: 'var(--radius-md)',
                          fontSize: '0.82rem',
                          border: '1px solid var(--border)',
                        }}
                      >
                        {codeString}
                      </SyntaxHighlighter>
                    );
                  }
                  return (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
