# ScFyn — Automated Resume Shortlisting System

An enterprise AI-powered resume shortlisting and talent ranking platform with explainable match scoring, skill-gap analysis, bulk resume ingestion, and multi-tenant recruiter dashboards.

## Key Features

- **AI Resume Evaluation & Scoring** — Uses Google Gemini (`@google/genai`) with a deterministic heuristic fallback so resume parsing and scoring work with or without an API key configured.
- **Explainable Match Breakdown** — Scores candidates across skills, experience, education, and overall fit, highlighting matched skills, missing skills, and actionable recruiter summaries.
- **Multi-Format & Bulk Upload** — Ingests `.pdf`, `.docx`, `.txt`, and `.zip` archives (up to 20 files / 25 MB per file per batch) via Multer, `pdf-parse`, `mammoth`, and `jszip`.
- **Multi-Company Recruiter Workspaces** — Isolated tenant views for multiple organizations (e.g., Deloitte, JPMorgan Chase, Virtusa, TCS, Infosys, Accenture, Microsoft, Google) plus a System Administrator view to switch between organizations.
- **Job Profile Management** — Create, edit, and manage open roles with custom skill requirements, experience thresholds, and descriptions.
- **Candidate Pipeline & Analytics** — Filter, sort, inspect, and update candidate statuses (`shortlisted`, `under_review`, `rejected`), with score distribution charts and skill-gap analytics.
- **Light & Dark Themes** — Responsive UI built with React 19, Tailwind CSS v4, and Lucide icons.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React, Motion |
| Backend | Node.js, Express 4, Multer |
| AI & Parsing | `@google/genai`, `pdf-parse`, `mammoth`, `jszip` |
| Runtime & Tooling | `tsx`, `tsc`, `dotenv` |

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended; tested on v26)
- **npm** (or `bun`)
- Optional: A **Google Gemini API key** for LLM-powered evaluation (falls back to built-in heuristic scoring if omitted)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/ReiVyze/ScFyn.git
   cd ScFyn
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set your keys as needed:

   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   APP_URL="http://localhost:3000"
   ```

4. **Run the development server**

   ```bash
   npm run dev
   ```

   The app (Express API + Vite dev middleware) will be available at `http://localhost:3000`.

### Production Build

```bash
npm run build
NODE_ENV=production npm start
```

### Type Checking

```bash
npm run lint
```

## Available Scripts

| Script | Command | Description |
| --- | --- | --- |
| `npm run dev` | `tsx server.ts` | Start full-stack dev server with Vite HMR |
| `npm run build` | `vite build` | Build production frontend bundle to `dist/` |
| `npm start` | `tsx server.ts` | Run server (serves `dist/` when `NODE_ENV=production`) |
| `npm run lint` | `tsc --noEmit` | Run TypeScript type checks |
| `npm run clean` | `rm -rf dist server.js` | Remove build artifacts |

## Recruiter Workflow

1. **Manage Companies**: Add or switch between companies from the top bar or **Settings**.
2. **Configure Department Roles**: In **Jobs**, pick a department preset (Software Engineering, Human Resources, Data & Analytics, Finance & Accounting, Marketing & Growth, Product & Operations) or create a custom department with required and preferred skills.
3. **Upload Resumes**: In **Upload Resumes**, drop `.pdf`, `.docx`, `.txt`, or `.zip` resume files for a target company and department role. ScFyn automatically detects domain mismatches (e.g., an HR resume evaluated against a Software Developer role) and ranks candidates with explainable score breakdowns.

## Project Structure

```text
├── server.ts                # Express server, auth, API routes & Vite middleware
├── server/
│   ├── db.ts                # In-memory store & persistence helpers
│   ├── initialData.ts       # Seed companies, job profiles, and candidates
│   ├── resumeEngine.ts      # File text extraction & Gemini/heuristic scoring
│   └── sampleResumes.ts     # Built-in sample resumes for testing
├── src/
│   ├── App.tsx              # Main application shell & routing
│   ├── components/          # Dashboard, Jobs, Upload, Candidates, Analytics, Settings
│   ├── context/             # AuthContext & ThemeContext
│   ├── services/api.ts      # Frontend API client
│   └── types/index.ts       # Shared TypeScript interfaces
├── .env.example             # Environment variable template
├── index.html               # HTML entry point
├── package.json             # Dependencies & npm scripts
├── tsconfig.json            # TypeScript configuration
└── vite.config.ts           # Vite & Tailwind CSS configuration
```
