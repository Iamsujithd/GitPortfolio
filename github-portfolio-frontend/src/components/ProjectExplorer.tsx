"use client";

import { useState, useMemo } from "react";
import { Repository } from "@/lib/api";
import { RepoCard } from "./RepoCard";
import { Search, Star, Clock, Filter, X } from "lucide-react";

interface ProjectExplorerProps {
  repositories: Repository[];
  onSummarize: (repo: Repository) => void;
}

type SortOption = "stars" | "updated" | "name";

export function ProjectExplorer({ repositories, onSummarize }: ProjectExplorerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
  const [selectedLanguages, setSelectedLanguages] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState<SortOption>("stars");
  const [hideForks, setHideForks] = useState(false);

  // Compute all available tags and languages
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    repositories.forEach((r) => r.topics?.forEach((t) => tags.add(t)));
    return Array.from(tags).sort();
  }, [repositories]);

  const allLanguages = useMemo(() => {
    const langs = new Set<string>();
    repositories.forEach((r) => {
      if (r.primaryLanguage) langs.add(r.primaryLanguage);
      r.languages?.forEach((l) => langs.add(l.name));
    });
    return Array.from(langs).sort();
  }, [repositories]);

  // Filtered + sorted repos
  const filtered = useMemo(() => {
    let result = repositories;

    if (hideForks) result = result.filter((r) => !r.isFork);

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          (r.description || "").toLowerCase().includes(q) ||
          (r.topics || []).some((t) => t.toLowerCase().includes(q))
      );
    }

    if (selectedTags.size > 0) {
      result = result.filter((r) =>
        Array.from(selectedTags).every((tag) => r.topics?.includes(tag))
      );
    }

    if (selectedLanguages.size > 0) {
      result = result.filter(
        (r) =>
          (r.primaryLanguage && selectedLanguages.has(r.primaryLanguage)) ||
          r.languages?.some((l) => selectedLanguages.has(l.name))
      );
    }

    result = [...result].sort((a, b) => {
      if (sortBy === "stars") return b.stargazerCount - a.stargazerCount;
      if (sortBy === "updated") return new Date(b.pushedAt || 0).getTime() - new Date(a.pushedAt || 0).getTime();
      return a.name.localeCompare(b.name);
    });

    return result;
  }, [repositories, searchQuery, selectedTags, selectedLanguages, sortBy, hideForks]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  };

  const toggleLang = (lang: string) => {
    setSelectedLanguages((prev) => {
      const next = new Set(prev);
      if (next.has(lang)) next.delete(lang);
      else next.add(lang);
      return next;
    });
  };

  const clearFilters = () => {
    setSelectedTags(new Set());
    setSelectedLanguages(new Set());
    setSearchQuery("");
    setHideForks(false);
  };

  const hasActiveFilters =
    selectedTags.size > 0 || selectedLanguages.size > 0 || searchQuery || hideForks;

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>
            Project Explorer
          </h2>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}>
            {filtered.length} of {repositories.length} repositories
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {hasActiveFilters && (
            <button className="btn-secondary" onClick={clearFilters}
              style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, padding: "5px 12px", color: "#ef4444", borderColor: "rgba(239,68,68,0.3)" }}>
              <X size={12} /> Clear
            </button>
          )}
          {/* Sort */}
          <div style={{ display: "flex", gap: 4 }}>
            {(["stars", "updated", "name"] as SortOption[]).map((s) => (
              <button
                key={s}
                className="btn-secondary"
                onClick={() => setSortBy(s)}
                style={{
                  fontSize: 12, padding: "5px 12px",
                  background: sortBy === s ? "rgba(124,58,237,0.2)" : undefined,
                  borderColor: sortBy === s ? "rgba(124,58,237,0.5)" : undefined,
                  color: sortBy === s ? "#c084fc" : undefined,
                  display: "flex", alignItems: "center", gap: 4,
                }}
              >
                {s === "stars" && <Star size={11} />}
                {s === "updated" && <Clock size={11} />}
                {s === "name" && <Filter size={11} />}
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search + Filters */}
      <div className="glass-card" style={{ padding: "18px 20px", marginBottom: 20 }}>
        {/* Search */}
        <div style={{ position: "relative", marginBottom: 16 }}>
          <Search size={15} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }} />
          <input
            className="input-field"
            placeholder="Search repos, descriptions, topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: 40, borderRadius: 10 }}
          />
        </div>

        {/* Fork toggle */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <button
            className={`btn-secondary`}
            onClick={() => setHideForks(!hideForks)}
            style={{
              fontSize: 12, padding: "4px 12px",
              background: hideForks ? "rgba(124,58,237,0.2)" : undefined,
              borderColor: hideForks ? "rgba(124,58,237,0.5)" : undefined,
              color: hideForks ? "#c084fc" : undefined,
            }}
          >
            Hide forks
          </button>
        </div>

        {/* Language filter */}
        {allLanguages.length > 0 && (
          <div style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Languages
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {allLanguages.map((lang) => (
                <button
                  key={lang}
                  className={`tag lang${selectedLanguages.has(lang) ? " active" : ""}`}
                  onClick={() => toggleLang(lang)}
                >
                  #{lang}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Topic filter */}
        {allTags.length > 0 && (
          <div>
            <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Topics
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  className={`tag${selectedTags.has(tag) ? " active" : ""}`}
                  onClick={() => toggleTag(tag)}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Repo grid */}
      {filtered.length === 0 ? (
        <div style={{
          textAlign: "center", padding: "60px 20px",
          color: "var(--text-muted)", background: "rgba(255,255,255,0.02)",
          borderRadius: 16, border: "1px dashed rgba(255,255,255,0.08)",
        }}>
          <p style={{ fontSize: 16, marginBottom: 8 }}>No repositories match your filters</p>
          <button className="btn-secondary" onClick={clearFilters} style={{ marginTop: 12 }}>
            Clear filters
          </button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
          {filtered.map((repo) => (
            <RepoCard key={repo.id || repo.name} repo={repo} onSummarize={onSummarize} />
          ))}
        </div>
      )}
    </div>
  );
}
