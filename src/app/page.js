"use client";
import { useState, useRef, useEffect } from "react";

function generateId() { return Math.random().toString(36).slice(2, 9); }
function formatTime(date) { return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }
function formatDate(date) {
  const now = new Date();
  const diff = now - date;
  if (diff < 86400000) return "Today";
  if (diff < 172800000) return "Yesterday";
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

function getTheme(dark) {
  return dark ? {
    bg: "#0f0f0f", bgMuted: "#141414",
    surface: "#1e1e1e", surfaceHover: "#252525", border: "#2e2e2e",
    text: "#f0f0f0", textMuted: "#888", textFaint: "#555",
    navBg: "#111", sidebarBg: "#111", inputBg: "#1e1e1e", inputBorder: "#2e2e2e",
    userBubble: "#f0f0f0", userBubbleText: "#0f0f0f",
    aiBubble: "#1e1e1e", aiBubbleText: "#f0f0f0", aiBubbleBorder: "#2e2e2e",
    pillBg: "#252525", pillBorder: "#333", pillText: "#aaa",
    btnPrimary: "#f0f0f0", btnPrimaryText: "#0f0f0f",
    btnDisabled: "#2a2a2a", btnDisabledText: "#555",
    activeChat: "#252525", activeChatBorder: "#f0f0f0",
    scrollThumb: "#333", codeBg: "#161616", codeHeader: "#1c1c1c",
    dropBorder: "#555", tabBar: "#111",
  } : {
    bg: "#fafaf8", bgMuted: "#fafaf8",
    surface: "#fff", surfaceHover: "#f5f5f2", border: "#e8e8e4",
    text: "#1a1a1a", textMuted: "#aaa", textFaint: "#ccc",
    navBg: "#fff", sidebarBg: "#fff", inputBg: "#fff", inputBorder: "#e0e0db",
    userBubble: "#1a1a1a", userBubbleText: "#fff",
    aiBubble: "#fff", aiBubbleText: "#1a1a1a", aiBubbleBorder: "#eee",
    pillBg: "#f5f5f2", pillBorder: "#e8e8e4", pillText: "#555",
    btnPrimary: "#1a1a1a", btnPrimaryText: "#fff",
    btnDisabled: "#e8e8e4", btnDisabledText: "#bbb",
    activeChat: "#f5f5f2", activeChatBorder: "#1a1a1a",
    scrollThumb: "#ddd", codeBg: "#f7f7f5", codeHeader: "#efefec",
    dropBorder: "#aaa", tabBar: "#fff",
  };
}

function parseContent(content) {
  const segments = [];
  const regex = /```([^\n]*)\n([\s\S]*?)```/g;
  let last = 0, match;
  while ((match = regex.exec(content)) !== null) {
    if (match.index > last) segments.push({ type: "text", text: content.slice(last, match.index) });
    segments.push({ type: "code", lang: match[1].trim(), code: match[2] });
    last = match.index + match[0].length;
  }
  if (last < content.length) segments.push({ type: "text", text: content.slice(last) });
  return segments;
}

function CodeBlock({ seg, t }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const filename = seg.lang && seg.lang.includes(".") ? seg.lang : (seg.lang ? `output.${seg.lang}` : "output.txt");
  const lineCount = seg.code.split("\n").length;

  function download() {
    const blob = new Blob([seg.code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  function copyCode() {
    navigator.clipboard.writeText(seg.code).catch(() => {
      const ta = document.createElement("textarea");
      ta.value = seg.code; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); document.body.removeChild(ta);
    });
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div style={{ border: `1px solid ${t.border}`, borderRadius: 10, overflow: "hidden", margin: "6px 0", fontFamily: "'SF Mono','Fira Code',monospace" }}>
      <div style={{ background: t.codeHeader, padding: "8px 10px", borderBottom: expanded ? `1px solid ${t.border}` : "none" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: t.textMuted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>📄 {filename}</span>
            <span style={{ fontSize: 11, color: t.textFaint, flexShrink: 0 }}>{lineCount}L</span>
          </div>
          <button onClick={() => setExpanded(e => !e)} style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 6, padding: "4px 8px", fontSize: 11, fontWeight: 600, cursor: "pointer", color: t.textMuted, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 3, flexShrink: 0, minHeight: 28 }}>
            {expanded ? "▲ Hide" : "▼ View"}
          </button>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={copyCode} style={{ flex: 1, background: t.surface, border: `1px solid ${t.border}`, borderRadius: 6, padding: "6px 8px", fontSize: 12, fontWeight: 600, cursor: "pointer", color: copied ? "#22c55e" : t.textMuted, fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 4, minHeight: 34 }}>
            {copied ? "✓ Copied!" : "Copy"}
          </button>
          <button onClick={download} style={{ flex: 2, background: t.btnPrimary, border: "none", borderRadius: 6, padding: "6px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer", color: t.btnPrimaryText, fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 4, minHeight: 34, overflow: "hidden" }}>
            ↓ Download {filename}
          </button>
        </div>
      </div>
      {expanded && (
        <pre style={{ margin: 0, padding: "12px 14px", background: t.codeBg, color: t.text, fontSize: 12, lineHeight: 1.6, overflowX: "auto", maxHeight: 320, overflowY: "auto", whiteSpace: "pre", fontFamily: "inherit" }}>
          {seg.code}
        </pre>
      )}
    </div>
  );
}

function MessageContent({ content, t }) {
  if (!content) return null;
  const segments = parseContent(content);
  return (
    <div>
      {segments.map((seg, i) =>
        seg.type === "code"
          ? <CodeBlock key={i} seg={seg} t={t} />
          : <span key={i} style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{seg.text}</span>
      )}
    </div>
  );
}

const TypingDots = ({ t }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "12px 16px" }}>
    {[0, 1, 2].map(i => (
      <span key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: t.textMuted, animation: "bounce 1.2s infinite", animationDelay: `${i * 0.2}s`, display: "inline-block" }} />
    ))}
  </div>
);

