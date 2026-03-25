// @ts-nocheck
import { useState, useRef, useEffect, useCallback } from "react";
import {
  FolderOpen, Search, MessageSquare, Zap, Package, Brain,
  GitFork, Settings, Send, Copy, Check, ChevronRight,
  ChevronDown, FileCode, FileText, File, Loader2, X,
  AlertTriangle, Terminal, Globe, Database, Cpu, Shield,
  TrendingUp, RefreshCw, User, Star, GitBranch, Clock
} from "lucide-react";

// ─── Theme tokens ─────────────────────────────────────────────────────────────
const T = {
  bg0: "#0d1117",
  bg1: "#161b22",
  bg2: "#1c2128",
  bg3: "#21262d",
  bg4: "#30363d",
  border: "#30363d",
  borderSub: "#21262d",
  text0: "#e6edf3",
  text1: "#8b949e",
  text2: "#6e7681",
  accent: "#58a6ff",
  accentDim: "#1f6feb",
  green: "#3fb950",
  greenDim: "#1a4629",
  amber: "#d29922",
  amberDim: "#3d2c00",
  red: "#f85149",
  redDim: "#4a1219",
  purple: "#bc8cff",
  purpleDim: "#2d1b69",
  teal: "#39d353",
};

// ─── Mock repo file tree ───────────────────────────────────────────────────────
const MOCK_TREE = {
  name: "root",
  type: "folder",
  open: true,
  children: [
    {
      name: "src", type: "folder", open: true,
      children: [
        { name: "api", type: "folder", open: false, children: [
          { name: "routes.js", type: "js" },
          { name: "middleware.js", type: "js" },
          { name: "rateLimit.js", type: "js" },
        ]},
        { name: "cache", type: "folder", open: false, children: [
          { name: "redis.js", type: "js" },
          { name: "memcache.js", type: "js" },
        ]},
        { name: "queue", type: "folder", open: false, children: [
          { name: "worker.js", type: "js" },
          { name: "producer.js", type: "js" },
        ]},
        { name: "db", type: "folder", open: false, children: [
          { name: "schema.sql", type: "sql" },
          { name: "connection.js", type: "js" },
          { name: "sharding.js", type: "js" },
        ]},
        { name: "utils", type: "folder", open: false, children: [
          { name: "logger.js", type: "js" },
          { name: "circuitBreaker.js", type: "js" },
        ]},
        { name: "app.js", type: "js" },
        { name: "server.js", type: "js" },
      ]
    },
    { name: "docker-compose.yml", type: "yaml" },
    { name: "package.json", type: "json" },
    { name: "README.md", type: "md" },
    { name: ".env.example", type: "env" },
    { name: "Dockerfile", type: "docker" },
  ]
};

// ─── Sample insights ───────────────────────────────────────────────────────────
const INSIGHTS = [
  { icon: Database, label: "Redis Caching", tag: "Caching Layer", color: T.accent, desc: "Distributed cache for session management and hot data, reducing DB load by ~70%." },
  { icon: Cpu, label: "Horizontal Scaling", tag: "Scalability Pattern", color: T.green, desc: "Stateless services with load balancer — scale by adding instances, not upgrading hardware." },
  { icon: Globe, label: "Async Job Queue", tag: "Async Processing", color: T.purple, desc: "BullMQ workers handle background tasks so API stays non-blocking under load." },
  { icon: Shield, label: "Circuit Breaker", tag: "Fault Tolerance", color: T.amber, desc: "Prevents cascade failures by temporarily disabling unhealthy downstream services." },
  { icon: TrendingUp, label: "Distributed Counters", tag: "Scalability Pattern", color: T.green, desc: "Redis INCR for atomic counters — handles millions of increments per second." },
  { icon: GitBranch, label: "DB Sharding Strategy", tag: "Data Architecture", color: T.accent, desc: "Horizontal partitioning by user_id hash — each shard handles ~25% of traffic." },
];

