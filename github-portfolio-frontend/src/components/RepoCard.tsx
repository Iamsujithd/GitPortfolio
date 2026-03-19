"use client";

import { Repository } from "@/lib/api";
import { Star, GitFork, ExternalLink, Eye, Zap, Clock } from "lucide-react";

interface RepoCardProps {
  repo: Repository;
  onSummarize: (repo: Repository) => void;
}

const LANG_COLORS: Record<string, string> = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  Go: "#00ADD8",
  Rust: "#dea584",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Swift: "#F05138",
  Kotlin: "#A97BFF",
  Shell: "#89e051",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Vue: "#41b883",
  Dart: "#00B4AB",
  Scala: "#c22d40",
};

function timeAgo(iso: string) {
  if (!iso) return "unknown";
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

export function RepoCard({ repo, onSummarize }: RepoCardProps) {
  const langColor = repo.primaryLanguage ? LANG_COLORS[repo.primaryLanguage] || "#8b949e" : null;

  return (
    <div
      className="glass-card"
      style={{ padding: 22, display: "flex", flexDirection: "column", gap: 12, height: "100%" }}
    >
      {/* Header row */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            {repo.isFork && (
              <span style={{
                fontSize: 10, background: "rgba(59,130,246,0.15)", color: "#93c5fd",
                border: "1px solid rgba(59,130,246,0.3)", borderRadius: 4, padding: "1px 6px",
              }}>
                fork
              </span>
            )}
            {repo.isArchived && (
              <span style={{
                fontSize: 10, background: "rgba(245,158,11,0.15)", color: "#fbbf24",
                border: "1px solid rgba(245,158,11,0.3)", borderRadius: 4, padding: "1px 6px",
              }}>
                archived
              </span>
            )}
          </div>
          <a
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)", textDecoration: "none" }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {repo.name}
              <ExternalLink size={12} color="var(--text-muted)" />
            </span>
          </a>
        </div>
      </div>

      {/* Description */}
      {repo.description ? (
        <p style={{
          fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6,
          display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
          overflow: "hidden", flex: 1,
        }}>
          {repo.description}
        </p>
      ) : (
        <p style={{ fontSize: 13, color: "var(--text-muted)", fontStyle: "italic", flex: 1 }}>
          No description provided.
        </p>
      )}

      {/* Topics */}
      {repo.topics && repo.topics.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {repo.topics.slice(0, 4).map((topic) => (
            <span key={topic} className="tag" style={{ fontSize: 11 }}>#{topic}</span>
          ))}
          {repo.topics.length > 4 && (
            <span style={{ fontSize: 11, color: "var(--text-muted)", alignSelf: "center" }}>
              +{repo.topics.length - 4}
            </span>
          )}
        </div>
      )}

      {/* Language and stats */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {repo.primaryLanguage && (
            <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "var(--text-secondary)" }}>
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: langColor || "#8b949e" }} />
              {repo.primaryLanguage}
            </span>
          )}
          <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--text-muted)" }}>
            <Star size={12} color="#f59e0b" />
            {repo.stargazerCount >= 1000 ? `${(repo.stargazerCount / 1000).toFixed(1)}k` : repo.stargazerCount}
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--text-muted)" }}>
            <GitFork size={12} />
            {repo.forkCount}
          </span>
          {repo.pushedAt && (
            <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "var(--text-muted)" }}>
              <Clock size={11} />
              {timeAgo(repo.pushedAt)}
            </span>
          )}
        </div>

        <button
          className="btn-secondary"
          onClick={() => onSummarize(repo)}
          style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, padding: "5px 12px" }}
        >
          <Zap size={12} color="#c084fc" /> AI Summary
        </button>
      </div>
    </div>
  );
}
