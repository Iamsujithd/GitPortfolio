"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Star, GitFork, Zap, MessageSquare, Filter, Github } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const examples = [
    "https://github.com/torvalds",
    "https://github.com/gaearon",
    "https://github.com/sindresorhus",
    "https://github.com/yyx990803",
  ];

  const handleExplore = () => {
    if (!url.trim()) {
      setError("Please enter a GitHub profile URL");
      return;
    }
    setError("");
    setLoading(true);

    // Extract username for routing
    let username = url.trim()
      .replace(/https?:\/\//, "")
      .replace(/^github\.com\//, "")
      .replace(/\/$/, "")
      .split("/")[0]
      .split("?")[0];

    if (!username) {
      setError("Invalid GitHub URL. Try: https://github.com/username");
      setLoading(false);
      return;
    }

    router.push(`/profile/${username}?url=${encodeURIComponent(url.trim())}`);
  };

  return (
    <div style={{ minHeight: "100vh", position: "relative", overflow: "hidden" }}>
      {/* Background orbs */}
      <div className="hero-bg">
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="hero-orb hero-orb-3" />
      </div>

      {/* Grid overlay */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none",
        backgroundImage: "linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
      }} />

      <div style={{ position: "relative", zIndex: 1 }}>
        {/* Nav */}
        <nav style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "20px 40px", borderBottom: "1px solid rgba(255,255,255,0.06)",
          backdropFilter: "blur(16px)", background: "rgba(10,10,15,0.6)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Github size={20} color="white" />
            </div>
            <span style={{ fontSize: 18, fontWeight: 700, color: "#f0f0f8" }}>GitPortfolio</span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer">
              <button className="btn-secondary" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Github size={14} /> GitHub
              </button>
            </a>
          </div>
        </nav>

        {/* Hero */}
        <main style={{ maxWidth: 900, margin: "0 auto", padding: "80px 24px 60px", textAlign: "center" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)",
            borderRadius: 20, padding: "6px 16px", marginBottom: 32,
            fontSize: 13, color: "#c084fc",
          }}>
            <Zap size={14} /> Powered by GitHub GraphQL API + Gemini AI
          </div>

          <h1 style={{ fontSize: "clamp(2.5rem, 6vw, 4.5rem)", fontWeight: 900, lineHeight: 1.1, marginBottom: 24 }}>
            Explore any GitHub profile{" "}
            <span className="gradient-text">with AI intelligence</span>
          </h1>

          <p style={{ fontSize: 20, color: "var(--text-secondary)", maxWidth: 640, margin: "0 auto 48px", lineHeight: 1.6 }}>
            Fetch live stats, filter projects by tech stack, get AI-powered summaries,
            and chat with any developer&apos;s portfolio — all in one place.
          </p>

          {/* URL Input */}
          <div style={{ maxWidth: 640, margin: "0 auto" }}>
            <div style={{
              display: "flex", gap: 12, background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16,
              padding: 8, backdropFilter: "blur(16px)",
            }}>
              <input
                id="github-url-input"
                className="input-field"
                type="text"
                placeholder="https://github.com/username"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleExplore()}
                style={{
                  background: "transparent", border: "none", boxShadow: "none",
                  flex: 1, padding: "10px 14px", fontSize: 15,
                }}
              />
              <button
                id="explore-btn"
                className="btn-primary"
                onClick={handleExplore}
                disabled={loading}
                style={{ minWidth: 120, display: "flex", alignItems: "center", gap: 8 }}
              >
                {loading ? (
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", display: "inline-block", animation: "spin 0.8s linear infinite" }} />
                    Loading
                  </span>
                ) : (
                  <><Search size={16} /> Explore</>
                )}
              </button>
            </div>

            {error && (
              <p style={{ marginTop: 10, color: "#ef4444", fontSize: 14 }}>{error}</p>
            )}

            {/* Example profiles */}
            <div style={{ marginTop: 20, display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
              <span style={{ fontSize: 13, color: "var(--text-muted)", alignSelf: "center" }}>Try:</span>
              {examples.map((ex) => (
                <button
                  key={ex}
                  className="btn-secondary mono"
                  style={{ fontSize: 12, padding: "5px 12px" }}
                  onClick={() => setUrl(ex)}
                >
                  {ex.replace("https://github.com/", "@")}
                </button>
              ))}
            </div>
          </div>

          {/* Feature cards */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 16, marginTop: 80, textAlign: "left",
          }}>
            {[
              {
                icon: <Star size={20} color="#f59e0b" />,
                title: "Live GitHub Stats",
                desc: "Real-time stars, forks, languages, last commit — fetched via GitHub GraphQL API",
              },
              {
                icon: <Filter size={20} color="#3b82f6" />,
                title: "Tech Tag Filtering",
                desc: "Filter repos by #React, #Java, #Python — find exactly the work that matters",
              },
              {
                icon: <Zap size={20} color="#c084fc" />,
                title: "AI Repo Summaries",
                desc: "Gemini AI reads README and code to highlight key features and architecture",
              },
              {
                icon: <MessageSquare size={20} color="#10b981" />,
                title: "Chat with Profile",
                desc: 'Ask anything: "What are their strongest skills?" — conversational AI answers',
              },
            ].map((f) => (
              <div key={f.title} className="glass-card" style={{ padding: 24 }}>
                <div style={{ marginBottom: 12 }}>{f.icon}</div>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>{f.title}</h3>
                <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </main>

        {/* Footer */}
        <footer style={{
          textAlign: "center", padding: "32px 24px",
          color: "var(--text-muted)", fontSize: 13,
          borderTop: "1px solid rgba(255,255,255,0.05)",
        }}>
          Built with Java + Spring Boot · Next.js · GitHub GraphQL API · Gemini AI
        </footer>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