// ─── Sample snippets ───────────────────────────────────────────────────────────
const SNIPPETS = [
  {
    title: "Redis Rate Limiter",
    lang: "JavaScript",
    tag: "Scalability",
    code: `async function rateLimit(userId, maxReq = 100, window = 60) {
  const key = \`rl:\${userId}\`;
  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, window);
  if (count > maxReq) throw new Error("Rate limit exceeded");
  return count;
}`
  },
  {
    title: "Circuit Breaker Pattern",
    lang: "JavaScript",
    tag: "Fault Tolerance",
    code: `class CircuitBreaker {
  constructor(threshold = 5, timeout = 30000) {
    this.failures = 0;
    this.state = 'CLOSED'; // CLOSED | OPEN | HALF_OPEN
    this.threshold = threshold;
    this.timeout = timeout;
  }
  async call(fn) {
    if (this.state === 'OPEN') throw new Error('Circuit open');
    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (e) {
      this.onFailure();
      throw e;
    }
  }
}`
  },
  {
    title: "DB Shard Router",
    lang: "JavaScript",
    tag: "Data Architecture",
    code: `function getShardId(userId) {
  const hash = crypto.createHash('md5').update(userId).digest('hex');
  return parseInt(hash.substring(0, 8), 16) % NUM_SHARDS;
}

async function queryUser(userId, query) {
  const shard = shards[getShardId(userId)];
  return shard.query(query, [userId]);
}`
  }
];

// ─── Scalability keyword detection ────────────────────────────────────────────
const SCALE_KEYWORDS = ["scal", "traffic", "load", "high", "million", "concurrent", "performance", "distributed", "bottleneck", "throughput"];
const CACHE_KEYWORDS = ["cach", "redis", "memcach", "speed", "fast", "latency"];
const FAULT_KEYWORDS = ["fault", "failover", "resilient", "circuit", "retry", "downtime", "crash"];

function detectPattern(text) {
  const t = text.toLowerCase();
  if (SCALE_KEYWORDS.some(k => t.includes(k))) return { label: "Scalability Pattern Detected", color: T.green, bg: T.greenDim };
  if (CACHE_KEYWORDS.some(k => t.includes(k))) return { label: "Caching Strategy Detected", color: T.accent, bg: T.accentDim };
  if (FAULT_KEYWORDS.some(k => t.includes(k))) return { label: "Fault Tolerance Pattern Detected", color: T.amber, bg: T.amberDim };
  return null;
}

// ─── API call helper ───────────────────────────────────────────────────────────
async function askGemini(messages, repoUrl) {
  const systemPrompt = `You are GitChat — an expert AI that analyzes GitHub repositories and explains production-level code architecture, scalability patterns, system design, and engineering best practices.

${repoUrl ? `The user has loaded this repo: ${repoUrl}` : "No repo loaded yet — answer general questions about code architecture."}

Rules for your responses:
1. Always structure answers with: a SHORT explanation (2-3 sentences), then a RELEVANT code snippet if applicable, then a real-world analogy if helpful.
2. When explaining scalability/caching/distributed systems, be concrete — mention specific tools (Redis, BullMQ, etc.) and numbers.
3. Format code blocks with triple backticks and language identifier.
4. Keep explanations developer-focused but accessible.
5. If asked about high traffic, scaling, or performance — explain the pattern used in the repo clearly.
6. Be concise — developers hate walls of text. Max 3 short paragraphs + 1 code block.`;

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    return "Error: Gemini API key not found. Please set VITE_GEMINI_API_KEY in .env file.";
  }

  // Convert messages to Gemini format (user/model)
  const contents = messages.map(m => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }]
  }));

  const payload = {
    system_instruction: {
      parts: { text: systemPrompt }
    },
    contents: contents,
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 2048,
    }
  };

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
        const err = await response.text();
        return `API Error: ${response.status} - ${err}`;
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't generate a response.";
  } catch (err) {
    console.error(err);
    return "Sorry, something went wrong connecting to the Gemini API.";
  }
}

// ─── Utility: parse code blocks from markdown ──────────────────────────────────
function parseMessageBlocks(text) {
  const blocks = [];
  const regex = /```(\w*)\n([\s\S]*?)```/g;
  let last = 0, match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) blocks.push({ type: "text", content: text.slice(last, match.index).trim() });
    blocks.push({ type: "code", lang: match[1] || "text", content: match[2].trim() });
    last = match.index + match[0].length;
  }
  if (last < text.length) blocks.push({ type: "text", content: text.slice(last).trim() });
  return blocks.filter(b => b.content);
}

