# GitPortfolio 🚀
URL: http://githubportfolio.duckdns.org
> **Explore any GitHub profile with AI intelligence** — live stats, tech-tag filtering, AI repo summaries, and conversational chat.

[![Java](https://img.shields.io/badge/Java-17-orange)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2-brightgreen)](https://spring.io/projects/spring-boot)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)

---

## Features

- 🔍 **Any GitHub Profile** — paste any `github.com/username` URL
- 📊 **Live Stats** — stars, forks, languages, last commit via GitHub GraphQL API
- 🏷️ **Tech Tag Filtering** — filter repos by `#React`, `#Java`, `#Python`, `#Docker`, etc.
- 🤖 **AI Repo Summaries** — Gemini AI reads README + metadata to extract key technologies, features, and architecture
- 💬 **Profile Chat** — conversational AI chat (like GitMCP.io) — ask anything about a developer's profile
- 🌙 **Premium Dark UI** — glassmorphism, animated gradient orbs, micro-animations

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Java 17, Spring Boot 3, WebClient (reactive) |
| Frontend | Next.js 14 (App Router), TypeScript, React |
| APIs | GitHub GraphQL API, GitHub REST API (fallback) |
| AI | Google Gemini 1.5 Flash (or OpenAI GPT-4o) |
| Styling | Vanilla CSS, custom design system |
| Infrastructure | Docker, Docker Compose, Nginx, AWS EC2 |

---

## Quick Start (Local)

### 1. Prerequisites

- Java 17+, Maven 3.8+
- Node.js 20+, npm
- (Optional) Docker & Docker Compose

### 2. Set up environment variables

```bash
cp .env.example .env
# Edit .env with your keys:
# GITHUB_TOKEN=ghp_...
# AI_API_KEY=...
# AI_PROVIDER=gemini
```

**Get a GitHub Token:**
1. Go to https://github.com/settings/tokens → Generate new token (classic)
2. Select scopes: `public_repo`, `read:user`
3. Copy token into `.env`

**Get a Gemini API Key (free):**
1. Go to https://aistudio.google.com/
2. Click "Get API Key" → Create API Key
3. Copy key into `.env`

### 3. Run with Docker Compose (recommended)

```bash
docker compose up --build
```

App will be available at **http://localhost**

### 4. Run manually (development)

**Backend:**
```bash
cd github-portfolio-backend
export GITHUB_TOKEN=your_token
export AI_API_KEY=your_key
export AI_PROVIDER=gemini
mvn spring-boot:run
```

**Frontend:**
```bash
cd github-portfolio-frontend
# The Next.js dev server proxies /api/* to localhost:8080
npm run dev
```

Open **http://localhost:3000**

---

## API Endpoints (Spring Boot)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/profile?url={githubUrl}` | Fetch full profile + repos |
| POST | `/api/repo/summarize` | AI summary of a repo |
| POST | `/api/chat` | Conversational chat about a profile |

### Example Requests

```bash
# Health check
curl http://localhost:8080/api/health

# Fetch profile
curl "http://localhost:8080/api/profile?url=https://github.com/torvalds"

# Summarize a repo
curl -X POST http://localhost:8080/api/repo/summarize \
  -H "Content-Type: application/json" \
  -d '{"repoUrl":"https://github.com/torvalds/linux"}'

# Chat
curl -X POST http://localhost:8080/api/chat \
  -H "Content-Type: application/json" \
  -d '{"profileUrl":"https://github.com/gaearon","message":"What are their strongest skills?","history":[]}'
```

---

## AWS EC2 Deployment

```bash
# 1. Launch an EC2 instance (t3.small+ recommended)
#    AMI: Amazon Linux 2023 or Ubuntu 22.04 LTS
#    Security Group: Allow port 80 (HTTP) and 22 (SSH)

# 2. SSH into the instance
ssh -i your-key.pem ec2-user@YOUR_EC2_IP

# 3. Download and run the setup script
curl -O https://raw.githubusercontent.com/YOUR_USERNAME/gitportfolio/main/aws-setup.sh
chmod +x aws-setup.sh
REPO_URL=https://github.com/YOUR_USERNAME/gitportfolio ./aws-setup.sh
```

The script automatically:
- Installs Docker and Docker Compose
- Clones the repository
- Prompts for `.env` configuration
- Builds and starts all containers

---

## Project Structure

```
├── github-portfolio-backend/       # Spring Boot API
│   ├── src/main/java/com/gitportfolio/
│   │   ├── config/AppConfig.java        # CORS, WebClient
│   │   ├── controller/PortfolioController.java
│   │   ├── service/
│   │   │   ├── GitHubService.java       # GraphQL + REST API
│   │   │   ├── AiService.java           # Gemini/OpenAI
│   │   │   └── ChatService.java         # Profile chat
│   │   ├── model/                       # GitHubProfile, Repository
│   │   └── dto/                         # Request/Response DTOs
│   └── Dockerfile
│
├── github-portfolio-frontend/      # Next.js App
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx                 # Landing page
│   │   │   └── profile/[username]/page.tsx
│   │   ├── components/
│   │   │   ├── ProfileHeader.tsx        # Avatar, stats
│   │   │   ├── ProjectExplorer.tsx      # Filtering + grid
│   │   │   ├── RepoCard.tsx             # Individual repo card
│   │   │   ├── AiSummaryModal.tsx       # AI analysis popup
│   │   │   └── ChatPanel.tsx            # Floating chat UI
│   │   └── lib/api.ts                   # API client
│   └── Dockerfile
│
├── nginx/nginx.conf                # Reverse proxy
├── docker-compose.yml
├── aws-setup.sh
└── .env.example
```

---

## License

MIT
