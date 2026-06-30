/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BlueprintDeliverable {
  id: string;
  title: string;
  category: string;
  description: string;
  markdown: string;
}

export const BLUEPRINT_DELIVERABLES: BlueprintDeliverable[] = [
  {
    id: "system-architecture",
    title: "1. End-to-End System Architecture",
    category: "Architecture",
    description: "Multi-layered full-stack system architecture integrating OAuth flows, Google APIs, a Multi-Agent Orchestrator, and an Operations Research solver.",
    markdown: `### End-to-End System Architecture

\`\`\`
   +-----------------------------------------------------------------+
   |                      CLIENT-SIDE (WEB APP)                      |
   |                                                                 |
   |  +-------------------+  +-------------------+  +-------------+  |
   |  |   React Frontend  |  | Optimization Vis  |  | Coach Chat  |  |
   |  +---------+---------+  +---------+---------+  +------+------+  |
   +------------|----------------------|-------------------|---------+
                |                      |                   |
                | JSON / HTTPS (Port 3000)                 |
                v                      v                   v
   +-----------------------------------------------------------------+
   |                   BACKEND SERVICES (EXPRESS APP)                |
   |                                                                 |
   |  +-------------------+  +-------------------+  +-------------+  |
   |  |  Vite Middleware  |  |   API Controllers |  |  Workspace  |  |
   |  |   (Dev Server)    |  | (Analyze, Solver) |  | Sync Manager|  |
   |  +-------------------+  +---------+---------+  +------+------+  |
   +-----------------------------------|-------------------|---------+
                                       |                   |
                     +-----------------+                   | OAuth Callbacks
                     |                                     v
   +-----------------|-----------------------------------------------+
   |        INTELLIGENT REASONING ENGINE (MULTI-AGENT CORE)          |
   |                                                                 |
   |  +---------------------------+     +-------------------------+  |
   |  |  Multi-Agent Orchestrator  | <-> |  Gemini Server-Side SDK |  |
   |  |    (Gemini-3.5-Flash Core) |     |  (@google/genai)        |  |
   |  +-------------+-------------+     +-------------------------+  |
   |                |                                                |
   |                v                                                |
   |  +---------------------------+                                  |
   |  | Operations Research Solver|                                  |
   |  | (Deterministic/CP-SAT)    |                                  |
   |  +---------------------------+                                  |
   +-----------------------------------------------------------------+
                                       |
                     +-----------------+-----------------+
                     |                                   |
                     v                                   v
   +-----------------------------------+   +-----------------------------------+
   |         PERSISTENT LAYER          |   |       EXTERNAL INTEGRATIONS       |
   |                                   |   |                                   |
   |  +-------------+  +------------+  |   |  +------------+   +------------+  |
   |  |  Firebase   |  | Cloud SQL  |  |   |  | Google Workspace APIs      |  |
   |  |  Firestore  |  | Postgres   |  |   |  | (Gmail, Calendar, Docs)    |  |
   |  +-------------+  +------------+  |   |  +------------+   +------------+  |
   +-----------------------------------+   +-----------------------------------+
\`\`\`

#### Architectural Blueprint Breakdown
1. **Presentation Layer**: Built with React 19, Vite, and Tailwind CSS. Renders stateful calendar layouts, interactive bento gauges, and contextual execution nudge streams.
2. **Ingress & Routing Layer**: Express serves as the primary routing engine. Operates behind an Nginx reverse-proxy which exclusively routes external traffic on port 3000.
3. **Service Layer**: Handles data flow, runs the local deterministic scheduling heuristic, and coordinates background cron routines for Gmail/Calendar polling.
4. **Intelligence Layer (Multi-Agent Core)**: Interacts with Google Gen AI via the \`@google/genai\` TypeScript SDK. Hosts multiple specialized prompts (agents) operating in cooperative pipeline sequences.
5. **Storage & Integration Layer**: Merges Firebase Firestore for real-time state, Google OAuth 2.0 for single-sign-on credentials, and Gmail/Calendar/Drive APIs for autonomous data mining.`
  },
  {
    id: "agent-architecture",
    title: "2. Agent Architecture",
    category: "Agents",
    description: "Detailed breakdown of the cooperative multi-agent team with individual responsibilities, prompt rules, and feedback loops.",
    markdown: `### Cooperative Multi-Agent Team

Our system moves away from a single monolothic LLM prompt. Instead, we implement a **Cooperative Multi-Agent System (CMAS)** where specialized agents collaborate to analyze, plan, and guide execution.

\`\`\`
       [ Workspace / Manual Inputs ]
                    |
                    v
       +--------------------------+
       |   Task Extraction Agent  | <--- (Extracts structured fields, resolves files/OCR)
       +------------+-------------+
                    |
                    v
       +--------------------------+
       |      Priority Agent      | <--- (Computes multi-criteria hybrid scores)
       +------------+-------------+
                    |
                    v
       +--------------------------+
       |   Risk Prediction Agent  | <--- (Assesses calendar density, generates reasons)
       +------------+-------------+
                    |
                    v
       +--------------------------+
       |     Planning Agent       | <--- (Handles task-splitting, dependency ordering)
       +------------+-------------+
                    |
                    v
       +--------------------------+
       |     Scheduling Agent     | <--- (Feeds data into mathematical solver / OR-Tools)
       +------------+-------------+
                    |
                    v
       +--------------------------+
       |   Execution Coach Agent  | <--- (Generates contextual nudges based on psychology)
       +--------------------------+
                    |
        +-----------v-----------+
        |  Dynamic Replanner    | <--- (Triggers instant regeneration on disruptions)
        +-----------------------+
\`\`\`

#### Detailed Agent Specifications

1. **Task Extraction Agent (TEA)**:
   - **Role**: Natural Language Parsing & Information Extraction (NER/OCR).
   - **Input**: Raw text, PDFs, manual notes, images, or incoming Gmail payloads.
   - **Output**: JSON payload with attributes: Task Name, Estimated Duration, Deadline, Priority Hint, Dependencies.

2. **Priority Agent (PA)**:
   - **Role**: Intelligent Weighted Priority Scoring.
   - **Method**: Evaluates importance, urgency, dependencies, and calendar constraints.
   - **Integration**: Computes a continuous value $[0, 100]$ using a hybrid score formula, utilizing Gemini's reasoning to adjust scores when critical contextual risks (e.g. "electricity bill disconnect date") are detected.

3. **Risk Prediction Agent (RPA)**:
   - **Role**: Explainable Deadline Risk Assessment.
   - **Method**: Calculates risk based on: $Risk = f(\text{Remaining Hours}, \text{Task Duration}, \text{Calendar Density})$.
   - **Output**: Generates readable risk levels (\`Low\`, \`Medium\`, \`High\`) accompanied by direct, natural-language behavioral warnings.

4. **Planning & Scheduling Agent (PSA)**:
   - **Role**: Mathematical Solver Bridge.
   - **Method**: Reformulates tasks into continuous-time variables, ensures no-overlap constraints, automatically splits tasks $> 2$ hours, and places rest breaks following intensive focus blocks.

5. **Execution Coach Agent (ECA)**:
   - **Role**: Behavioral Science Compliance Engine.
   - **Scientific Principles**: Implements *Implementation Intentions*, *Hyperbolic Discounting Counters*, and *Loss Aversion* nudges.
   - **Communication**: Sends non-passive, actionable contextual nudges instead of generic alarm notifications.`
  },
  {
    id: "database-schema",
    title: "3. Database Schema",
    category: "Data",
    description: "Production-ready relational Drizzle ORM schema for Cloud SQL (PostgreSQL) alongside Firestore blueprints for offline syncing.",
    markdown: `### Database Schema Specification

The application leverages a hybrid data model: **Cloud SQL (PostgreSQL)** for transactional consistency and complex scheduling queries, and **Firebase Firestore** for rapid mobile/web real-time updates and offline synchronization.

#### 1. Relational Database Schema (Drizzle ORM / PostgreSQL)

\`\`\`typescript
import { pgTable, text, timestamp, integer, boolean, doublePrecision } from "drizzle-orm/pg-core";

// Users Table
export const users = pgTable("users", {
  id: text("id").primaryKey(), // Firebase Auth UID
  email: text("email").notNull().unique(),
  displayName: text("display_name"),
  oauthAccessToken: text("oauth_access_token"),
  oauthRefreshToken: text("oauth_refresh_token"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Tasks Repository Table
export const tasks = pgTable("tasks", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  name: text("name").notNull(),
  category: text("category").notNull(), // Work, Academic, Bill, Interview, etc.
  deadline: timestamp("deadline").notNull(),
  estimatedDuration: doublePrecision("estimated_duration").notNull(), // in hours
  priorityScore: integer("priority_score").notNull(), // 0 to 100
  complexity: text("complexity").notNull(), // Simple, Moderate, Complex
  dependencies: text("dependencies").array(), // Array of task IDs
  urgency: integer("urgency").notNull(), // 1 to 10
  importance: integer("importance").notNull(), // 1 to 10
  source: text("source").notNull(), // Gmail, Calendar, Drive, Manual
  sourceId: text("source_id"),
  riskScore: integer("risk_score").notNull(),
  riskLevel: text("risk_level").notNull(), // Low, Medium, High
  riskReasoning: text("risk_reasoning"),
  status: text("status").notNull().default("pending"), // pending, completed, in_progress, delayed
  owner: text("owner").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Optimized Calendar Schedule Slots
export const scheduleSlots = pgTable("schedule_slots", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  taskId: text("task_id").references(() => tasks.id), // Nullable for breaks
  taskName: text("task_name").notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  type: text("type").notNull(), // task, break, meeting
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
\`\`\`

#### 2. Firestore Document Blueprint (NoSQL JSON Layout)

For real-time visual client state and instant web syncing:

\`\`\`json
{
  "users/{userId}": {
    "email": "user@example.com",
    "preferences": {
      "workingHoursStart": 9,
      "workingHoursEnd": 18
    }
  },
  "users/{userId}/tasks/{taskId}": {
    "name": "Interview Prep - Google AI",
    "category": "Interview",
    "deadline": "2026-06-30T15:00:00Z",
    "estimatedDuration": 3.0,
    "priorityScore": 92,
    "complexity": "Complex",
    "dependencies": [],
    "riskScore": 85,
    "riskLevel": "High",
    "riskReasoning": "Requires 3 hours with a tight deadline and packed calendar.",
    "status": "pending",
    "source": "Gmail"
  },
  "users/{userId}/coaching_nudges/{nudgeId}": {
    "message": "You have only 3 hours before your interview prep deadline...",
    "scientificPrinciple": "Hyperbolic Discounting Countermeasure",
    "urgency": "high",
    "createdAt": "2026-06-29T22:00:00Z"
  }
}
\`\`\``
  },
  {
    id: "optimization-formulation",
    title: "4. Optimization Formulation",
    category: "Math",
    description: "Rigorous Industrial Engineering & Operations Research mathematical formulation of the task scheduling problem.",
    markdown: `### Mathematical Optimization Formulation

To establish an absolute tier-1 scheduling engine, we formulate the user's schedule as a **Mixed-Integer Linear Programming (MILP)** or **Constraint Programming (CP-SAT)** model.

#### 1. Indices and Sets
* $i \in I$: Set of all tasks.
* $t \in T$: Discretized timeslots of the scheduling horizon (e.g., 30-minute intervals over 3 days).
* $M \subset I$: Set of fixed commitments (meetings/appointments) fetched from Google Calendar.
* $D \subset I \times I$: Set of task dependencies, where $(i, j) \in D$ implies Task $i$ must complete before Task $j$ starts.

#### 2. Parameters
* $d_i$: Deadline of task $i \in I$ (expressed as a timeslot index).
* $p_i$: Processing time (estimated duration) of task $i \in I$ (number of timeslots required).
* $w_i$: Priority weight of task $i \in I$ (derived from importance, urgency, and Gemini reasoning).
* $S_t$: User availability coefficient ($S_t = 1$ if slot $t$ is within working hours and has no fixed calendar meetings, else $0$).

#### 3. Decision Variables
* $x_{i,t} \in \{0, 1\}$: Binary variable, equals $1$ if task $i$ is actively scheduled to run during timeslot $t$, else $0$.
* $c_i \ge 0$: Continuous variable representing the completion timeslot of task $i$.
* $T_i \ge 0$: Tardiness of task $i$ ($T_i = \max(0, c_i - d_i)$).

#### 4. Objective Function
We formulate a multi-objective goal: **Minimize Weighted Tardiness** while **Maximizing High-Priority Completion**:

$$\min \quad Z = \sum_{i \in I} w_i \cdot T_i - \sum_{i \in I} \sum_{t \in T} w_i \cdot x_{i,t}$$

*The first term minimizes tardiness (especially on high-weight tasks). The second term encourages as many tasks to be completed as early as possible.*

#### 5. Constraints

1. **Single-Task Limit (No Overlaps)**:
   At most one task can be scheduled in any single timeslot:
   
   $$\sum_{i \in I} x_{i,t} \le 1 \quad \forall t \in T$$

2. **Calendar Reservations**:
   No tasks can be scheduled during times slots where user is unavailable (non-working hours or ongoing meetings):
   
   $$x_{i,t} \le S_t \quad \forall i \in I, \forall t \in T$$

3. **Duration Integrity**:
   Each task must be fully processed across its duration:
   
   $$\sum_{t \in T} x_{i,t} = p_i \quad \forall i \in I$$

4. **Completion Logic**:
   The completion time $c_i$ of a task must be greater than or equal to any timeslot in which it is scheduled:
   
   $$c_i \ge t \cdot x_{i,t} \quad \forall i \in I, \forall t \in T$$

5. **Precedence (Task Dependencies)**:
   If Task $j$ depends on Task $i$, then Task $j$ cannot start until Task $i$ has finished:
   
   $$c_i \le c_j - p_j \quad \forall (i,j) \in D$$

---

#### solver-selection Solver Technology: OR-Tools CP-SAT

**Recommendation**: Google OR-Tools CP-SAT (Constraint Programming - Satisfiability) Solver.

**Why over Simple Heuristics or MIP solvers?**
1. **Unbeatable Performance on Scheduling**: CP-SAT is specifically optimized for scheduling problems. It can resolve thousands of variables and constraint relations in milliseconds.
2. **Boolean Constraints**: Easily supports conditional rules (e.g. "If Task A is scheduled in the afternoon, add a 15-minute gap").
3. **Task Splitting & Preemption**: Easily handles dividing a 6-hour task into three 2-hour segments separated by mandatory rest breaks.
4. **Explainable Failures**: If no valid schedule exists (Infeasible), CP-SAT identifies the **Conflict Set** (IIS), allowing the AI Agent to explain to the user exactly which overlapping meetings or tight deadlines caused the constraint violation.`
  },
  {
    id: "ai-workflow",
    title: "5. AI Workflow",
    category: "AI",
    description: "The sequence of operations running from raw data ingestion to dynamic re-planning on user interruptions.",
    markdown: `### Agentic Processing Pipeline

Below is the step-by-step sequence of events executed by the multi-agent cooperative loop:

\`\`\`
[ Gmail Event / Document Upload ]
               |
               v
  1. Extraction Agent (TEA) ---------> Run Gemini-3.5-Flash with JSON responseSchema
               |                       Parses entity relations, OCRs attachments
               v
  2. Priority Agent (PA) ------------> Computes dynamic [0-100] weight using 
               |                       multi-criteria multi-agent parameters
               v
  3. Risk Predictor (RPA) -----------> Inspects existing calendar, estimates 
               |                       completion margins, writes explanation
               v
  4. Optimization Solver (OR-Tools) -> Schedules task chunks inside working hours, 
               |                       preserving meeting slots & adding breaks
               v
  5. Execution Coach (ECA) ----------> Computes optimal contextual nudges
               |                       (Actionable psychological prompts)
               v
  6. Disruption Detector ------------> Polling webhook checks for user deviations.
                                       Triggers Dynamic Re-planner on delay.
\`\`\`

#### Interactive Execution Details
* **Ingestion Phase**: An Express middleware intercepts incoming webhooks. PDFs/images are processed by sending standard base64 strings to \`gemini-3.5-flash\` using \`{ parts: [imagePart, textPart] }\` for high-speed OCR.
* **Analysis Phase**: The multi-agent pipeline runs sequentially, passing structured JSON payloads.
* **Optimization Phase**: The scheduled timeline is sent directly to the client's interface.
* **Monitoring Phase**: If a task's progress state shifts to "delayed", or a new email contains a higher priority deadline, the *Dynamic Re-planner* automatically recalculates and outputs a revised schedule timeline.`
  },
  {
    id: "api-workflow",
    title: "6. API Workflow",
    category: "APIs",
    description: "Detailed description of Google API endpoints, requested OAuth scopes, webhook payloads, and calendar integrations.",
    markdown: `### Google API Integration & Webhook Blueprints

The application integrates with the Google ecosystem to pull context and push calendar updates autonomously.

#### 1. OAuth Scopes Requested
To respect Google security policies while enabling autonomous execution:
* \`https://www.googleapis.com/auth/gmail.readonly\`: Read emails for deadline-related content (bills, assignments).
* \`https://www.googleapis.com/auth/calendar\`: Read user meetings and write/update optimized schedule slots.
* \`https://www.googleapis.com/auth/drive.readonly\`: Scan PDF attachments and shared spreadsheets.
* \`https://www.googleapis.com/auth/documents.readonly\`: Extract content from meeting transcripts or project sheets.

#### 2. Workspace Ingestion Payloads

##### Gmail Webhook Push Notification Payload
When a new email is received, Google Cloud Pub/Sub pushes a notification:

\`\`\`json
{
  "message": {
    "data": "eyJlbWFpbElkIjogIjE4YTIzOGE5YjFjM2Y0ZTEiLCAidXNlckVtYWlsIjogInNhbmRpcGFuQGdtYWlsLmNvbSJ9",
    "messageId": "91238491283",
    "publishTime": "2026-06-28T22:50:00Z"
  }
}
\`\`\`

##### Calendar Event Creation (Push Slot Back to Google Calendar)
Once the Operations Research solver computes an optimal slot, the server pushes the task directly to the user's primary calendar:

\`\`\`http
POST /calendar/v3/calendars/primary/events HTTP/1.1
Host: www.googleapis.com
Authorization: Bearer MY_OAUTH_TOKEN
Content-Type: application/json

{
  "summary": "🎯 [AI Slot] Interview Prep: Google AI",
  "description": "Scheduled by AI Chief Productivity Officer. Risk Score: High. Estimated completion time margin: 15%. Keep this focus block!",
  "start": {
    "dateTime": "2026-06-29T10:00:00-07:00",
    "timeZone": "America/Los_Angeles"
  },
  "end": {
    "dateTime": "2026-06-29T12:00:00-07:00",
    "timeZone": "America/Los_Angeles"
  },
  "reminders": {
    "useDefault": false,
    "overrides": [
      { "method": "popup", "minutes": 10 }
    ]
  },
  "colorId": "5" 
}
\`\`\``
  },
  {
    id: "ui-suggestions",
    title: "7. UI Wireframe Suggestions",
    category: "Design",
    description: "UX wireframe specifications advocating a Bento-grid dashboard, persistent risk meters, and unified calendar components.",
    markdown: `### UI Wireframe Specifications

Our design avoids scattered standard list pages. Instead, we propose a **High-Density Bento Grid Dashboard** styled with clean typography and generous negative space:

\`\`\`
+-----------------------------------------------------------------------------------------+
|  [Logo] The Last-Minute Life Saver                          [OAuth Status: CONNECTED]    |
+-----------------------------------------------------------------------------------------+
|  +-------------------------------------+  +------------------------------------------+  |
|  |             1. WORKSPACE            |  |             2. DYNAMIC CALENDAR          |  |
|  |           [ Gmail / Calendar Scan ] |  |                                          |  |
|  |                                     |  |  [09:00 - 10:00] Fixed Calendar Meeting  |  |
|  |  ( ) Bill Invoice Extracted         |  |  [10:15 - 12:15] 🎯 AI Task Focus Block  |  |
|  |  ( ) Exam Syllabus Read             |  |  [12:15 - 12:30] ☕ Rest Break           |  |
|  |                                     |  |  [13:00 - 15:00] 🎯 AI Bill Payment Task  |  |
|  +-------------------------------------+  +------------------------------------------+  |
|  +---------------------+  +------------+  +------------------------------------------+  |
|  |    3. RISK METRIC   |  | 4. COACH   |  |          5. TASK REPOSITORY              |  |
|  |                     |  |   NUDGES   |  |                                          |  |
|  |      [  85%  ]      |  | "Your Prep |  |  - Job Prep   (High, Due in 2d)          |  |
|  |    CRITICAL RISK    |  | needs 2h!" |  |  - Power Bill (High, Due in 1d)          |  |
|  +---------------------+  +------------+  +------------------------------------------+  |
+-----------------------------------------------------------------------------------------+
\`\`\`

#### Grid Panels Specification
1. **Interactive Workspace (Grid top-left)**: Real-time logs showing files, emails, or notes feeding into the system. Includes drag-and-drop file ingestion or manual text submission.
2. **Dynamic Calendar (Grid top-right)**: Rendered hourly view plotting fixed meetings alongside dynamically computed AI focus slots and restorative breaks.
3. **Risk Meter (Grid bottom-left)**: A visual gauge displaying calculated system load and risk level.
4. **Execution Coach Nudges (Grid bottom-middle)**: Animated contextual alert stream that updates immediately as work progress shifts.
5. **Unified Task Repository (Grid bottom-right)**: List of active tasks displaying computed weights, dependencies, and explainable AI risk assessments.`
  },
  {
    id: "user-journey",
    title: "8. User Journey Map",
    category: "UX",
    description: "Step-by-step user journey mapping cognitive loads, actions, and agent responses.",
    markdown: `### User Journey Mapping

An award-winning system must resolve the psychological anxiety users experience during deadlines.

| Step | Stage | User Actions / Cognitive State | AI Agent Response |
| :--- | :--- | :--- | :--- |
| **1** | **Onboarding** | *Anxious*: Has 5 looming deadlines, overwhelmed, doesn't know where to start. Connects Google Account. | **Multi-Agent Orchestrator**: Synchronizes auth tokens. Instantly scans and processes historical mailbox, extracting relevant deadlines. |
| **2** | **Extraction** | *Relieved*: Sees all deadlines compiled into a clean repository with no manual typing. | **Task Extraction Agent**: Groups notes, emails, and bills. Resolves priority hints and dates. |
| **3** | **Prioritization** | *Clear*: Sees task ordering sorted logically (not just chronological, but weighted by risk). | **Priority & Risk Agents**: Assigns [0-100] scores. Explains risk clearly (e.g. "Electricity disconnect threat has higher loss risk than draft reviews"). |
| **4** | **Scheduling** | *Confident*: Avoids calendar paralysis because the system provides a specific focus roadmap. | **Scheduling Agent**: Generates optimized day-slots, avoids meeting overlaps, reserves Pomodoro recovery breaks. |
| **5** | **Execution** | *Focused*: Follows active schedule blocks. | **Execution Coach**: Sends psychological nudges (e.g. "Implementation intentions: If you start preparation now, you'll protect your evening"). |
| **6** | **Disruption** | *Anxious (Again)*: A critical client meeting is extended by 2 hours, breaking the afternoon plan. | **Dynamic Re-planner**: Intercepts schedule slip, recalculates dependencies, shifts tasks, and re-presents a fully balanced plan. |`
  },
  {
    id: "tech-stack",
    title: "9. Technology Stack",
    category: "Tech",
    description: "Detailed technological selections including frontend frameworks, server systems, and LLM SDK bindings.",
    markdown: `### Technology Stack Architecture

We recommend a clean, production-ready stack designed to integrate with the Google ecosystem:

* **Frontend Framework**: **React 19 + TypeScript + Vite**. Leverages Tailwind CSS for responsive bento spacing. Includes \`motion/react\` for fluid card entries and calendar transitions.
* **Server Infrastructure**: **Node.js + Express + tsx**. Executes TypeScript server-side without compilation lag during local development.
* **Build System**: **esbuild**. Compiles the backend TypeScript into a single, bundled, self-contained \`dist/server.cjs\` file to bypass Node ESM runtime checks.
* **AI Model bindings**: **@google/genai SDK** utilizing \`gemini-3.5-flash\` for high-speed parsing/OCR and prompt pipeline reasoning.
* **Mathematical Solver Engine**: **Google OR-Tools (CP-SAT Solver)** for complex scheduling, integrated via direct Node bindings or simulated in high-performance WebAssembly.
* **Database & Auth**: **Firebase (Firestore & Authentication)** for real-time reactive sync, paired with **Cloud SQL (PostgreSQL)** via **Drizzle ORM** for transactional relations.
* **OAuth Infrastructure**: **Google Identity Services** with standard iframe-compatible redirection logic.`
  },
  {
    id: "folder-structure",
    title: "10. Code Repository Folder Structure",
    category: "Architecture",
    description: "Visual folder mapping for a scalable, modular full-stack Express + React repository.",
    markdown: `### Scalable Full-Stack Folder Layout

\`\`\`
/
├── .env.example              # Declarations for GEMINI_API_KEY, client secrets
├── package.json              # Dependency locks and build script triggers
├── tsconfig.json             # TypeScript rules (React 19, DOM, ESNext target)
├── vite.config.ts            # Vite config (Tailwind configuration, HMR rules)
├── metadata.json             # App permissions (camera/mic/GPS) and name
├── server.ts                 # Full-stack Node/Express server entry point
├── dist/                     # production compiled assets (frontend static & server.cjs)
└── src/                      # Client-side core
    ├── main.tsx              # React mounting root
    ├── index.css             # Tailwind @import directive font configurations
    ├── types.ts              # Unified typed schemas for Tasks, Slots, Nudges
    ├── optimization.ts       # Operations Research scheduling optimization code
    ├── data/
    │   └── blueprint.ts      # Research & Deliverable documentation data
    ├── components/
    │   ├── BlueprintCenter.tsx  # Interactive deliverable documentation viewer
    │   ├── WorkspaceSync.tsx    # Gmail / Calendar scanner module
    │   ├── TaskManager.tsx      # Task list view with Priority & Risk explanations
    │   ├── RiskMeter.tsx        # High-impact bento visual gauge
    │   ├── CalendarView.tsx     # Timed slot view with breaks and meeting blocks
    │   └── ExecutionCoach.tsx   # Psychological nudge feed and chat dialog
    └── App.tsx               # Primary single-page bento dashboard
\`\`\`

#### Key Modularity Rules
* **Types isolation**: All shared types reside in \`src/types.ts\`.
* **State encapsulation**: Specialized bento cards contain local visual state while sharing task state via state hooks in \`App.tsx\` to support real-time dynamic re-planning synchronization.`
  },
  {
    id: "deployment",
    title: "11. Cloud Deployment Architecture",
    category: "Architecture",
    description: "Production cloud blueprint showing containerization, secure database ingress, and task queues.",
    markdown: `### Cloud Infrastructure Deployment Blueprint

Our deployment is optimized on **Google Cloud Platform (GCP)** to minimize container start times, maintain security, and handle asynchronous work queues:

\`\`\`
                     +---------------------------------------+
                     |            Google Cloud DNS           |
                     +-------------------+-------------------+
                                         | HTTPS (Port 443)
                                         v
                     +-------------------+-------------------+
                     |          Cloud Load Balancer          |
                     +-------------------+-------------------+
                                         | Ingress routing
                                         v
                     +-------------------+-------------------+
                     |             Cloud Run                 |
                     |      (Full-Stack Docker Container)    |
                     +-----+---------------------------+-----+
                           |                           |
        Private Network    |                           | Secure Secrets
        (VPC Connector)    v                           v
+--------------------------+----------+     +----------+----------+
|  Cloud SQL PostgreSQL (Dev Edition) |     |  Secret Manager     |
|  Scale-to-zero database             |     |  (GEMINI_API_KEY)   |
+-------------------------------------+     +---------------------+
\`\`\`

#### Key Deployment Components
1. **Cloud Run Containerization**: Express backend and pre-compiled React assets are bundled into a lightweight Docker image. Cloud Run is configured to auto-scale from $0$ to $10$ instances based on traffic, bypassing resource costs during idle phases.
2. **Server-Side API Proxying**: No client-side assets communicate with Google APIs directly. The Express layer acts as a proxy, fetching private keys securely from GCP **Secret Manager** on startup.
3. **VPC Database Connection**: Communication between Cloud Run and Cloud SQL (PostgreSQL) is managed inside a secure, private VPC network, blocking public database access.
4. **Firebase Hosting (Optional alternative)**: Front-end can alternatively be hosted on Firebase Hosting edge networks with cloud functions handling server logic.`
  },
  {
    id: "future-extensions",
    title: "12. Future Extensions & Scaling",
    category: "Tech",
    description: "Strategic expansion ideas including habits learning algorithms, multi-user scheduling, and Offline Progressive Web Apps.",
    markdown: `### Strategic Extensions & Scaling roadmap

To take "The Last-Minute Life Saver" system beyond a hackathon, we outline three future technical developments:

#### 1. Machine Learning for Habit Adaptation
* **Concept**: Integrate a feedback loop comparing scheduled task times with actual completion times.
* **Mechanism**: Use a lightweight neural network or a standard XGBoost regression model trained on completed schedules. It learns user-specific "focus peaks" (e.g., user completes math tasks faster between 10 AM - 12 PM but delays writing tasks) and dynamically adjusts \`Estimated Duration\` multipliers for future optimization loops.

#### 2. Federated Multi-User Collaborative Scheduling
* **Concept**: Solve overlapping schedules across cooperative teams.
* **Mechanism**: Extend the CP-SAT scheduling formulation to include multi-user variables. Facilitates scheduling joint meetings by evaluating individual calendar densities, minimizing team tardiness while respecting personal work boundaries.

#### 3. Offline Progressive Web App (PWA) with Local Solver
* **Concept**: Support full scheduling and coaching while completely offline (e.g. during flights).
* **Mechanism**: Cache Firestore locally using Service Workers and run a WebAssembly-compiled version of the constraint programming solver directly in the browser's background thread.`
  }
];