// ─── CodeBlock component ───────────────────────────────────────────────────────
function CodeBlock({ code, lang }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div style={{ background: T.bg0, border: `1px solid ${T.border}`, borderRadius: 8, overflow: "hidden", margin: "8px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 12px", background: T.bg3, borderBottom: `1px solid ${T.border}` }}>
        <span style={{ fontSize: 11, color: T.text2, fontFamily: "monospace", textTransform: "uppercase", letterSpacing: 1 }}>{lang}</span>
        <button onClick={copy} style={{ display: "flex", alignItems: "center", gap: 4, background: "none", border: "none", color: copied ? T.green : T.text1, cursor: "pointer", fontSize: 11, padding: "2px 6px", borderRadius: 4, transition: "color 0.2s" }}>
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre style={{ margin: 0, padding: "14px 16px", fontSize: 12.5, lineHeight: 1.65, color: T.text0, overflowX: "auto", fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace" }}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

// ─── PatternTag ────────────────────────────────────────────────────────────────
function PatternTag({ pattern }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", background: pattern.bg + "66", border: `1px solid ${pattern.color}44`, borderRadius: 20, fontSize: 11, color: pattern.color, fontWeight: 600, letterSpacing: 0.3 }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: pattern.color, display: "inline-block" }} />
      {pattern.label}
    </span>
  );
}

// ─── ChatMessage component ─────────────────────────────────────────────────────
function ChatMessage({ msg }) {
  const isUser = msg.role === "user";
  const blocks = isUser ? null : parseMessageBlocks(msg.content);
  const pattern = !isUser ? detectPattern(msg.content) : null;

  return (
    <div style={{ display: "flex", gap: 12, padding: "14px 20px", borderBottom: `1px solid ${T.borderSub}`, background: isUser ? "transparent" : T.bg1 + "88" }}>
      <div style={{ width: 30, height: 30, borderRadius: "50%", background: isUser ? T.accentDim : T.purpleDim, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, border: `1.5px solid ${isUser ? T.accent : T.purple}44` }}>
        {isUser ? <User size={14} color={T.accent} /> : <Brain size={14} color={T.purple} />}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: isUser ? T.accent : T.purple, marginBottom: 6, letterSpacing: 0.5, textTransform: "uppercase" }}>
          {isUser ? "You" : "GitChat AI"}
        </div>
        {isUser ? (
          <p style={{ margin: 0, fontSize: 13.5, color: T.text0, lineHeight: 1.65 }}>{msg.content}</p>
        ) : (
          <div>
            {blocks?.map((b, i) => b.type === "code"
              ? <CodeBlock key={i} code={b.content} lang={b.lang} />
              : <p key={i} style={{ margin: "0 0 8px", fontSize: 13.5, color: T.text0, lineHeight: 1.7 }}>{b.content}</p>
            )}
            {pattern && <div style={{ marginTop: 8 }}><PatternTag pattern={pattern} /></div>}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── FileIcon helper ───────────────────────────────────────────────────────────
function FileIconComp({ type }) {
  const map = { js: { color: "#f7df1e" }, ts: { color: "#3178c6" }, json: { color: "#cbcb41" }, md: { color: T.text1 }, sql: { color: T.purple }, yaml: { color: T.accent }, env: { color: T.amber }, docker: { color: "#0db7ed" } };
  const c = map[type]?.color || T.text2;
  if (type === "folder") return null;
  return <FileCode size={13} color={c} />;
}

// ─── FileTree node ─────────────────────────────────────────────────────────────
function TreeNode({ node, depth = 0 }) {
  const [open, setOpen] = useState(node.open || false);
  const isFolder = node.type === "folder";
  return (
    <div>
      <div
        onClick={() => isFolder && setOpen(o => !o)}
        style={{ display: "flex", alignItems: "center", gap: 5, padding: `3px 8px 3px ${8 + depth * 14}px`, cursor: isFolder ? "pointer" : "default", borderRadius: 4, fontSize: 12.5, color: T.text0, userSelect: "none", transition: "background 0.1s" }}
        onMouseEnter={e => e.currentTarget.style.background = T.bg3}
        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
      >
        {isFolder
          ? open ? <ChevronDown size={13} color={T.text2} /> : <ChevronRight size={13} color={T.text2} />
          : <span style={{ width: 13 }} />}
        {isFolder
          ? <FolderOpen size={13} color={T.amber} />
          : <FileIconComp type={node.type} />}
        <span style={{ marginLeft: 2 }}>{node.name}</span>
      </div>
      {isFolder && open && node.children?.map((child, i) => <TreeNode key={i} node={child} depth={depth + 1} />)}
    </div>
  );
}

// ─── Suggested prompts ─────────────────────────────────────────────────────────
const SUGGESTED = [
  "How does this system handle high traffic?",
  "Explain the caching strategy used here",
  "What fault tolerance patterns are implemented?",
  "How does the database sharding work?",
  "Walk me through the async job processing",
];

// ─── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [activePanel, setActivePanel] = useState("chat");
  const [repoUrl, setRepoUrl] = useState("");
  const [repoLoaded, setRepoLoaded] = useState(false);
  const [repoLoading, setRepoLoading] = useState(false);
  const [messages, setMessages] = useState([{
    role: "assistant",
    content: "Hey! I'm GitChat — paste a GitHub repo URL above and click **Load Repo**, then ask me anything about the codebase.\n\nI can explain scalability patterns, caching strategies, system design decisions, and generate code snippets. Try asking: *\"How does this system handle high traffic?\"*"
  }]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedSnippet, setCopiedSnippet] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadRepo = async () => {
    if (!repoUrl.trim()) return;
    setRepoLoading(true);
    await new Promise(r => setTimeout(r, 1400));
    setRepoLoaded(true);
    setRepoLoading(false);
    const repoName = repoUrl.split("/").slice(-2).join("/") || repoUrl;
    setMessages(prev => [...prev, {
      role: "assistant",
      content: `Repository **${repoName}** loaded successfully!\n\nI've indexed the codebase and detected several architectural patterns:\n- Redis-based distributed caching\n- Horizontal scaling with stateless services\n- Async job queue with BullMQ workers\n- Circuit breaker for fault tolerance\n- DB sharding by user_id hash\n\nWhat would you like to explore first?`
    }]);
    setActivePanel("chat");
  };

  const sendMessage = async (text) => {
    const content = (text || input).trim();
    if (!content || sending) return;
    setInput("");

    const userMsg = { role: "user", content };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setSending(true);

    try {
      const apiMessages = newMessages.map(m => ({ role: m.role, content: m.content }));
      const reply = await askGemini(apiMessages, repoUrl);
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I couldn't reach the AI. Please check your connection and try again." }]);
    } finally {
      setSending(false);
    }
  };

  const copySnippet = (i, code) => {
    navigator.clipboard.writeText(code);
    setCopiedSnippet(i);
    setTimeout(() => setCopiedSnippet(null), 2000);
  };

  const sidebarItems = [
    { id: "chat", icon: MessageSquare, label: "Chat" },
    { id: "explorer", icon: FolderOpen, label: "Explorer" },
    { id: "search", icon: Search, label: "Search" },
    { id: "insights", icon: Zap, label: "Insights" },
    { id: "snippets", icon: Package, label: "Snippets" },
    { id: "ai", icon: Brain, label: "AI Tips" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: T.bg0, color: T.text0, fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif", overflow: "hidden" }}>

      {/* ── TOP NAVBAR ── */}
      <div style={{ height: 48, background: T.bg1, borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", padding: "0 16px", gap: 12, flexShrink: 0, zIndex: 10 }}>
        {/* Brand */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 8 }}>
          <div style={{ width: 26, height: 26, borderRadius: 6, background: `linear-gradient(135deg, ${T.accentDim}, ${T.purpleDim})`, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${T.accent}44` }}>
            <GitFork size={14} color={T.accent} />
          </div>
          <span style={{ fontSize: 14, fontWeight: 700, color: T.text0, letterSpacing: -0.3 }}>GitChat</span>
          <span style={{ fontSize: 10, color: T.green, background: T.greenDim, padding: "1px 6px", borderRadius: 10, fontWeight: 600, letterSpacing: 0.5 }}>BETA</span>
        </div>

        {/* Divider */}
        <div style={{ width: 1, height: 20, background: T.border }} />

        {/* Repo input */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, maxWidth: 480 }}>
          <div style={{ flex: 1, position: "relative" }}>
            <GitFork size={13} color={T.text2} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }} />
            <input
              value={repoUrl}
              onChange={e => setRepoUrl(e.target.value)}
              onKeyDown={e => e.key === "Enter" && loadRepo()}
              placeholder="https://github.com/user/repo"
              style={{ width: "100%", height: 30, background: T.bg0, border: `1px solid ${T.border}`, borderRadius: 6, color: T.text0, fontSize: 12.5, padding: "0 10px 0 30px", outline: "none", boxSizing: "border-box", transition: "border-color 0.2s" }}
              onFocus={e => e.target.style.borderColor = T.accent}
              onBlur={e => e.target.style.borderColor = T.border}
            />
          </div>
          <button
            onClick={loadRepo}
            disabled={repoLoading || !repoUrl.trim()}
            style={{ height: 30, padding: "0 14px", background: repoLoaded ? T.greenDim : T.accentDim, border: `1px solid ${repoLoaded ? T.green : T.accent}66`, borderRadius: 6, color: repoLoaded ? T.green : T.accent, fontSize: 12, fontWeight: 600, cursor: repoLoading ? "wait" : "pointer", display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", transition: "all 0.2s" }}
          >
            {repoLoading ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} /> : repoLoaded ? <Check size={13} /> : <RefreshCw size={13} />}
            {repoLoading ? "Loading..." : repoLoaded ? "Loaded" : "Load Repo"}
          </button>
        </div>

        {/* Global search */}
        <div style={{ position: "relative", flex: 1, maxWidth: 240 }}>
          <Search size={13} color={T.text2} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }} />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search files or chat..."
            style={{ width: "100%", height: 30, background: T.bg0, border: `1px solid ${T.border}`, borderRadius: 6, color: T.text0, fontSize: 12, padding: "0 10px 0 30px", outline: "none", boxSizing: "border-box" }}
            onFocus={e => e.target.style.borderColor = T.accent}
            onBlur={e => e.target.style.borderColor = T.border}
          />
        </div>

        {/* Right controls */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
          {repoLoaded && (
            <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 10px", background: T.greenDim, border: `1px solid ${T.green}33`, borderRadius: 20, fontSize: 11, color: T.green }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: T.green, display: "inline-block" }} />
              Repo Active
            </div>
          )}
          <button style={{ width: 30, height: 30, background: "none", border: `1px solid ${T.border}`, borderRadius: 6, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: T.text1, transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.background = T.bg3; e.currentTarget.style.borderColor = T.text2; }}
            onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.borderColor = T.border; }}>
            <Settings size={14} />
          </button>
          <div style={{ width: 30, height: 30, borderRadius: "50%", background: T.accentDim, border: `1.5px solid ${T.accent}66`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <User size={14} color={T.accent} />
          </div>
        </div>
      </div>

      {/* ── MAIN BODY ── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

        {/* ── LEFT SIDEBAR ── */}
        <div style={{ width: 48, background: T.bg1, borderRight: `1px solid ${T.border}`, display: "flex", flexDirection: "column", alignItems: "center", padding: "8px 0", gap: 2, flexShrink: 0 }}>
          {sidebarItems.map(item => {
            const active = activePanel === item.id;
            return (
              <button
                key={item.id}
                title={item.label}
                onClick={() => setActivePanel(item.id)}
                style={{ width: 36, height: 36, background: active ? T.bg3 : "none", border: active ? `1px solid ${T.border}` : "1px solid transparent", borderRadius: 6, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: active ? T.accent : T.text2, transition: "all 0.15s", position: "relative" }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background = T.bg3; e.currentTarget.style.color = T.text0; } }}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "none"; e.currentTarget.style.color = T.text2; } }}
              >
                <item.icon size={16} />
                {active && <div style={{ position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)", width: 2, height: 20, background: T.accent, borderRadius: "0 2px 2px 0" }} />}
              </button>
            );
          })}

          <div style={{ flex: 1 }} />

          {/* Bottom: repo count indicator */}
          {repoLoaded && (
            <div style={{ width: 36, height: 36, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1 }}>
              <Star size={12} color={T.green} />
              <span style={{ fontSize: 9, color: T.green }}>1</span>
            </div>
          )}
        </div>

        {/* ── SECONDARY SIDEBAR (context panel) ── */}
        {(activePanel === "explorer" || activePanel === "search") && (
          <div style={{ width: 220, background: T.bg1, borderRight: `1px solid ${T.border}`, display: "flex", flexDirection: "column", overflow: "hidden" }}>
            <div style={{ padding: "10px 12px 6px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: T.text2, letterSpacing: 1, textTransform: "uppercase" }}>
                {activePanel === "explorer" ? "Explorer" : "Search"}
              </span>
            </div>
            {activePanel === "explorer" ? (
              <div style={{ flex: 1, overflowY: "auto", padding: "6px 0" }}>
                {repoLoaded ? (
                  MOCK_TREE.children.map((node, i) => <TreeNode key={i} node={node} depth={0} />)
                ) : (
                  <div style={{ padding: "20px 12px", textAlign: "center", color: T.text2, fontSize: 12 }}>
                    <FolderOpen size={28} color={T.border} style={{ marginBottom: 8 }} />
                    <p style={{ margin: 0 }}>Load a repo to explore files</p>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ padding: 10 }}>
                <input
                  placeholder="Search in codebase..."
                  style={{ width: "100%", height: 28, background: T.bg0, border: `1px solid ${T.border}`, borderRadius: 5, color: T.text0, fontSize: 12, padding: "0 8px", outline: "none", boxSizing: "border-box" }}
                />
                <p style={{ fontSize: 11, color: T.text2, marginTop: 8 }}>Type to search across all files</p>
              </div>
            )}
          </div>
        )}

        {/* ── MAIN CONTENT ── */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: T.bg0 }}>

          {/* ════ CHAT PANEL ════ */}
          {activePanel === "chat" && (
            <>
              {/* Messages */}
              <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>
                {messages.length === 0 && (
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: T.text2, gap: 12 }}>
                    <Brain size={36} color={T.border} />
                    <p>Ask anything about your repo</p>
                  </div>
                )}
                {messages.map((msg, i) => <ChatMessage key={i} msg={msg} />)}
                {sending && (
                  <div style={{ display: "flex", gap: 12, padding: "14px 20px", background: T.bg1 + "88" }}>
                    <div style={{ width: 30, height: 30, borderRadius: "50%", background: T.purpleDim, display: "flex", alignItems: "center", justifyContent: "center", border: `1.5px solid ${T.purple}44` }}>
                      <Brain size={14} color={T.purple} />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, color: T.text2, fontSize: 13 }}>
                      <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
                      Analyzing codebase...
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Suggested prompts (show when few messages) */}
              {messages.length <= 2 && (
                <div style={{ padding: "8px 16px", display: "flex", gap: 6, flexWrap: "wrap", borderTop: `1px solid ${T.borderSub}` }}>
                  {SUGGESTED.map((s, i) => (
                    <button key={i} onClick={() => sendMessage(s)}
                      style={{ fontSize: 11.5, padding: "4px 10px", background: T.bg2, border: `1px solid ${T.border}`, borderRadius: 20, color: T.text1, cursor: "pointer", transition: "all 0.15s" }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = T.accent; e.currentTarget.style.color = T.accent; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.color = T.text1; }}>
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {/* Input */}
              <div style={{ padding: "12px 16px", borderTop: `1px solid ${T.border}`, background: T.bg1 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                    placeholder={repoLoaded ? `Ask about ${repoUrl.split("/").slice(-1)[0] || "repo"}...` : "Load a repo first, then ask anything..."}
                    rows={1}
                    style={{ flex: 1, background: T.bg0, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text0, fontSize: 13.5, padding: "10px 14px", outline: "none", resize: "none", fontFamily: "inherit", lineHeight: 1.5, transition: "border-color 0.2s", minHeight: 42 }}
                    onFocus={e => e.target.style.borderColor = T.accent}
                    onBlur={e => e.target.style.borderColor = T.border}
                  />
                  <button
                    onClick={() => sendMessage()}
                    disabled={sending || !input.trim()}
                    style={{ width: 42, height: 42, background: input.trim() && !sending ? T.accentDim : T.bg3, border: `1px solid ${input.trim() && !sending ? T.accent : T.border}`, borderRadius: 8, color: input.trim() && !sending ? T.accent : T.text2, cursor: input.trim() && !sending ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.2s" }}
                  >
                    {sending ? <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> : <Send size={16} />}
                  </button>
                </div>
                <div style={{ fontSize: 10.5, color: T.text2, marginTop: 5, paddingLeft: 2 }}>
                  Enter to send · Shift+Enter for new line · Pattern tags auto-detected
                </div>
              </div>
            </>
          )}

          {/* ════ EXPLORER PANEL (file view) ════ */}
          {activePanel === "explorer" && (
            <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: T.text0 }}>Repository Explorer</h2>
                <p style={{ margin: "4px 0 0", fontSize: 12.5, color: T.text2 }}>{repoLoaded ? `Viewing: ${repoUrl}` : "No repo loaded"}</p>
              </div>
              {!repoLoaded ? (
                <div style={{ textAlign: "center", padding: "60px 20px", color: T.text2 }}>
                  <GitFork size={40} color={T.border} style={{ marginBottom: 12 }} />
                  <p style={{ fontSize: 13 }}>Paste a GitHub URL and click Load Repo</p>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10 }}>
                  {["src/", "docker-compose.yml", "package.json", "README.md", ".env.example", "Dockerfile", "src/api/", "src/cache/", "src/queue/", "src/db/", "src/utils/"].map((f, i) => (
                    <div key={i} style={{ background: T.bg2, border: `1px solid ${T.border}`, borderRadius: 8, padding: "12px 14px", cursor: "pointer", transition: "all 0.15s" }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = T.accent; e.currentTarget.style.background = T.bg3; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.background = T.bg2; }}>
                      {f.endsWith("/") ? <FolderOpen size={18} color={T.amber} /> : <FileCode size={18} color={T.accent} />}
                      <p style={{ margin: "6px 0 0", fontSize: 12, color: T.text0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ════ INSIGHTS PANEL ════ */}
          {activePanel === "insights" && (
            <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: T.text0 }}>System Design Insights</h2>
                <p style={{ margin: "4px 0 0", fontSize: 12.5, color: T.text2 }}>Architectural patterns detected in this codebase</p>
              </div>
              {!repoLoaded ? (
                <div style={{ textAlign: "center", padding: "60px 20px", color: T.text2 }}>
                  <Zap size={40} color={T.border} style={{ marginBottom: 12 }} />
                  <p style={{ fontSize: 13 }}>Load a repo to see detected patterns</p>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 12 }}>
                  {INSIGHTS.map((ins, i) => (
                    <div key={i} style={{ background: T.bg2, border: `1px solid ${T.border}`, borderRadius: 10, padding: "16px 18px", transition: "all 0.15s" }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = ins.color + "66"; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                        <div style={{ width: 34, height: 34, borderRadius: 8, background: ins.color + "18", display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${ins.color}33` }}>
                          <ins.icon size={16} color={ins.color} />
                        </div>
                        <div>
                          <div style={{ fontSize: 13.5, fontWeight: 600, color: T.text0 }}>{ins.label}</div>
                          <span style={{ fontSize: 10.5, color: ins.color, background: ins.color + "18", padding: "1px 7px", borderRadius: 10 }}>{ins.tag}</span>
                        </div>
                      </div>
                      <p style={{ margin: 0, fontSize: 12.5, color: T.text1, lineHeight: 1.6 }}>{ins.desc}</p>
                      <button onClick={() => { setActivePanel("chat"); setTimeout(() => { setInput(`Tell me more about the ${ins.label} pattern`); inputRef.current?.focus(); }, 100); }}
                        style={{ marginTop: 10, fontSize: 11.5, color: ins.color, background: "none", border: `1px solid ${ins.color}44`, borderRadius: 6, padding: "4px 10px", cursor: "pointer", transition: "background 0.15s" }}
                        onMouseEnter={e => e.currentTarget.style.background = ins.color + "18"}
                        onMouseLeave={e => e.currentTarget.style.background = "none"}>
                        Ask about this →
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ════ SNIPPETS PANEL ════ */}
          {activePanel === "snippets" && (
            <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: T.text0 }}>Saved Code Snippets</h2>
                <p style={{ margin: "4px 0 0", fontSize: 12.5, color: T.text2 }}>Production-ready patterns extracted from the repo</p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {SNIPPETS.map((s, i) => (
                  <div key={i} style={{ background: T.bg2, border: `1px solid ${T.border}`, borderRadius: 10, overflow: "hidden" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", borderBottom: `1px solid ${T.border}` }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <Terminal size={14} color={T.accent} />
                        <span style={{ fontSize: 13.5, fontWeight: 600, color: T.text0 }}>{s.title}</span>
                        <span style={{ fontSize: 10.5, color: T.green, background: T.greenDim, padding: "1px 7px", borderRadius: 10 }}>{s.tag}</span>
                      </div>
                      <div style={{ display: "flex", gap: 6 }}>
                        <span style={{ fontSize: 11, color: T.text2, background: T.bg3, padding: "2px 8px", borderRadius: 4 }}>{s.lang}</span>
                        <button onClick={() => copySnippet(i, s.code)}
                          style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11.5, color: copiedSnippet === i ? T.green : T.text1, background: "none", border: `1px solid ${copiedSnippet === i ? T.green : T.border}`, borderRadius: 5, padding: "3px 9px", cursor: "pointer", transition: "all 0.2s" }}>
                          {copiedSnippet === i ? <Check size={12} /> : <Copy size={12} />}
                          {copiedSnippet === i ? "Copied!" : "Copy"}
                        </button>
                      </div>
                    </div>
                    <pre style={{ margin: 0, padding: "14px 16px", fontSize: 12.5, lineHeight: 1.65, color: T.text0, overflowX: "auto", fontFamily: "monospace" }}>
                      <code>{s.code}</code>
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ════ AI SUGGESTIONS PANEL ════ */}
          {activePanel === "ai" && (
            <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: T.text0 }}>AI Recommendations</h2>
                <p style={{ margin: "4px 0 0", fontSize: 12.5, color: T.text2 }}>Optimization opportunities and best-practice gaps</p>
              </div>
              {[
                { icon: AlertTriangle, color: T.amber, title: "Add Connection Pooling", desc: "Current DB setup creates a new connection per request. pgBouncer or built-in pool (pg.Pool) would reduce latency by ~40ms at scale.", severity: "High Impact" },
                { icon: Zap, color: T.green, title: "Enable Redis Persistence", desc: "Redis is configured as pure in-memory. Enabling AOF persistence prevents data loss on restart without significant performance cost.", severity: "Medium Impact" },
                { icon: Shield, color: T.accent, title: "Add Request Idempotency Keys", desc: "POST /api/orders has no idempotency — duplicate requests from retries could create duplicate orders. Add an idempotency-key header check.", severity: "Critical" },
                { icon: Clock, color: T.purple, title: "Implement Cache TTL Strategy", desc: "Cache entries have no TTL set — stale data will accumulate indefinitely. Use a tiered TTL: 5min for user sessions, 1hr for product listings.", severity: "Medium Impact" },
              ].map((tip, i) => (
                <div key={i} style={{ background: T.bg2, border: `1px solid ${T.border}`, borderRadius: 10, padding: "14px 16px", marginBottom: 10, display: "flex", gap: 12, transition: "border-color 0.15s" }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = tip.color + "66"}
                  onMouseLeave={e => e.currentTarget.style.borderColor = T.border}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: tip.color + "18", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <tip.icon size={15} color={tip.color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 13.5, fontWeight: 600, color: T.text0 }}>{tip.title}</span>
                      <span style={{ fontSize: 10.5, color: tip.color, background: tip.color + "18", padding: "1px 7px", borderRadius: 10 }}>{tip.severity}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 12.5, color: T.text1, lineHeight: 1.6 }}>{tip.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── STATUS BAR ── */}
      <div style={{ height: 22, background: T.accentDim, display: "flex", alignItems: "center", padding: "0 12px", gap: 16, flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#cfe2ff" }}>
          <GitBranch size={11} />
          main
        </div>
        <div style={{ fontSize: 11, color: "#cfe2ff" }}>
          {repoLoaded ? `✓ ${repoUrl.split("/").slice(-2).join("/")}` : "No repo loaded"}
        </div>
        <div style={{ marginLeft: "auto", fontSize: 11, color: "#cfe2ff" }}>
          GitChat v1.0 · Powered by Gemini
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #30363d; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #484f58; }
        textarea { overflow: hidden; }
      `}</style>
    </div>
  );
}
