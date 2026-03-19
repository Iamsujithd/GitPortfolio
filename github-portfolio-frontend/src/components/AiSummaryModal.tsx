"use client";

import { useState, useRef, useEffect } from "react";
import { Repository, SummarizeResponse, summarizeRepo } from "@/lib/api";
import { X, Zap, Code2, Layers, Star, GitFork, ExternalLink } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface AiSummaryModalProps {
  repo: Repository | null;
  onClose: () => void;
}

export function AiSummaryModal({ repo, onClose }: AiSummaryModalProps) {
  const [summary, setSummary] = useState<SummarizeResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!repo) {
      setSummary(null);
      setError("");
      return;
    }
    setLoading(true);
    setError("");
    setSummary(null);
    summarizeRepo(repo.url)
      .then(setSummary)
      .catch((e) => setError(e.message || "Failed to summarize"))
      .finally(() => setLoading(false));
  }, [repo]);

  if (!repo) return null;

  return (
    <div
      ref={overlayRef}
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
      }}
    >
      <div
        style={{
          background: "var(--bg-card)", border: "1px solid var(--border-hover)",
          borderRadius: 20, padding: "32px", width: "100%", maxWidth: 680,
          maxHeight: "85vh", overflow: "auto", position: "relative",
          boxShadow: "0 40px 120px rgba(0,0,0,0.5), 0 0 0 1px rgba(124,58,237,0.2)",
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          style={{
            position: "absolute", top: 16, right: 16, background: "rgba(255,255,255,0.08)",
            border: "1px solid var(--border)", borderRadius: 8, padding: "6px 8px",
            cursor: "pointer", color: "var(--text-secondary)", display: "flex", alignItems: "center",
          }}
        >
          <X size={16} />
        </button>

        {/* Repo header */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: "linear-gradient(135deg, rgba(124,58,237,0.4), rgba(79,70,229,0.4))",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Zap size={16} color="#c084fc" />
            </div>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700 }}>{repo.name}</h2>
              <p style={{ fontSize: 12, color: "var(--text-muted)" }}>AI-Powered Analysis</p>
            </div>
          </div>

          {/* Quick stats */}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 12 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--text-muted)" }}>
              <Star size={12} color="#f59e0b" /> {repo.stargazerCount} stars
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--text-muted)" }}>
              <GitFork size={12} /> {repo.forkCount} forks
            </span>
            {repo.primaryLanguage && (
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>📌 {repo.primaryLanguage}</span>
            )}
            <a href={repo.url} target="_blank" rel="noopener noreferrer"
              style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "#7c3aed", textDecoration: "none" }}>
              <ExternalLink size={11} /> View on GitHub
            </a>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: "center", padding: "40px 20px" }}>
            <div style={{
              width: 40, height: 40, border: "3px solid rgba(124,58,237,0.2)",
              borderTopColor: "#7c3aed", borderRadius: "50%",
              animation: "spin 0.8s linear infinite", margin: "0 auto 16px",
            }} />
            <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
              Analyzing repository with AI...
            </p>
            <p style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 6 }}>
              Reading README, languages, and metadata
            </p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div style={{
            background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
            borderRadius: 12, padding: "16px 20px", color: "#fca5a5", fontSize: 14,
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Summary */}
        {summary && !loading && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Overview */}
            <div style={{
              background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)",
              borderRadius: 12, padding: "16px 18px",
            }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: "#c084fc", marginBottom: 8 }}>📋 Overview</p>
              <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.7 }}>
                {summary.summary}
              </p>
            </div>

            {/* Key Technologies */}
            {summary.keyTechnologies && summary.keyTechnologies.length > 0 && (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                  <Code2 size={14} color="#3b82f6" />
                  <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>Key Technologies</p>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {summary.keyTechnologies.map((tech) => (
                    <span key={tech} className="tag" style={{ fontSize: 12 }}>{tech}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Key Features */}
            {summary.keyFeatures && summary.keyFeatures.length > 0 && (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                  <Layers size={14} color="#10b981" />
                  <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>Key Features</p>
                </div>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
                  {summary.keyFeatures.map((f, i) => (
                    <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 13, color: "var(--text-secondary)" }}>
                      <span style={{ color: "#10b981", fontWeight: 700, marginTop: 1 }}>✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Technical Overview */}
            {summary.technicalOverview && (
              <div>
                <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", marginBottom: 10 }}>
                  🏗️ Technical Deep Dive
                </p>
                <div className="markdown-content" style={{ fontSize: 13, lineHeight: 1.7 }}>
                  <ReactMarkdown>{summary.technicalOverview}</ReactMarkdown>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
