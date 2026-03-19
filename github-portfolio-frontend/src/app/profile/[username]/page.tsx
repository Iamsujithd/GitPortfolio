"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { fetchProfile, GitHubProfile, Repository } from "@/lib/api";
import { ProfileHeader } from "@/components/ProfileHeader";
import { ProjectExplorer } from "@/components/ProjectExplorer";
import { AiSummaryModal } from "@/components/AiSummaryModal";
import { ChatPanel } from "@/components/ChatPanel";
import { Github, ArrowLeft, AlertCircle } from "lucide-react";

function ProfileSkeleton() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div className="glass-card shimmer" style={{ height: 180, padding: 32 }} />
      <div className="glass-card shimmer" style={{ height: 120, padding: 24 }} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} className="glass-card shimmer" style={{ height: 160 }} />
        ))}
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const username = params.username as string;
  const profileUrl = searchParams.get("url") || `https://github.com/${username}`;

  const [profile, setProfile] = useState<GitHubProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRepo, setSelectedRepo] = useState<Repository | null>(null);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    if (!username) return;
    setLoading(true);
    setError("");
    fetchProfile(profileUrl)
      .then(setProfile)
      .catch((e) => setError(e.message || "Failed to load profile"))
      .finally(() => setLoading(false));
  }, [username, profileUrl]);

  return (
    <div style={{ minHeight: "100vh", position: "relative" }}>
      {/* Background */}
      <div className="hero-bg" style={{ opacity: 0.6 }}>
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
      </div>

      {/* Nav */}
      <nav style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "16px 32px", borderBottom: "1px solid rgba(255,255,255,0.06)",
        backdropFilter: "blur(16px)", background: "rgba(10,10,15,0.7)",
        position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button
            onClick={() => router.push("/")}
            className="btn-secondary"
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", fontSize: 13 }}
          >
            <ArrowLeft size={14} /> Home
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              width: 30, height: 30, borderRadius: 8,
              background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Github size={16} color="white" />
            </div>
            <span style={{ fontSize: 16, fontWeight: 700 }}>GitPortfolio</span>
          </div>
        </div>

        {profile && (
          <a
            href={`https://github.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <button className="btn-secondary" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
              <Github size={14} /> @{username}
            </button>
          </a>
        )}
      </nav>

      {/* Content */}
      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px 120px", position: "relative", zIndex: 1 }}>
        {loading && <ProfileSkeleton />}

        {error && !loading && (
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", minHeight: 400, textAlign: "center", gap: 20,
          }}>
            <div style={{
              width: 64, height: 64, borderRadius: 16,
              background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <AlertCircle size={28} color="#ef4444" />
            </div>
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Couldn&apos;t load profile</h2>
              <p style={{ fontSize: 15, color: "var(--text-secondary)", maxWidth: 400 }}>{error}</p>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn-primary" onClick={() => {
                setLoading(true);
                setError("");
                fetchProfile(profileUrl).then(setProfile).catch((e) => setError(e.message)).finally(() => setLoading(false));
              }}>
                Try Again
              </button>
              <button className="btn-secondary" onClick={() => router.push("/")}>Go Back</button>
            </div>
          </div>
        )}

        {profile && !loading && (
          <>
            <ProfileHeader profile={profile} />
            <ProjectExplorer
              repositories={profile.repositories}
              onSummarize={setSelectedRepo}
            />
          </>
        )}
      </main>

      {/* AI Summary Modal */}
      <AiSummaryModal
        repo={selectedRepo}
        onClose={() => setSelectedRepo(null)}
      />

      {/* Chat Panel */}
      {profile && (
        <ChatPanel
          profileUrl={profileUrl}
          username={username}
          isOpen={chatOpen}
          onToggle={() => setChatOpen((prev) => !prev)}
        />
      )}
    </div>
  );
}
