"use client";

import { GitHubProfile } from "@/lib/api";
import {
  Star, GitFork, Users, BookOpen, MapPin, Building2, Link2, Twitter, Calendar
} from "lucide-react";

interface ProfileHeaderProps {
  profile: GitHubProfile;
}

function formatDate(iso: string) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short" });
}

export function ProfileHeader({ profile }: ProfileHeaderProps) {
  return (
    <div className="glass-card" style={{ padding: "32px 36px", marginBottom: 28 }}>
      <div style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "flex-start" }}>
        {/* Avatar */}
        <div style={{ position: "relative", flexShrink: 0 }}>
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            width={100}
            height={100}
            style={{ borderRadius: "50%", border: "3px solid rgba(124,58,237,0.4)" }}
          />
          {/* Online indicator */}
          <div style={{
            position: "absolute", bottom: 4, right: 4,
            width: 14, height: 14, borderRadius: "50%",
            background: "#10b981", border: "2px solid var(--bg-card)",
          }} />
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 240 }}>
          <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 2 }}>
            {profile.name || profile.username}
          </h1>
          <p className="mono" style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 8 }}>
            @{profile.username}
          </p>
          {profile.bio && (
            <p style={{ fontSize: 15, color: "var(--text-secondary)", marginBottom: 14, lineHeight: 1.6, maxWidth: 600 }}>
              {profile.bio}
            </p>
          )}

          {/* Meta info */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
            {profile.location && (
              <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: "var(--text-muted)" }}>
                <MapPin size={13} /> {profile.location}
              </span>
            )}
            {profile.company && (
              <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: "var(--text-muted)" }}>
                <Building2 size={13} /> {profile.company}
              </span>
            )}
            {profile.websiteUrl && (
              <a href={profile.websiteUrl} target="_blank" rel="noopener noreferrer"
                style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: "#7c3aed", textDecoration: "none" }}>
                <Link2 size={13} /> {profile.websiteUrl.replace(/https?:\/\//, "")}
              </a>
            )}
            {profile.twitterUsername && (
              <a href={`https://twitter.com/${profile.twitterUsername}`} target="_blank" rel="noopener noreferrer"
                style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: "#3b82f6", textDecoration: "none" }}>
                <Twitter size={13} /> @{profile.twitterUsername}
              </a>
            )}
            {profile.createdAt && (
              <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: "var(--text-muted)" }}>
                <Calendar size={13} /> Member since {formatDate(profile.createdAt)}
              </span>
            )}
          </div>

          {/* Top languages */}
          {profile.topLanguages && profile.topLanguages.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {profile.topLanguages.slice(0, 8).map((lang) => (
                <span key={lang} className="tag lang">{lang}</span>
              ))}
            </div>
          )}
        </div>

        {/* Stats */}
        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr",
          gap: 12, alignSelf: "center", flexShrink: 0,
        }}>
          {[
            { icon: <BookOpen size={15} />, value: profile.publicRepos, label: "Repos" },
            { icon: <Star size={15} color="#f59e0b" />, value: profile.totalStars, label: "Stars" },
            { icon: <Users size={15} />, value: profile.followers, label: "Followers" },
            { icon: <GitFork size={15} />, value: profile.following, label: "Following" },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                background: "rgba(255,255,255,0.04)", border: "1px solid var(--border)",
                borderRadius: 12, padding: "14px 18px", textAlign: "center", minWidth: 90,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5, marginBottom: 4, color: "var(--text-muted)" }}>
                {s.icon}
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "var(--text-primary)" }}>
                {s.value >= 1000 ? `${(s.value / 1000).toFixed(1)}k` : s.value}
              </div>
              <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