function UpgradeForm({ onSuccess, t }) {
  const [nameInput, setNameInput] = useState("");
  const [error, setError] = useState("");
  const [showInput, setShowInput] = useState(false);
  const [granted, setGranted] = useState(false);
  const [fading, setFading] = useState(false);

  function handleSubmit() {
    if (nameInput.trim().toLowerCase() === "mason") {
      setGranted(true);
      setTimeout(() => setFading(true), 1500);
      setTimeout(() => onSuccess(), 2200);
    } else setError("Access denied. This name is not authorised for Premium.");
  }

  if (granted) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: fading ? 0 : 1, transition: "opacity 0.6s" }}>
      <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#22c55e", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ color: "#fff", fontSize: 28 }}>✓</span>
      </div>
      <p style={{ fontSize: 22, fontWeight: 800, color: "#22c55e", margin: 0 }}>Access Granted!</p>
    </div>
  );

  if (!showInput) return (
    <button onClick={() => setShowInput(true)} style={{ background: t.btnPrimary, color: t.btnPrimaryText, border: "none", borderRadius: 10, padding: "14px 32px", fontSize: 16, fontWeight: 700, cursor: "pointer", width: "100%" }}>
      Upgrade to Premium →
    </button>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%" }}>
      <input autoFocus value={nameInput} onChange={e => { setNameInput(e.target.value); setError(""); }}
        onKeyDown={e => e.key === "Enter" && handleSubmit()} placeholder="Enter your name..."
        style={{ width: "100%", border: `1px solid ${t.border}`, background: t.inputBg, color: t.text, borderRadius: 8, padding: "14px 16px", fontSize: 16, fontWeight: 500, outline: "none", boxSizing: "border-box", textAlign: "center" }} />
      {error && <p style={{ color: "#e03535", fontSize: 13, fontWeight: 600, margin: 0, textAlign: "center" }}>{error}</p>}
      <button onClick={handleSubmit} style={{ background: t.btnPrimary, color: t.btnPrimaryText, border: "none", borderRadius: 10, padding: "14px", fontSize: 16, fontWeight: 700, cursor: "pointer", width: "100%" }}>Continue →</button>
    </div>
  );
}

