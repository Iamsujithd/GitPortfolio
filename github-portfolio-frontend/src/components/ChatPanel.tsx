"use client";

import { useState, useRef, useEffect } from "react";
import { ChatMessage, chatWithProfile } from "@/lib/api";
import { Send, Bot, User, MessageSquare, X, Sparkles, ChevronDown } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface ChatPanelProps {
  profileUrl: string;
  username: string;
  isOpen: boolean;
  onToggle: () => void;
}

const SUGGESTED_QUESTIONS = [
  "What are this developer's strongest technical skills?",
  "What are their most impressive projects?",
  "What programming languages do they use most?",
  "Tell me about their open source contributions.",
  "Would this developer be a good fit for a backend role?",
];

export function ChatPanel({ profileUrl, username, isOpen, onToggle }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: `Hi! I'm your AI guide to **@${username}'s** GitHub profile. Ask me anything — their tech stack, best projects, open source activity, or whether they'd be a great hire! 🚀`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const sendMessage = async (text?: string) => {
    const messageText = (text || input).trim();
    if (!messageText || loading) return;

    const userMsg: ChatMessage = { role: "user", content: messageText };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await chatWithProfile(profileUrl, messageText, messages);
      setMessages([...newMessages, { role: "assistant", content: response.answer }]);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "Failed to get response. Please try again.";
      setMessages([
        ...newMessages,
        { role: "assistant", content: `❌ Error: ${errorMessage}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Toggle button (floating) */}
      <button
        id="chat-toggle-btn"
        onClick={onToggle}
        style={{
          position: "fixed", bottom: 28, right: 28, zIndex: 500,
          width: 56, height: 56, borderRadius: "50%",
          background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
          border: "none", cursor: "pointer", display: "flex",
          alignItems: "center", justifyContent: "center",
          boxShadow: "0 8px 30px rgba(124,58,237,0.5)",
          transition: "all 0.3s ease",
        }}
      >
        {isOpen ? <X size={22} color="white" /> : <MessageSquare size={22} color="white" />}
      </button>

      {/* Panel */}
      <div
        style={{
          position: "fixed", bottom: 100, right: 28, zIndex: 500,
          width: 400, height: 560,
          background: "rgba(16,16,22,0.97)", backdropFilter: "blur(20px)",
          border: "1px solid rgba(124,58,237,0.4)",
          borderRadius: 20, display: "flex", flexDirection: "column",
          boxShadow: "0 32px 100px rgba(0,0,0,0.6), 0 0 0 1px rgba(124,58,237,0.2)",
          transform: isOpen ? "translateY(0) scale(1)" : "translateY(20px) scale(0.95)",
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? "all" : "none",
          transition: "all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div style={{
          padding: "16px 18px", borderBottom: "1px solid rgba(255,255,255,0.06)",
          background: "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(79,70,229,0.15))",
          display: "flex", alignItems: "center", gap: 10,
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Bot size={18} color="white" />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 14, fontWeight: 700 }}>Profile AI Chat</p>
            <p style={{ fontSize: 11, color: "var(--text-muted)" }}>@{username} · powered by Gemini</p>
          </div>
          <div style={{
            width: 8, height: 8, borderRadius: "50%", background: "#10b981",
            boxShadow: "0 0 8px #10b981",
          }} />
        </div>

        {/* Messages */}
        <div
          className="chat-scroll"
          style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 12 }}
        >
          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                display: "flex", gap: 8,
                flexDirection: msg.role === "user" ? "row-reverse" : "row",
                alignItems: "flex-end",
              }}
            >
              {/* Avatar */}
              <div style={{
                width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                background: msg.role === "assistant"
                  ? "linear-gradient(135deg, #7c3aed, #4f46e5)"
                  : "rgba(255,255,255,0.1)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {msg.role === "assistant" ? <Bot size={14} color="white" /> : <User size={14} color="white" />}
              </div>

              {/* Bubble */}
              <div
                className={msg.role === "user" ? "chat-bubble-user" : "chat-bubble-assistant"}
                style={{
                  maxWidth: "80%", padding: "10px 14px",
                  fontSize: 13, lineHeight: 1.6,
                }}
              >
                {msg.role === "assistant" ? (
                  <div className="markdown-content">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p>{msg.content}</p>
                )}
              </div>
            </div>
          ))}

          {/* Loading indicator */}
          {loading && (
            <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%",
                background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Bot size={14} color="white" />
              </div>
              <div className="chat-bubble-assistant" style={{ padding: "12px 16px", display: "flex", gap: 5 }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{
                    width: 6, height: 6, borderRadius: "50%", background: "#7c3aed",
                    animation: `bounce 1.2s ${i * 0.2}s ease-in-out infinite`,
                  }} />
                ))}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggested questions (shown when only initial message) */}
        {messages.length === 1 && (
          <div style={{ padding: "0 12px 8px" }}>
            <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 6, paddingLeft: 4 }}>
              <Sparkles size={10} style={{ display: "inline", marginRight: 4 }} />
              Suggested
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {SUGGESTED_QUESTIONS.slice(0, 3).map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  style={{
                    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 8, padding: "7px 12px", textAlign: "left",
                    fontSize: 11, color: "var(--text-secondary)", cursor: "pointer",
                    transition: "all 0.2s", whiteSpace: "nowrap", overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.background = "rgba(124,58,237,0.1)")}
                  onMouseOut={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.04)")}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div style={{
          padding: 12, borderTop: "1px solid rgba(255,255,255,0.06)",
          display: "flex", gap: 8, alignItems: "flex-end",
        }}>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            placeholder="Ask about this developer..."
            disabled={loading}
            style={{
              flex: 1, background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10,
              color: "var(--text-primary)", fontSize: 13, padding: "10px 14px",
              fontFamily: "Inter, sans-serif", outline: "none",
              transition: "all 0.2s",
            }}
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            style={{
              width: 38, height: 38, borderRadius: 10, border: "none",
              background: input.trim() && !loading ? "linear-gradient(135deg, #7c3aed, #4f46e5)" : "rgba(255,255,255,0.08)",
              cursor: input.trim() && !loading ? "pointer" : "not-allowed",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.2s", flexShrink: 0,
            }}
          >
            <Send size={16} color={input.trim() && !loading ? "white" : "var(--text-muted)"} />
          </button>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
      `}</style>
    </>
  );
}
