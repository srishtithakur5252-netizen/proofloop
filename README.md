# ProofLoop — AI-Powered Technical Skill Evidence & Intelligence Platform

> **"Don't just claim your skills. Prove them."**

ProofLoop is a full-stack technical skill intelligence platform built for college students in project-based engineering programs. It analyzes actual student code submissions, maps verifiable line-level evidence to a structured engineering skill taxonomy, highlights gaps between claimed skills and demonstrated work, and generates targeted practical challenges that create new proof.

> **Educational Scope Disclaimer:** ProofLoop provides educational skill evidence insights, not official academic grading, certification, or employability scoring.

---

## Project Folder Structure

```text
PROOFLOOP/
├── .env.example
├── package.json
├── README.md
├── client/
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── src/
│       ├── components/       # Logo, StatusBadge, Tooltip, ConfirmDialog, ToastContext
│       ├── layouts/          # Responsive AppLayout with navigation & Demo Reset
│       ├── pages/            # Landing, Dashboard, Upload, Evidence, Analysis, SkillGraph, Gaps, Challenges, Profile
│       ├── services/         # Typed REST API client (/api/*)
│       ├── styles/           # Tailwind & dark-theme design tokens
│       ├── test/             # Vitest + React Testing Library setup
│       ├── types/            # Shared frontend TypeScript contracts
│       ├── App.tsx
│       ├── App.test.tsx
│       └── main.tsx
└── server/
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── ai/               # analyzeSubmission.ts (Google GenAI SDK) & deterministic demoAnalyzer.ts
        ├── database/         # SQLite schema (db.ts), extensible taxonomy.ts, fictional demo seed.ts
        ├── middleware/       # Multer upload validation, rate limiter, safe error handler
        ├── routes/           # Express routers (submissions, skills, gaps, challenges, dashboard, demo)
        ├── schemas/          # Zod schemas for submissions, AI outputs, challenges, declared skills
        ├── services/         # Domain logic & SQLite transactions
        ├── utils/            # Secret-safe logger
        ├── app.ts
        ├── config.ts
        ├── index.ts
        └── api.test.ts       # Backend API & end-to-end integration tests
```

---

## Environment Variables

Copy `.env.example` to `.env` (in the project root or `server/.env`):

```env
PORT=3001
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
DATABASE_PATH=./data/proofloop.db

# Optional: Google Gemini API key (server-side only; never exposed to client)
# Leave blank to run ProofLoop in deterministic offline Demo Analyzer Mode.
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash

MAX_UPLOAD_BYTES=102400
AI_RATE_LIMIT_MAX=30
AI_RATE_LIMIT_WINDOW_MS=60000
GRAFTCODE_PROJECT_KEY=
```

### Graftcode Gateway Integration (`gg`)

ProofLoop exposes a stateless Graftcode service facade (`ProofLoopService` in `server/src/graftService.ts`) linked to the Graftcode Gateway registry and consumed via `@graft/npm-proofloop-service` (`client/src/graft/config.ts`):

1. Add your `GRAFTCODE_PROJECT_KEY` to `.env`.
2. Start the Graftcode Gateway (`ws://localhost:8090/ws` + Graftcode Vision UI at `http://localhost:8090`):
   ```bash
   npm run dev:graft
   ```
3. Verify the live Hypertube stateless contract call:
   ```bash
   npm run smoke:graft
   ```

### Configuring the Gemini API (Live AI Mode)

1. Generate an API key from Google AI Studio.
2. Add `GEMINI_API_KEY=your_actual_key` to `.env` in the project root (or `server/.env`).
3. Restart the backend server. ProofLoop automatically switches from **Demo Analyzer** to **Live Gemini AI** (`@google/genai`) while validating every response with Zod.
4. If `GEMINI_API_KEY` is omitted, ProofLoop operates fully offline using its deterministic line-level `demoAnalyzer.ts` engine.

---

## Running the Application

Install dependencies (already installed if bootstrapped):

```bash
npm --prefix server install
npm --prefix client install
```

Start the backend API (`http://localhost:3001`):

```bash
npm run dev:server
```

Start the frontend Vite dev server (`http://localhost:5173`):

```bash
npm run dev:client
```

---

## Running Tests

Run backend API & integration tests:

```bash
npm --prefix server test
```

Run frontend component & workflow tests:

```bash
npm --prefix client test
```

Build both server and client for production:

```bash
npm run build
```

---

## Demo Walkthrough

1. **Landing Page (`/`):** Click **Explore Demo** to inspect the pre-seeded fictional student profile (**Alex Sharma**, B.Tech., PW IOI Noida).
2. **Student Dashboard (`/dashboard`):** Review summary metrics, the 8-skill overview, recent submissions (*Java Basics*, *Array Practice*, *Python Recursion*, *Portfolio Website*), and the AI Insight card.
3. **Evidence Upload (`/upload`):** Paste code or upload a `.java`, `.py`, `.js`, `.ts`, `.html`, or `.css` file (or click **Load Sample Code**) and watch real backend pipeline stages progress from *Submission received* to *Generating feedback*.
4. **AI Evidence Analysis (`/analysis/:id`):** Inspect extracted concepts, exact source filenames, line ranges, code excerpts, confidence labels, and limitations.
5. **Interactive Skill Graph (`/skill-graph`):** Click **Java**, **Python**, **Frontend**, **Data Structures**, **Problem Solving**, or **OOP** nodes to view supporting projects, excerpts, and missing skills.
6. **Evidence Gap Detector (`/gaps`):** Compare Alex's declared skills (such as *Inheritance* and *Polymorphism*) against verified submission evidence, add/remove declared skills, and click **Generate Proof Challenge**.
7. **Next Proof Challenges (`/challenges`):** Start a challenge, submit a solution (e.g., `Book` and `DigitalBook` using `extends` and `@Override`), pass all acceptance criteria, and see new verified evidence appear on the Skill Graph.
8. **Reset Demo Data:** Use the **Reset Demo** button in the header or Profile page at any time to restore the initial fictional dataset.
