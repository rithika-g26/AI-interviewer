# AI Interviewer — Your Intelligent Technical Interview Platform

A production-grade, multi-turn **AI Technical Interview Platform**. The system conducts realistic, adaptive technical interviews based on candidate skill profiles and enterprise AI curriculum topics.

---

## 🌟 Key Features

1. **RAG-Driven Context Retrieval**: Retrieves candidate profile metrics (completed missions, skipped topics, learning velocity, preferred stack) and curriculum objectives from `data/curriculum.json` and `data/candidates.json`.
2. **Multi-Turn Adaptive Questioning**: Generates non-scripted, scenario-based technical questions. Dynamically adapts difficulty (`Beginner` -> `Intermediate` -> `Advanced`) based on candidate answer quality.
3. **Mandatory Hackathon Guardrails**:
   - Enforces **Minimum 8 Questions** per complete session.
   - Enforces coverage of **At Least 4 Curriculum Days** across RAG, Vector DBs, Prompt Engineering, Agents, MCP, and Cloud Deployment.
4. **Real-Time Evaluation Engine**: Assigns scores (0–100), detects strengths, flags knowledge gaps, and provides difficulty adjustment signals.
5. **Structured Feedback Report**: Generates executive scorecards, 5 competency area scores, strengths, weaknesses paired with actionable recommendations, and a 7-day personalized revision roadmap.
6. **Interactive REST API Tester**: Embedded API testing suite for judges to execute REST calls live (`GET /api/candidates`, `GET /api/curriculum`, `POST /api/interview/start`, `POST /api/interview/answer`, `GET /api/interview/feedback/:sessionId`).

---

## 🛠 Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons.
- **Backend**: Express (Node.js/TypeScript), `tsx`, `esbuild`.
- **AI Model**: Google Gemini API (`gemini-3.6-flash`) via `@google/genai` SDK with server-side API key isolation.
- **Architecture**: Single-container full-stack Express app serving Vite SPA frontend on port `3000`.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Gemini API Key (`GEMINI_API_KEY`)

### Environment Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Configure your Gemini API key in `.env`:
   ```env
   GEMINI_API_KEY="your_actual_gemini_api_key"
   ```

### Running the Application

```bash
# Start development server on http://localhost:3000
npm run dev

# Build for production
npm run build

# Start production server
npm run start
```

---

## 📡 REST API Specification

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check endpoint returning service status |
| `GET` | `/api/candidates` | Returns list of candidate profiles & progress |
| `GET` | `/api/candidates/:id` | Returns single candidate profile and context |
| `GET` | `/api/curriculum` | Returns complete 31-day cohort curriculum |
| `GET` | `/api/curriculum/day/:day` | Returns specific curriculum day objectives |
| `POST` | `/api/interview/start` | Starts new session (`{ candidate_id, min_questions }`) |
| `POST` | `/api/interview/answer` | Submits answer & gets evaluation (`{ session_id, answer }`) |
| `POST` | `/api/interview/finalize` | Finalizes interview and generates report (`{ session_id }`) |
| `GET` | `/api/interview/session/:id` | Returns active session state and transcript |
| `GET` | `/api/interview/feedback/:id` | Returns final structured feedback report |

---

## 📁 Repository Structure

```
├── data/
│   ├── curriculum.json       # 31-Day AI Engineering Cohort curriculum
│   └── candidates.json       # Synthetic candidate profiles and learning signals
├── server/
│   ├── gemini.ts             # Gemini 3.6 Flash SDK integration
│   ├── rag.ts                # Curriculum and candidate context retriever
│   └── interviewEngine.ts    # State machine, adaptive questioning & evaluation
├── src/
│   ├── components/           # UI components (Navbar, Landing, Interview, Report, API Tester)
│   ├── services/             # REST API client
│   ├── types.ts              # Shared TypeScript interfaces
│   ├── App.tsx               # Main application view container
│   └── main.tsx              # React entry point
├── server.ts                 # Express entry point
├── PROMPTS.md                # System instructions & evaluation prompt templates
├── .env.example              # Environment variables template
├── package.json              # Dependencies and scripts
└── vite.config.ts            # Vite configuration
```