function ChatRow({ c, activeChatId, openMenuId, setOpenMenuId, openChat, deleteChat, togglePin, t }) {
  const isActive = c.id === activeChatId;
  const menuOpen = openMenuId === c.id;

  return (
    <div style={{ position: "relative", marginBottom: 2 }}>
      <div style={{ display: "flex", alignItems: "center", borderRadius: 8, background: isActive ? t.activeChat : "transparent", borderLeft: isActive ? `3px solid ${t.activeChatBorder}` : "3px solid transparent" }}>
        <button onClick={() => openChat(c.id)} style={{ flex: 1, background: "transparent", border: "none", padding: "12px 4px 12px 10px", textAlign: "left", cursor: "pointer", minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: t.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.pinned ? "📌 " : ""}{c.title}</div>
          <div style={{ fontSize: 12, color: t.textMuted, marginTop: 2 }}>{formatDate(c.createdAt)}</div>
        </button>
        <button onClick={e => { e.stopPropagation(); setOpenMenuId(menuOpen ? null : c.id); }}
          style={{ background: "transparent", border: "none", cursor: "pointer", padding: "10px 12px", color: t.textMuted, fontSize: 22, flexShrink: 0, lineHeight: 1, minHeight: 44 }}>⋮</button>
      </div>
      {menuOpen && (
        <div style={{ position: "absolute", right: 4, top: "calc(100% + 2px)", background: t.surface, border: `1px solid ${t.border}`, borderRadius: 12, boxShadow: "0 8px 32px rgba(0,0,0,0.2)", zIndex: 9999, minWidth: 180, overflow: "hidden" }}>
          <button onClick={e => { e.stopPropagation(); togglePin(c.id); setOpenMenuId(null); }}
            style={{ width: "100%", background: t.surface, border: "none", padding: "14px 16px", textAlign: "left", cursor: "pointer", fontSize: 15, fontWeight: 600, color: t.text, display: "flex", alignItems: "center", gap: 10 }}>
            📌 {c.pinned ? "Unpin" : "Pin"}
          </button>
          <div style={{ height: 1, background: t.border }} />
          <button onClick={e => { e.stopPropagation(); deleteChat(c.id); }}
            style={{ width: "100%", background: t.surface, border: "none", padding: "14px 16px", textAlign: "left", cursor: "pointer", fontSize: 15, fontWeight: 600, color: "#e03535", display: "flex", alignItems: "center", gap: 10 }}>
            🗑️ Delete
          </button>
        </div>
      )}
    </div>
  );
}

export default function MaseAI() {
  const [dark, setDark] = useState(false);
  const [page, setPage] = useState("home");
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [outOfCredits, setOutOfCredits] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  const t = getTheme(dark);
  const activeChat = chats.find(c => c.id === activeChatId);
  const messages = activeChat?.messages || [];
  const pinnedChats = chats.filter(c => c.pinned);
  const unpinnedChats = chats.filter(c => !c.pinned);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  function deleteChat(id) { setChats(prev => prev.filter(c => c.id !== id)); if (activeChatId === id) setActiveChatId(null); setOpenMenuId(null); }
  function togglePin(id) { setChats(prev => prev.map(c => c.id === id ? { ...c, pinned: !c.pinned } : c)); setOpenMenuId(null); }

  function newChat() {
    const id = generateId();
    setChats(prev => [{ id, title: "New Chat", messages: [], createdAt: new Date() }, ...prev]);
    setActiveChatId(id); setOutOfCredits(false); setPage("chat"); setDrawerOpen(false);
    setTimeout(() => inputRef.current?.focus(), 150);
  }

  function openChat(id) { setActiveChatId(id); setPage("chat"); setOpenMenuId(null); setDrawerOpen(false); }

  async function readFileAsText(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => resolve(e.target.result);
      reader.onerror = () => reject(new Error("Failed"));
      if (file.type.startsWith("image/")) reader.readAsDataURL(file);
      else reader.readAsText(file);
    });
  }

  async function processFiles(fileList) {
    const files = Array.from(fileList);
    if (!files.length) return;
    const processed = await Promise.all(files.map(async f => {
      try { const content = await readFileAsText(f); return { name: f.name, type: f.type, content, isImage: f.type.startsWith("image/") }; }
      catch { return { name: f.name, type: f.type, content: null, error: true }; }
    }));
    setAttachedFiles(prev => [...prev, ...processed]);
  }

  async function handleFileAttach(e) { await processFiles(e.target.files); e.target.value = ""; }
  function handleDragOver(e) { e.preventDefault(); setDragOver(true); }
  function handleDragLeave(e) { e.preventDefault(); setDragOver(false); }
  async function handleDrop(e) { e.preventDefault(); setDragOver(false); if (page !== "chat") newChat(); await processFiles(e.dataTransfer.files); }
  function removeFile(index) { setAttachedFiles(prev => prev.filter((_, i) => i !== index)); }

  async function sendMessage() {
    if ((!input.trim() && attachedFiles.length === 0) || loading) return;
    const userText = input.trim();
    const filesToSend = [...attachedFiles];
    setInput(""); setAttachedFiles([]);

    let chatId = activeChatId;
    let currentChats = chats;

    if (!chatId) {
      const id = generateId();
      const chat = { id, title: (userText || filesToSend[0]?.name || "New Chat").slice(0, 36), messages: [], createdAt: new Date() };
      currentChats = [chat, ...chats];
      setChats(currentChats); setActiveChatId(id); chatId = id; setPage("chat");
    }

    const userMsg = { role: "user", content: userText, files: filesToSend, time: new Date() };
    const currentUserMsgCount = (currentChats.find(c => c.id === chatId)?.messages || []).filter(m => m.role === "user").length + 1;
    if (currentUserMsgCount > 4) { setOutOfCredits(true); return; }

    setChats(prev => prev.map(c => c.id !== chatId ? c : {
      ...c,
      title: c.messages.length === 0 ? (userText || filesToSend[0]?.name || "New Chat").slice(0, 36) : c.title,
      messages: [...c.messages, userMsg],
    }));

    setLoading(true);
    try {
      // Build clean API messages (inject file content)
      const apiMessages = [...(currentChats.find(c => c.id === chatId)?.messages || []), userMsg].map(m => {
        if (m.role !== "user" || !m.files?.length) return { role: m.role, content: m.content };
        const fileParts = m.files.map(f => {
          if (f.error) return `[File: ${f.name} — could not be read]`;
          if (f.isImage) return `[Image: ${f.name}]`;
          return `[File: ${f.name}]\n\`\`\`${f.name}\n${f.content?.slice(0, 12000)}\n\`\`\``;
        }).join("\n\n");
        return { role: "user", content: [fileParts, m.content].filter(Boolean).join("\n\n") };
      });

      // ✅ Call OUR backend, not Anthropic directly
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = await res.json();
      const reply = data.reply || data.error || "Something went wrong.";
      setChats(prev => prev.map(c => c.id === chatId ? { ...c, messages: [...c.messages, { role: "assistant", content: reply, time: new Date() }] } : c));
    } catch {
      setChats(prev => prev.map(c => c.id === chatId ? { ...c, messages: [...c.messages, { role: "assistant", content: "Something went wrong. Please try again.", time: new Date() }] } : c));
    }
    setLoading(false);
  }

  const canSend = (input.trim() || attachedFiles.length > 0) && !loading;

  return (
    <div onClick={() => setOpenMenuId(null)} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
      style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", height: "100dvh", background: t.bg, color: t.text, display: "flex", flexDirection: "column", transition: "background 0.2s, color 0.2s", position: "relative", overflow: "hidden" }}>
      <style>{`
        @keyframes bounce { 0%,80%,100%{transform:translateY(0);opacity:0.4} 40%{transform:translateY(-6px);opacity:1} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
        @keyframes slideIn { from{transform:translateX(-100%)} to{transform:translateX(0)} }
        *{-webkit-tap-highlight-color:transparent;box-sizing:border-box}
        textarea:focus,input:focus{outline:none}
        ::-webkit-scrollbar{width:3px}
        ::-webkit-scrollbar-thumb{background:${t.scrollThumb};border-radius:4px}
      `}</style>

      {/* DRAG OVERLAY */}
      {dragOver && (
        <div style={{ position: "fixed", inset: 0, zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
          <div style={{ position: "absolute", inset: 0, background: dark ? "rgba(0,0,0,0.75)" : "rgba(250,250,248,0.88)", backdropFilter: "blur(6px)" }} />
          <div style={{ position: "relative", border: `2px dashed ${t.dropBorder}`, borderRadius: 20, padding: "40px 48px", textAlign: "center", background: t.surface }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>📂</div>
            <p style={{ fontSize: 18, fontWeight: 700, color: t.text, margin: 0 }}>Drop to attach</p>
          </div>
        </div>
      )}

      {/* DRAWER */}
      {drawerOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 500 }} onClick={() => setDrawerOpen(false)}>
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)", backdropFilter: "blur(2px)" }} />
          <div onClick={e => e.stopPropagation()} style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: "82vw", maxWidth: 320, background: t.sidebarBg, display: "flex", flexDirection: "column", animation: "slideIn 0.22s ease", boxShadow: "4px 0 24px rgba(0,0,0,0.2)" }}>
            <div style={{ padding: "52px 16px 12px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${t.border}` }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, color: t.text }}>Mase<span style={{ color: t.textMuted }}>.ai</span></div>
                <div style={{ fontSize: 11, color: t.textFaint, letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 600 }}>Chats</div>
              </div>
              <button onClick={() => setDrawerOpen(false)} style={{ background: t.surfaceHover, border: "none", borderRadius: "50%", width: 36, height: 36, cursor: "pointer", color: t.textMuted, fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
            </div>
            <div style={{ padding: "10px 12px" }}>
              <button onClick={newChat} style={{ width: "100%", background: t.btnPrimary, color: t.btnPrimaryText, border: "none", borderRadius: 10, padding: "13px", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>+ New Chat</button>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "4px 10px" }} onClick={e => e.stopPropagation()}>
              {chats.length === 0 && <p style={{ color: t.textMuted, fontSize: 14, padding: "12px 4px" }}>No chats yet</p>}
              {pinnedChats.length > 0 && (<>
                <div style={{ fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase", color: t.textFaint, fontWeight: 700, padding: "8px 4px 4px" }}>📌 Pinned</div>
                {pinnedChats.map(c => <ChatRow key={c.id} c={c} activeChatId={activeChatId} openMenuId={openMenuId} setOpenMenuId={setOpenMenuId} openChat={openChat} deleteChat={deleteChat} togglePin={togglePin} t={t} />)}
                {unpinnedChats.length > 0 && <div style={{ fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase", color: t.textFaint, fontWeight: 700, padding: "10px 4px 4px" }}>Recent</div>}
              </>)}
              {unpinnedChats.map(c => <ChatRow key={c.id} c={c} activeChatId={activeChatId} openMenuId={openMenuId} setOpenMenuId={setOpenMenuId} openChat={openChat} deleteChat={deleteChat} togglePin={togglePin} t={t} />)}
            </div>
            <div style={{ padding: "12px 16px", borderTop: `1px solid ${t.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: t.textMuted }}>{dark ? "Dark mode" : "Light mode"}</span>
              <button onClick={() => setDark(d => !d)} style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}>
                <span style={{ width: 44, height: 24, borderRadius: 12, background: dark ? t.btnPrimary : "#d0d0cb", position: "relative", display: "inline-block", transition: "background 0.2s" }}>
                  <span style={{ position: "absolute", top: 3, left: dark ? 22 : 3, width: 18, height: 18, borderRadius: "50%", background: dark ? "#0f0f0f" : "#fff", transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.25)" }} />
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOP BAR */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", height: 56, background: t.navBg, borderBottom: `1px solid ${t.border}`, flexShrink: 0 }}>
        <button onClick={() => setDrawerOpen(true)} style={{ background: "none", border: "none", cursor: "pointer", color: t.text, padding: 8, minWidth: 44, minHeight: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>
        <div onClick={() => setPage("home")} style={{ cursor: "pointer", textAlign: "center" }}>
          <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.5px", color: t.text, lineHeight: 1.1 }}>Mase<span style={{ color: t.textMuted }}>.ai</span></div>
          {page === "chat" && activeChat && (
            <div style={{ fontSize: 11, color: t.textFaint, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 160 }}>{activeChat.title}</div>
          )}
        </div>
        <button onClick={() => setDark(d => !d)} style={{ background: "none", border: "none", cursor: "pointer", color: t.textMuted, padding: 8, minWidth: 44, minHeight: 44, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
          {dark ? "☽" : "☀︎"}
        </button>
      </div>

      {/* PAGE CONTENT */}
      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column", minHeight: 0 }}>

        {/* HOME */}
        {page === "home" && (
          <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", textAlign: "center" }}>
            <p style={{ fontSize: 12, letterSpacing: "0.22em", textTransform: "uppercase", color: t.textMuted, marginBottom: 16, fontWeight: 600 }}>Welcome to</p>
            <h1 style={{ fontSize: "clamp(48px, 14vw, 80px)", fontWeight: 800, margin: "0 0 12px", lineHeight: 1, letterSpacing: "-2px", color: t.text }}>Mase<span style={{ color: t.textMuted }}>.ai</span></h1>
            <p style={{ fontSize: 17, color: t.textMuted, maxWidth: 340, lineHeight: 1.65, margin: "0 0 36px", fontWeight: 500 }}>A calm, intelligent assistant — ready to think alongside you.</p>
            <button onClick={newChat} style={{ background: t.btnPrimary, color: t.btnPrimaryText, border: "none", borderRadius: 12, padding: "16px 36px", fontSize: 16, fontWeight: 700, cursor: "pointer", marginBottom: 40, width: "100%", maxWidth: 320 }}>
              Start a conversation →
            </button>
            {chats.length > 0 && (
              <div style={{ width: "100%", maxWidth: 400 }}>
                <p style={{ fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: t.textMuted, marginBottom: 12, fontWeight: 700 }}>Recent chats</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {chats.slice(0, 4).map(c => (
                    <button key={c.id} onClick={() => openChat(c.id)} style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 10, padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", color: t.text, fontSize: 15, fontWeight: 500, minHeight: 52 }}>
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "70%", textAlign: "left" }}>{c.title}</span>
                      <span style={{ color: t.textMuted, fontSize: 12, flexShrink: 0 }}>{formatDate(c.createdAt)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* CHAT */}
        {page === "chat" && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minHeight: 0, position: "relative" }}>
            {outOfCredits && (
              <div style={{ position: "absolute", inset: 0, zIndex: 100, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
                <div style={{ position: "absolute", inset: 0, backdropFilter: "blur(12px)", background: dark ? "rgba(0,0,0,0.7)" : "rgba(250,250,248,0.6)" }} />
                <div style={{ position: "relative", width: "100%", background: t.surface, borderRadius: "20px 20px 0 0", padding: "28px 24px 40px", boxShadow: "0 -8px 40px rgba(0,0,0,0.2)" }}>
                  <div style={{ width: 40, height: 4, background: t.border, borderRadius: 2, margin: "0 auto 24px" }} />
                  <div style={{ fontSize: 36, textAlign: "center", marginBottom: 12 }}>✦</div>
                  <h2 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 10px", color: t.text, textAlign: "center" }}>Out of credits</h2>
                  <p style={{ fontSize: 15, color: t.textMuted, lineHeight: 1.6, margin: "0 0 24px", textAlign: "center" }}>Upgrade to Premium for unlimited chats.</p>
                  <UpgradeForm onSuccess={() => setOutOfCredits(false)} t={t} />
                  <p style={{ marginTop: 12, fontSize: 12, color: t.textFaint, textAlign: "center" }}>4 free questions used</p>
                </div>
              </div>
            )}

            <div style={{ flex: 1, overflowY: "auto", padding: "16px 0 8px", WebkitOverflowScrolling: "touch" }}>
              {messages.length === 0 && (
                <div style={{ textAlign: "center", padding: "48px 24px", color: t.textMuted }}>
                  <p style={{ fontSize: 28, marginBottom: 8 }}>✦</p>
                  <p style={{ fontSize: 17, fontWeight: 600 }}>Ask Mase anything.</p>
                  <p style={{ fontSize: 13, marginTop: 6, color: t.textFaint }}>Attach files using the paperclip button.</p>
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} style={{ padding: "0 12px", marginBottom: 20, display: "flex", flexDirection: "column", alignItems: m.role === "user" ? "flex-end" : "flex-start", animation: "fadeIn 0.2s ease" }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: t.textFaint, marginBottom: 4 }}>{m.role === "user" ? "You" : "Mase.ai"} · {formatTime(m.time)}</div>
                  <div style={{ position: "relative", maxWidth: m.role === "assistant" ? "100%" : "88%" }}>
                    {m.files?.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 6 }}>
                        {m.files.map((f, fi) => (
                          <div key={fi} style={{ background: m.role === "user" ? "rgba(255,255,255,0.14)" : t.pillBg, border: `1px solid ${m.role === "user" ? "rgba(255,255,255,0.18)" : t.pillBorder}`, borderRadius: 8, padding: "4px 8px", fontSize: 12, fontWeight: 600, color: m.role === "user" ? (dark ? "#ccc" : "#fff") : t.pillText, display: "flex", alignItems: "center", gap: 5 }}>
                            <span>{f.isImage ? "🖼️" : "📄"}</span>
                            <span style={{ maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {m.role === "assistant" ? (
                      <div style={{ background: t.aiBubble, color: t.aiBubbleText, border: `1px solid ${t.aiBubbleBorder}`, borderRadius: "16px 16px 16px 4px", padding: "12px 16px", fontSize: 15, lineHeight: 1.7, boxShadow: "0 1px 4px rgba(0,0,0,0.07)", width: "100%" }}>
                        <MessageContent content={m.content} t={t} />
                      </div>
                    ) : m.content ? (
                      <div style={{ background: t.userBubble, color: t.userBubbleText, borderRadius: "16px 16px 4px 16px", padding: "12px 16px", fontSize: 15, lineHeight: 1.7, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                        {m.content}
                      </div>
                    ) : null}
                    <button onClick={() => {
                      navigator.clipboard.writeText(m.content).then(() => { setCopiedId(i); setTimeout(() => setCopiedId(null), 2000); }).catch(() => {
                        const ta = document.createElement("textarea"); ta.value = m.content; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta); setCopiedId(i); setTimeout(() => setCopiedId(null), 2000);
                      });
                    }} style={{ marginTop: 4, background: "none", border: "none", cursor: "pointer", padding: "4px 2px", color: copiedId === i ? "#22c55e" : t.textFaint, display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 600, alignSelf: m.role === "user" ? "flex-end" : "flex-start" }}>
                      {copiedId === i ? "✓ Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              ))}
              {loading && (
                <div style={{ padding: "0 12px", marginBottom: 16 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: t.textFaint, marginBottom: 4 }}>Mase.ai</div>
                  <div style={{ background: t.aiBubble, border: `1px solid ${t.aiBubbleBorder}`, borderRadius: "16px 16px 16px 4px", display: "inline-block" }}>
                    <TypingDots t={t} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div style={{ background: t.bgMuted, borderTop: `1px solid ${t.border}`, padding: "10px 12px 16px", flexShrink: 0, paddingBottom: "calc(16px + env(safe-area-inset-bottom))" }}>
              {attachedFiles.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 8 }}>
                  {attachedFiles.map((f, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 5, background: t.pillBg, border: `1px solid ${t.pillBorder}`, borderRadius: 8, padding: "4px 6px 4px 9px", fontSize: 12, fontWeight: 600, color: t.pillText }}>
                      <span>{f.isImage ? "🖼️" : "📄"}</span>
                      <span style={{ maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</span>
                      <button onClick={() => removeFile(i)} style={{ background: "none", border: "none", cursor: "pointer", color: t.textMuted, fontSize: 16, lineHeight: 1, padding: "0 2px", minWidth: 24, minHeight: 24 }}>×</button>
                    </div>
                  ))}
                </div>
              )}
              <div style={{ display: "flex", gap: 8, alignItems: "flex-end", background: t.inputBg, border: `1px solid ${t.inputBorder}`, borderRadius: 16, padding: "8px 8px 8px 12px", boxShadow: "0 1px 8px rgba(0,0,0,0.05)" }}>
                <input ref={fileInputRef} type="file" multiple onChange={handleFileAttach} style={{ display: "none" }} accept=".txt,.md,.js,.jsx,.ts,.tsx,.py,.json,.csv,.html,.css,.xml,.yaml,.yml,.png,.jpg,.jpeg,.gif,.webp" />
                <button onClick={() => fileInputRef.current?.click()} style={{ background: "none", border: "none", cursor: "pointer", color: t.textMuted, display: "flex", alignItems: "center", justifyContent: "center", padding: 4, minWidth: 36, minHeight: 36, flexShrink: 0 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
                  </svg>
                </button>
                <textarea ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && typeof window !== "undefined" && window.innerWidth > 600) { e.preventDefault(); sendMessage(); } }}
                  placeholder="Message Mase.ai..." rows={1}
                  style={{ flex: 1, border: "none", background: "transparent", resize: "none", fontSize: 16, fontWeight: 500, color: t.text, lineHeight: 1.5, maxHeight: 120, overflowY: "auto", padding: "4px 0" }} />
                <button onClick={sendMessage} disabled={!canSend}
                  style={{ background: canSend ? t.btnPrimary : t.btnDisabled, color: canSend ? t.btnPrimaryText : t.btnDisabledText, border: "none", borderRadius: 10, width: 38, height: 38, cursor: canSend ? "pointer" : "default", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  ↑
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ABOUT */}
        {page === "about" && (
          <div style={{ flex: 1, overflowY: "auto", padding: "40px 24px" }}>
            <div style={{ maxWidth: 480, margin: "0 auto" }}>
              <p style={{ fontSize: 11, letterSpacing: "0.22em", textTransform: "uppercase", color: t.textMuted, marginBottom: 12, fontWeight: 700 }}>About</p>
              <h2 style={{ fontSize: 40, fontWeight: 800, margin: "0 0 24px", letterSpacing: "-1.5px", color: t.text }}>Mase<span style={{ color: t.textMuted }}>.ai</span></h2>
              <div style={{ borderTop: `1px solid ${t.border}`, paddingTop: 24, display: "flex", flexDirection: "column", gap: 20 }}>
                {[
                  { label: "What is it", text: "Mase.ai is a personal AI assistant built for clear thinking. Ask it anything — it'll give you a direct, thoughtful answer without the noise." },
                  { label: "Philosophy", text: "Clean. Minimal. Useful. No distractions, no clutter — just a calm space to think and get things done." },
                  { label: "Est.", text: "2026" },
                ].map(({ label, text }) => (
                  <div key={label}>
                    <p style={{ fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: t.textMuted, marginBottom: 6, fontWeight: 700 }}>{label}</p>
                    <p style={{ fontSize: 16, fontWeight: 500, color: t.textMuted, lineHeight: 1.7, margin: 0 }}>{text}</p>
                  </div>
                ))}
              </div>
              <button onClick={newChat} style={{ background: t.btnPrimary, color: t.btnPrimaryText, border: "none", borderRadius: 12, padding: "16px", fontSize: 16, fontWeight: 700, cursor: "pointer", marginTop: 36, width: "100%" }}>
                Start chatting →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM TAB BAR */}
      <div style={{ display: "flex", background: t.tabBar, borderTop: `1px solid ${t.border}`, paddingBottom: "env(safe-area-inset-bottom)", flexShrink: 0 }}>
        {[
          { id: "home", label: "Home", icon: "⌂" },
          { id: "chat", label: "Chat", icon: "✦" },
          { id: "about", label: "About", icon: "ℹ" },
        ].map(({ id, label, icon }) => (
          <button key={id} onClick={() => { if (id === "chat" && !activeChatId) newChat(); else setPage(id); }}
            style={{ flex: 1, background: "none", border: "none", cursor: "pointer", padding: "10px 4px 8px", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, color: page === id ? t.text : t.textMuted, minHeight: 56 }}>
            <span style={{ fontSize: 20, opacity: page === id ? 1 : 0.45 }}>{icon}</span>
            <span style={{ fontSize: 10, fontWeight: page === id ? 700 : 500 }}>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
