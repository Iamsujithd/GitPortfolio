// API client for the Spring Boot backend

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || '/api';

export interface LanguageNode {
  name: string;
  color: string;
  size: number;
}

export interface Repository {
  id: string;
  name: string;
  fullName: string;
  description: string;
  url: string;
  homepageUrl: string;
  stargazerCount: number;
  forkCount: number;
  watchersCount: number;
  primaryLanguage: string | null;
  languages: LanguageNode[];
  topics: string[];
  pushedAt: string;
  createdAt: string;
  updatedAt: string;
  isFork: boolean;
  isArchived: boolean;
  openIssuesCount: number;
  defaultBranch: string;
}

export interface GitHubProfile {
  username: string;
  name: string;
  bio: string;
  avatarUrl: string;
  location: string;
  company: string;
  websiteUrl: string;
  twitterUsername: string;
  publicRepos: number;
  followers: number;
  following: number;
  totalStars: number;
  createdAt: string;
  repositories: Repository[];
  topLanguages: string[];
}

export interface SummarizeResponse {
  repoUrl: string;
  repoName: string;
  summary: string;
  keyTechnologies: string[];
  keyFeatures: string[];
  technicalOverview: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResponse {
  answer: string;
  profileUrl: string;
}

export async function fetchProfile(url: string): Promise<GitHubProfile> {
  const response = await fetch(`${API_BASE}/profile?url=${encodeURIComponent(url)}`);
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch profile');
  }
  return response.json();
}

export async function summarizeRepo(repoUrl: string): Promise<SummarizeResponse> {
  const response = await fetch(`${API_BASE}/repo/summarize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ repoUrl }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to summarize repository');
  }
  return response.json();
}

export async function chatWithProfile(
  profileUrl: string,
  message: string,
  history: ChatMessage[]
): Promise<ChatResponse> {
  const response = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profileUrl, message, history }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to process chat message');
  }
  return response.json();
}
