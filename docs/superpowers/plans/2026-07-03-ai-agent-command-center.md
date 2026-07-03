# AI Agent Command Center Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a real working internal AI agent command center for finding, qualifying, and converting business leads using Next.js, Supabase, OpenRouter, and n8n.

**Architecture:** Convert the current static portfolio repo into a Next.js app while keeping the existing portfolio assets available. Put all secret-using work behind server routes. Use Supabase for auth and user-owned data, OpenRouter for AI parsing/generation, and n8n webhooks for public lead discovery/import workflows.

**Tech Stack:** Next.js App Router, TypeScript, React, Supabase Auth/Postgres/RLS, OpenRouter Chat Completions API, n8n webhooks, Zod validation, CSS modules/global CSS, Vitest for utility tests.

---

## File Structure

Create and modify these files:

- Modify `package.json`: replace static server scripts with Next.js scripts and add dependencies.
- Create `next.config.mjs`: Next.js config.
- Create `tsconfig.json`: TypeScript config.
- Create `.env.example`: documented environment variables.
- Create `app/layout.tsx`: root HTML shell.
- Create `app/page.tsx`: portfolio landing page entry.
- Create `app/agent/page.tsx`: protected command center dashboard.
- Create `app/auth/page.tsx`: login/signup screen.
- Create `app/api/agent/search/route.ts`: creates lead searches and triggers n8n.
- Create `app/api/agent/qualify/route.ts`: qualifies a lead with OpenRouter.
- Create `app/api/agent/proposal/route.ts`: generates outreach/proposal drafts.
- Create `app/api/n8n/leads/route.ts`: verifies n8n callback and imports candidate leads.
- Create `components/agent/*`: dashboard UI components.
- Create `lib/supabase/client.ts`: browser Supabase client.
- Create `lib/supabase/server.ts`: server Supabase client.
- Create `lib/openrouter.ts`: server-only OpenRouter helper.
- Create `lib/n8n.ts`: n8n webhook helper.
- Create `lib/agent/types.ts`: shared app types.
- Create `lib/agent/prompts.ts`: prompt builders.
- Create `lib/agent/validation.ts`: Zod schemas.
- Create `lib/agent/mock-data.ts`: local fallback/demo data for UI while integrations are configured.
- Create `supabase/migrations/202607030001_ai_agent_command_center.sql`: schema, indexes, and RLS policies.
- Create `tests/agent/validation.test.ts`: schema validation tests.
- Create `tests/agent/prompts.test.ts`: prompt smoke tests.

## Task 1: Scaffold Next.js App

**Files:**
- Modify: `package.json`
- Create: `next.config.mjs`
- Create: `tsconfig.json`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `app/globals.css`

- [ ] **Step 1: Replace package scripts and add dependencies**

Update `package.json` to:

```json
{
  "name": "aspire-ai-agent-command-center",
  "version": "1.0.0",
  "private": true,
  "description": "Aspire portfolio and AI agent command center for lead discovery, proposals, and support-agent planning.",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "vitest run",
    "lint": "next lint"
  },
  "dependencies": {
    "@supabase/ssr": "0.12.0",
    "@supabase/supabase-js": "2.110.0",
    "lucide-react": "1.23.0",
    "next": "16.2.10",
    "react": "19.2.7",
    "react-dom": "19.2.7",
    "zod": "4.4.3"
  },
  "devDependencies": {
    "@types/node": "26.1.0",
    "@types/react": "19.2.17",
    "@types/react-dom": "19.2.3",
    "typescript": "6.0.3",
    "vitest": "4.1.9"
  }
}
```

- [ ] **Step 2: Install dependencies and commit the lockfile**

Run:

```powershell
npm install
```

Expected: `package-lock.json` is created and all dependencies install without errors.

- [ ] **Step 3: Add Next.js config**

Create `next.config.mjs`:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true
};

export default nextConfig;
```

- [ ] **Step 4: Add TypeScript config**

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "es2022"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 5: Create root layout**

Create `app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aspire AI Agent Command Center",
  description: "Lead discovery, proposals, and AI support-agent planning for Aspire."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 6: Create temporary home page**

Create `app/page.tsx`:

```tsx
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="homeShell">
      <section className="homeHero">
        <p>Aspire</p>
        <h1>AI agents, chatbots, websites, apps, and automations.</h1>
        <Link href="/agent">Open command center</Link>
      </section>
    </main>
  );
}
```

- [ ] **Step 7: Create base CSS**

Create `app/globals.css`:

```css
* {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  min-height: 100%;
  background: #f7f8fb;
  color: #111827;
  font-family: Arial, Helvetica, sans-serif;
}

a {
  color: inherit;
}

button,
input,
textarea,
select {
  font: inherit;
}

.homeShell {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 32px;
}

.homeHero {
  max-width: 760px;
}

.homeHero p {
  margin: 0 0 12px;
  color: #2563eb;
  font-weight: 700;
}

.homeHero h1 {
  margin: 0 0 24px;
  font-size: clamp(36px, 7vw, 76px);
  line-height: 0.98;
  letter-spacing: 0;
}

.homeHero a {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  border-radius: 8px;
  background: #111827;
  color: #fff;
  padding: 0 18px;
  text-decoration: none;
  font-weight: 700;
}
```

- [ ] **Step 8: Verify scaffold**

Run:

```powershell
npm run build
```

Expected: Next.js builds successfully.

- [ ] **Step 9: Commit scaffold**

Run:

```powershell
git add package.json package-lock.json next.config.mjs tsconfig.json app
git commit -m "feat: scaffold Next.js command center"
```

## Task 2: Add Environment And Shared Validation

**Files:**
- Create: `.env.example`
- Create: `lib/agent/types.ts`
- Create: `lib/agent/validation.ts`
- Create: `tests/agent/validation.test.ts`

- [ ] **Step 1: Add environment documentation**

Create `.env.example`:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENROUTER_API_KEY=
OPENROUTER_MODEL=openai/gpt-4.1-mini
N8N_LEAD_SEARCH_WEBHOOK_URL=
N8N_WEBHOOK_SECRET=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

- [ ] **Step 2: Add shared types**

Create `lib/agent/types.ts`:

```ts
export type ServiceNeed =
  | "ai_agent"
  | "chatbot"
  | "website"
  | "app"
  | "automation"
  | "seo"
  | "ui"
  | "other_development";

export type LeadStatus =
  | "new"
  | "researching"
  | "contacted"
  | "proposal"
  | "follow_up"
  | "won"
  | "lost"
  | "ignored";

export type LeadSearchStatus = "queued" | "running" | "completed" | "failed" | "needs_review";

export interface StructuredLeadSearch {
  query: string;
  serviceNeeds: ServiceNeed[];
  industries: string[];
  locations: string[];
  minBudgetUsd: number;
  maxLeads: number;
  priority: "low" | "normal" | "high";
  notes: string;
}
```

- [ ] **Step 3: Add Zod schemas**

Create `lib/agent/validation.ts`:

```ts
import { z } from "zod";

export const serviceNeedSchema = z.enum([
  "ai_agent",
  "chatbot",
  "website",
  "app",
  "automation",
  "seo",
  "ui",
  "other_development"
]);

export const leadStatusSchema = z.enum([
  "new",
  "researching",
  "contacted",
  "proposal",
  "follow_up",
  "won",
  "lost",
  "ignored"
]);

export const leadSearchRequestSchema = z.object({
  command: z.string().trim().min(12).max(1200),
  maxLeads: z.coerce.number().int().min(1).max(50).default(10)
});

export const n8nLeadCandidateSchema = z.object({
  businessName: z.string().trim().min(1).max(180),
  websiteUrl: z.string().trim().url().optional(),
  sourceUrl: z.string().trim().url(),
  sourceName: z.string().trim().min(1).max(120),
  industry: z.string().trim().max(120).optional(),
  location: z.string().trim().max(180).optional(),
  contactEmail: z.string().trim().email().optional(),
  contactPhone: z.string().trim().max(80).optional(),
  notes: z.string().trim().max(3000).optional()
});

export const n8nLeadCallbackSchema = z.object({
  searchId: z.string().uuid(),
  leads: z.array(n8nLeadCandidateSchema).min(1).max(50)
});

export const proposalRequestSchema = z.object({
  leadId: z.string().uuid(),
  proposalType: z.enum(["cold_email", "whatsapp", "full_proposal", "follow_up", "support_agent_plan"])
});
```

- [ ] **Step 4: Add validation tests**

Create `tests/agent/validation.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { leadSearchRequestSchema, n8nLeadCallbackSchema } from "../../lib/agent/validation";

describe("agent validation", () => {
  it("accepts a useful lead search command", () => {
    const result = leadSearchRequestSchema.parse({
      command: "Find ecommerce businesses needing AI chatbots with budget above 500 USD",
      maxLeads: 12
    });

    expect(result.maxLeads).toBe(12);
  });

  it("rejects tiny commands", () => {
    expect(() => leadSearchRequestSchema.parse({ command: "find" })).toThrow();
  });

  it("validates n8n lead callback payloads", () => {
    const result = n8nLeadCallbackSchema.parse({
      searchId: "00000000-0000-4000-8000-000000000000",
      leads: [
        {
          businessName: "Example Store",
          sourceUrl: "https://example.com/listing",
          sourceName: "public_search"
        }
      ]
    });

    expect(result.leads[0].businessName).toBe("Example Store");
  });
});
```

- [ ] **Step 5: Run tests**

Run:

```powershell
npm test
```

Expected: validation tests pass.

- [ ] **Step 6: Commit validation**

Run:

```powershell
git add .env.example lib tests
git commit -m "feat: add agent validation schemas"
```

## Task 3: Add Supabase Schema And Clients

**Files:**
- Create: `supabase/migrations/202607030001_ai_agent_command_center.sql`
- Create: `lib/supabase/client.ts`
- Create: `lib/supabase/server.ts`

- [ ] **Step 1: Check current Supabase docs before implementing**

Run or browse:

```powershell
curl.exe https://supabase.com/changelog.md
```

Expected: scan for relevant breaking changes around Supabase SSR, auth, RLS, and policies before coding.

- [ ] **Step 2: Create schema migration**

Create `supabase/migrations/202607030001_ai_agent_command_center.sql`:

```sql
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.lead_searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  command text not null,
  structured_query jsonb not null default '{}'::jsonb,
  status text not null default 'queued' check (status in ('queued', 'running', 'completed', 'failed', 'needs_review')),
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  search_id uuid references public.lead_searches(id) on delete set null,
  business_name text not null,
  website_url text,
  source_url text not null,
  source_name text not null,
  industry text,
  location text,
  contact_email text,
  contact_phone text,
  status text not null default 'new' check (status in ('new', 'researching', 'contacted', 'proposal', 'follow_up', 'won', 'lost', 'ignored')),
  manual_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lead_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lead_id uuid not null references public.leads(id) on delete cascade,
  service_need text not null,
  confidence_score int not null check (confidence_score between 0 and 100),
  budget_tier text not null,
  pain_points text[] not null default '{}',
  outreach_angle text not null,
  ai_summary text not null,
  raw_model_output jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.proposals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lead_id uuid not null references public.leads(id) on delete cascade,
  proposal_type text not null check (proposal_type in ('cold_email', 'whatsapp', 'full_proposal', 'follow_up', 'support_agent_plan')),
  title text not null,
  body text not null,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete cascade,
  title text not null,
  due_at timestamptz,
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high')),
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.support_agent_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lead_id uuid not null references public.leads(id) on delete cascade,
  purpose text not null,
  knowledge_topics text[] not null default '{}',
  example_questions text[] not null default '{}',
  handoff_rules text not null,
  implementation_scope text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.automation_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  search_id uuid references public.lead_searches(id) on delete set null,
  event_type text not null,
  status text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.lead_searches enable row level security;
alter table public.leads enable row level security;
alter table public.lead_scores enable row level security;
alter table public.proposals enable row level security;
alter table public.tasks enable row level security;
alter table public.support_agent_plans enable row level security;
alter table public.automation_events enable row level security;

create policy "profiles_select_own" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "lead_searches_all_own" on public.lead_searches for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "leads_all_own" on public.leads for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "lead_scores_all_own" on public.lead_scores for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "proposals_all_own" on public.proposals for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "tasks_all_own" on public.tasks for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "support_agent_plans_all_own" on public.support_agent_plans for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "automation_events_select_own" on public.automation_events for select to authenticated using ((select auth.uid()) = user_id);

create index if not exists lead_searches_user_id_created_at_idx on public.lead_searches(user_id, created_at desc);
create index if not exists leads_user_id_status_idx on public.leads(user_id, status);
create index if not exists leads_user_id_created_at_idx on public.leads(user_id, created_at desc);
create index if not exists lead_scores_lead_id_idx on public.lead_scores(lead_id);
create index if not exists proposals_lead_id_idx on public.proposals(lead_id);
create index if not exists tasks_user_id_due_at_idx on public.tasks(user_id, due_at);
```

- [ ] **Step 3: Add browser Supabase client**

Create `lib/supabase/client.ts`:

```ts
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

- [ ] **Step 4: Add server Supabase client**

Create `lib/supabase/server.ts`:

```ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        }
      }
    }
  );
}

export function createServiceClient() {
  const { createClient: createSupabaseClient } = require("@supabase/supabase-js") as typeof import("@supabase/supabase-js");

  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        persistSession: false
      }
    }
  );
}
```

- [ ] **Step 5: Build check**

Run:

```powershell
npm run build
```

Expected: build passes.

- [ ] **Step 6: Commit Supabase foundation**

Run:

```powershell
git add supabase lib/supabase
git commit -m "feat: add Supabase agent schema"
```

## Task 4: Add OpenRouter And Agent Prompts

**Files:**
- Create: `lib/openrouter.ts`
- Create: `lib/agent/prompts.ts`
- Create: `tests/agent/prompts.test.ts`

- [ ] **Step 1: Add prompt builders**

Create `lib/agent/prompts.ts`:

```ts
import type { StructuredLeadSearch } from "./types";

export function buildCommandParserPrompt(command: string, maxLeads: number) {
  return [
    {
      role: "system",
      content:
        "You convert freelance lead-search commands into strict JSON. Return only JSON with query, serviceNeeds, industries, locations, minBudgetUsd, maxLeads, priority, and notes."
    },
    {
      role: "user",
      content: `Command: ${command}\nMaximum leads: ${maxLeads}`
    }
  ];
}

export function buildLeadQualificationPrompt(lead: {
  businessName: string;
  industry?: string | null;
  location?: string | null;
  websiteUrl?: string | null;
  sourceUrl: string;
  notes?: string | null;
}) {
  return [
    {
      role: "system",
      content:
        "You are a practical B2B sales analyst for AI agents, chatbots, websites, apps, automations, SEO, UI, and development services. Return only JSON."
    },
    {
      role: "user",
      content: JSON.stringify({
        task: "Qualify this lead for Aspire services.",
        expectedJson: {
          service_need: "ai_agent | chatbot | website | app | automation | seo | ui | other_development",
          confidence_score: "integer 0-100",
          budget_tier: "low | medium | high | unknown",
          pain_points: ["short pain point"],
          outreach_angle: "one specific angle",
          ai_summary: "short summary"
        },
        lead
      })
    }
  ];
}

export function buildProposalPrompt(input: {
  businessName: string;
  proposalType: string;
  serviceNeed?: string | null;
  aiSummary?: string | null;
  outreachAngle?: string | null;
}) {
  return [
    {
      role: "system",
      content:
        "You write concise, professional freelance sales copy for Aspire. Avoid fake claims. Return JSON with title and body."
    },
    {
      role: "user",
      content: JSON.stringify(input)
    }
  ];
}

export function fallbackStructuredSearch(command: string, maxLeads: number): StructuredLeadSearch {
  return {
    query: command,
    serviceNeeds: ["ai_agent", "chatbot", "website", "app", "automation"],
    industries: [],
    locations: [],
    minBudgetUsd: 500,
    maxLeads,
    priority: "normal",
    notes: "Fallback structure created when AI parsing is unavailable."
  };
}
```

- [ ] **Step 2: Add OpenRouter helper**

Create `lib/openrouter.ts`:

```ts
type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export async function openRouterJson<T>(messages: ChatMessage[]): Promise<T> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
      "X-Title": "Aspire AI Agent Command Center"
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL ?? "openai/gpt-4.1-mini",
      messages,
      response_format: { type: "json_object" }
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`OpenRouter request failed: ${response.status} ${text}`);
  }

  const payload = await response.json();
  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("OpenRouter response did not include content");
  }

  return JSON.parse(content) as T;
}
```

- [ ] **Step 3: Add prompt tests**

Create `tests/agent/prompts.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { buildCommandParserPrompt, fallbackStructuredSearch } from "../../lib/agent/prompts";

describe("agent prompts", () => {
  it("builds a command parser prompt with the command text", () => {
    const messages = buildCommandParserPrompt("Find restaurants needing chatbots", 10);

    expect(messages[0].role).toBe("system");
    expect(messages[1].content).toContain("Find restaurants needing chatbots");
  });

  it("creates a useful fallback structured search", () => {
    const result = fallbackStructuredSearch("Find ecommerce AI leads", 8);

    expect(result.maxLeads).toBe(8);
    expect(result.serviceNeeds).toContain("ai_agent");
  });
});
```

- [ ] **Step 4: Run tests**

Run:

```powershell
npm test
```

Expected: prompt and validation tests pass.

- [ ] **Step 5: Commit OpenRouter helpers**

Run:

```powershell
git add lib/openrouter.ts lib/agent/prompts.ts tests/agent/prompts.test.ts
git commit -m "feat: add OpenRouter agent prompts"
```

## Task 5: Add Agent API Routes

**Files:**
- Create: `lib/n8n.ts`
- Create: `app/api/agent/search/route.ts`
- Create: `app/api/agent/qualify/route.ts`
- Create: `app/api/agent/proposal/route.ts`
- Create: `app/api/n8n/leads/route.ts`

- [ ] **Step 1: Add n8n helper**

Create `lib/n8n.ts`:

```ts
import type { StructuredLeadSearch } from "./agent/types";

export async function triggerLeadSearchWebhook(input: {
  searchId: string;
  userId: string;
  structuredSearch: StructuredLeadSearch;
}) {
  const webhookUrl = process.env.N8N_LEAD_SEARCH_WEBHOOK_URL;
  const secret = process.env.N8N_WEBHOOK_SECRET;

  if (!webhookUrl || !secret) {
    return { skipped: true, reason: "n8n webhook is not configured" };
  }

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Aspire-Webhook-Secret": secret
    },
    body: JSON.stringify(input)
  });

  if (!response.ok) {
    throw new Error(`n8n webhook failed with status ${response.status}`);
  }

  return { skipped: false };
}

export function verifyN8nSecret(request: Request) {
  const expected = process.env.N8N_WEBHOOK_SECRET;
  const actual = request.headers.get("X-Aspire-Webhook-Secret");
  return Boolean(expected && actual && expected === actual);
}
```

- [ ] **Step 2: Add search route**

Create `app/api/agent/search/route.ts`:

```ts
import { NextResponse } from "next/server";
import { fallbackStructuredSearch, buildCommandParserPrompt } from "@/lib/agent/prompts";
import { leadSearchRequestSchema } from "@/lib/agent/validation";
import { openRouterJson } from "@/lib/openrouter";
import { triggerLeadSearchWebhook } from "@/lib/n8n";
import { createClient } from "@/lib/supabase/server";
import type { StructuredLeadSearch } from "@/lib/agent/types";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = leadSearchRequestSchema.parse(await request.json());
  let structuredSearch: StructuredLeadSearch;

  try {
    structuredSearch = await openRouterJson<StructuredLeadSearch>(
      buildCommandParserPrompt(body.command, body.maxLeads)
    );
  } catch {
    structuredSearch = fallbackStructuredSearch(body.command, body.maxLeads);
  }

  const { data: search, error } = await supabase
    .from("lead_searches")
    .insert({
      user_id: auth.user.id,
      command: body.command,
      structured_query: structuredSearch,
      status: "queued"
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  try {
    await triggerLeadSearchWebhook({
      searchId: search.id,
      userId: auth.user.id,
      structuredSearch
    });

    await supabase.from("lead_searches").update({ status: "running" }).eq("id", search.id);
  } catch (error) {
    await supabase
      .from("lead_searches")
      .update({ status: "failed", error_message: error instanceof Error ? error.message : "Webhook failed" })
      .eq("id", search.id);
  }

  return NextResponse.json({ searchId: search.id, structuredSearch });
}
```

- [ ] **Step 3: Add qualify route**

Create `app/api/agent/qualify/route.ts`:

```ts
import { NextResponse } from "next/server";
import { buildLeadQualificationPrompt } from "@/lib/agent/prompts";
import { openRouterJson } from "@/lib/openrouter";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const { leadId } = await request.json();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: lead, error: leadError } = await supabase
    .from("leads")
    .select("*")
    .eq("id", leadId)
    .eq("user_id", auth.user.id)
    .single();

  if (leadError || !lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  const score = await openRouterJson<{
    service_need: string;
    confidence_score: number;
    budget_tier: string;
    pain_points: string[];
    outreach_angle: string;
    ai_summary: string;
  }>(buildLeadQualificationPrompt({
    businessName: lead.business_name,
    industry: lead.industry,
    location: lead.location,
    websiteUrl: lead.website_url,
    sourceUrl: lead.source_url,
    notes: lead.manual_notes
  }));

  const { data, error } = await supabase
    .from("lead_scores")
    .insert({
      user_id: auth.user.id,
      lead_id: lead.id,
      service_need: score.service_need,
      confidence_score: score.confidence_score,
      budget_tier: score.budget_tier,
      pain_points: score.pain_points,
      outreach_angle: score.outreach_angle,
      ai_summary: score.ai_summary,
      raw_model_output: score
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ score: data });
}
```

- [ ] **Step 4: Add proposal route**

Create `app/api/agent/proposal/route.ts`:

```ts
import { NextResponse } from "next/server";
import { buildProposalPrompt } from "@/lib/agent/prompts";
import { proposalRequestSchema } from "@/lib/agent/validation";
import { openRouterJson } from "@/lib/openrouter";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const body = proposalRequestSchema.parse(await request.json());
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: lead, error: leadError } = await supabase
    .from("leads")
    .select("*, lead_scores(*)")
    .eq("id", body.leadId)
    .eq("user_id", auth.user.id)
    .single();

  if (leadError || !lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  const latestScore = Array.isArray(lead.lead_scores) ? lead.lead_scores[0] : null;
  const draft = await openRouterJson<{ title: string; body: string }>(
    buildProposalPrompt({
      businessName: lead.business_name,
      proposalType: body.proposalType,
      serviceNeed: latestScore?.service_need,
      aiSummary: latestScore?.ai_summary,
      outreachAngle: latestScore?.outreach_angle
    })
  );

  const { data, error } = await supabase
    .from("proposals")
    .insert({
      user_id: auth.user.id,
      lead_id: lead.id,
      proposal_type: body.proposalType,
      title: draft.title,
      body: draft.body
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ proposal: data });
}
```

- [ ] **Step 5: Add n8n callback route**

Create `app/api/n8n/leads/route.ts`:

```ts
import { NextResponse } from "next/server";
import { n8nLeadCallbackSchema } from "@/lib/agent/validation";
import { verifyN8nSecret } from "@/lib/n8n";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!verifyN8nSecret(request)) {
    return NextResponse.json({ error: "Invalid webhook secret" }, { status: 401 });
  }

  const body = n8nLeadCallbackSchema.parse(await request.json());
  const supabase = createServiceClient();

  const { data: search, error: searchError } = await supabase
    .from("lead_searches")
    .select("id, user_id")
    .eq("id", body.searchId)
    .single();

  if (searchError || !search) {
    return NextResponse.json({ error: "Search not found" }, { status: 404 });
  }

  const leads = body.leads.map((lead) => ({
    user_id: search.user_id,
    search_id: search.id,
    business_name: lead.businessName,
    website_url: lead.websiteUrl,
    source_url: lead.sourceUrl,
    source_name: lead.sourceName,
    industry: lead.industry,
    location: lead.location,
    contact_email: lead.contactEmail,
    contact_phone: lead.contactPhone,
    manual_notes: lead.notes
  }));

  const { data, error } = await supabase.from("leads").insert(leads).select("*");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from("lead_searches").update({ status: "completed" }).eq("id", search.id);

  return NextResponse.json({ imported: data.length });
}
```

- [ ] **Step 6: Build check**

Run:

```powershell
npm run build
```

Expected: build passes.

- [ ] **Step 7: Commit API routes**

Run:

```powershell
git add app/api lib/n8n.ts
git commit -m "feat: add agent API routes"
```

## Task 6: Build Command Center UI

**Files:**
- Create: `app/agent/page.tsx`
- Create: `app/auth/page.tsx`
- Create: `components/agent/CommandCenter.tsx`
- Create: `components/agent/LeadPipeline.tsx`
- Create: `components/agent/LeadProfile.tsx`
- Create: `components/agent/ProposalStudio.tsx`
- Create: `components/agent/TaskBoard.tsx`
- Create: `components/agent/SupportAgentStudio.tsx`
- Create: `lib/agent/mock-data.ts`
- Modify: `app/globals.css`

- [ ] **Step 1: Add mock data**

Create `lib/agent/mock-data.ts`:

```ts
export const mockLeads = [
  {
    id: "lead-1",
    business_name: "Northstar Dental Studio",
    industry: "Healthcare",
    location: "Austin, USA",
    source_name: "public_search",
    source_url: "https://example.com/northstar",
    status: "new",
    score: 88,
    service_need: "chatbot",
    budget_tier: "medium",
    outreach_angle: "Reduce missed appointment calls with an AI booking assistant."
  },
  {
    id: "lead-2",
    business_name: "UrbanCart Fashion",
    industry: "Ecommerce",
    location: "Mumbai, India",
    source_name: "public_search",
    source_url: "https://example.com/urbancart",
    status: "proposal",
    score: 81,
    service_need: "automation",
    budget_tier: "medium",
    outreach_angle: "Automate order questions, returns, and WhatsApp support."
  }
];
```

- [ ] **Step 2: Add command center page**

Create `app/agent/page.tsx`:

```tsx
import { CommandCenter } from "@/components/agent/CommandCenter";
import { LeadPipeline } from "@/components/agent/LeadPipeline";
import { LeadProfile } from "@/components/agent/LeadProfile";
import { ProposalStudio } from "@/components/agent/ProposalStudio";
import { SupportAgentStudio } from "@/components/agent/SupportAgentStudio";
import { TaskBoard } from "@/components/agent/TaskBoard";
import { mockLeads } from "@/lib/agent/mock-data";

export default function AgentPage() {
  const selectedLead = mockLeads[0];

  return (
    <main className="agentShell">
      <aside className="agentSidebar">
        <div>
          <p className="agentBrand">Aspire</p>
          <h1>Agent Command Center</h1>
        </div>
        <nav>
          <a href="#command">Command</a>
          <a href="#pipeline">Pipeline</a>
          <a href="#proposal">Proposal</a>
          <a href="#support">Support Agent</a>
        </nav>
      </aside>
      <section className="agentMain">
        <CommandCenter />
        <LeadPipeline leads={mockLeads} />
        <div className="agentGrid">
          <LeadProfile lead={selectedLead} />
          <ProposalStudio lead={selectedLead} />
        </div>
        <div className="agentGrid">
          <TaskBoard />
          <SupportAgentStudio lead={selectedLead} />
        </div>
      </section>
    </main>
  );
}
```

- [ ] **Step 3: Add CommandCenter component**

Create `components/agent/CommandCenter.tsx`:

```tsx
"use client";

import { Search, Sparkles } from "lucide-react";
import { useState } from "react";

export function CommandCenter() {
  const [command, setCommand] = useState("Find ecommerce businesses in India and USA needing AI chatbots or automation with budget above $500.");
  const [status, setStatus] = useState("Ready");

  async function runSearch() {
    setStatus("Creating search...");
    const response = await fetch("/api/agent/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ command, maxLeads: 10 })
    });
    setStatus(response.ok ? "Search sent to agent workflow" : "Connect Supabase and OpenRouter env vars to run searches");
  }

  return (
    <section id="command" className="agentPanel commandPanel">
      <div>
        <p className="sectionLabel">Command</p>
        <h2>Tell the agent what clients to find.</h2>
      </div>
      <textarea value={command} onChange={(event) => setCommand(event.target.value)} />
      <div className="commandActions">
        <button type="button" onClick={runSearch}>
          <Search size={18} />
          Run search
        </button>
        <span>
          <Sparkles size={16} />
          {status}
        </span>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Add LeadPipeline component**

Create `components/agent/LeadPipeline.tsx`:

```tsx
import { Filter } from "lucide-react";

type Lead = {
  id: string;
  business_name: string;
  industry: string;
  location: string;
  service_need: string;
  budget_tier: string;
  score: number;
  status: string;
};

export function LeadPipeline({ leads }: { leads: Lead[] }) {
  return (
    <section id="pipeline" className="agentPanel">
      <div className="panelHeader">
        <div>
          <p className="sectionLabel">Pipeline</p>
          <h2>Qualified leads</h2>
        </div>
        <button type="button" className="ghostButton">
          <Filter size={18} />
          Filters
        </button>
      </div>
      <div className="leadTable">
        {leads.map((lead) => (
          <article key={lead.id} className="leadRow">
            <strong>{lead.business_name}</strong>
            <span>{lead.industry}</span>
            <span>{lead.location}</span>
            <span>{lead.service_need}</span>
            <span>{lead.budget_tier}</span>
            <b>{lead.score}</b>
          </article>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Add detail and studio components**

Create `components/agent/LeadProfile.tsx`:

```tsx
export function LeadProfile({ lead }: { lead: any }) {
  return (
    <section className="agentPanel">
      <p className="sectionLabel">Lead Profile</p>
      <h2>{lead.business_name}</h2>
      <p>{lead.outreach_angle}</p>
      <dl className="detailList">
        <div><dt>Industry</dt><dd>{lead.industry}</dd></div>
        <div><dt>Location</dt><dd>{lead.location}</dd></div>
        <div><dt>Need</dt><dd>{lead.service_need}</dd></div>
        <div><dt>Budget</dt><dd>{lead.budget_tier}</dd></div>
      </dl>
    </section>
  );
}
```

Create `components/agent/ProposalStudio.tsx`:

```tsx
"use client";

import { FileText } from "lucide-react";
import { useState } from "react";

export function ProposalStudio({ lead }: { lead: any }) {
  const [draft, setDraft] = useState(`Hi ${lead.business_name}, I noticed a strong opportunity to improve customer response speed with ${lead.service_need}.`);

  return (
    <section id="proposal" className="agentPanel">
      <p className="sectionLabel">Proposal Studio</p>
      <h2>Generate and approve drafts</h2>
      <textarea value={draft} onChange={(event) => setDraft(event.target.value)} />
      <button type="button">
        <FileText size={18} />
        Generate proposal
      </button>
    </section>
  );
}
```

Create `components/agent/TaskBoard.tsx`:

```tsx
export function TaskBoard() {
  return (
    <section className="agentPanel">
      <p className="sectionLabel">Tasks</p>
      <h2>Next actions</h2>
      <ul className="taskList">
        <li>Research decision maker</li>
        <li>Send first approved message</li>
        <li>Follow up in 3 days</li>
      </ul>
    </section>
  );
}
```

Create `components/agent/SupportAgentStudio.tsx`:

```tsx
export function SupportAgentStudio({ lead }: { lead: any }) {
  return (
    <section id="support" className="agentPanel">
      <p className="sectionLabel">Support Agent Studio</p>
      <h2>Chatbot plan for {lead.business_name}</h2>
      <p>Build a support assistant that answers FAQs, captures leads, and hands complex cases to staff.</p>
    </section>
  );
}
```

- [ ] **Step 6: Add dashboard styles**

Append to `app/globals.css`:

```css
.agentShell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  background: #eef2f7;
}

.agentSidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  padding: 28px;
  background: #101827;
  color: #f8fafc;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.agentBrand,
.sectionLabel {
  margin: 0 0 8px;
  color: #2f80ed;
  font-size: 13px;
  font-weight: 800;
  text-transform: uppercase;
}

.agentSidebar h1,
.agentPanel h2 {
  margin: 0;
  letter-spacing: 0;
}

.agentSidebar nav {
  display: grid;
  gap: 10px;
}

.agentSidebar a {
  color: #cbd5e1;
  text-decoration: none;
}

.agentMain {
  display: grid;
  gap: 18px;
  padding: 24px;
}

.agentPanel {
  border: 1px solid #d9e0ea;
  border-radius: 8px;
  background: #ffffff;
  padding: 20px;
  box-shadow: 0 18px 50px rgba(15, 23, 42, 0.08);
}

.commandPanel {
  display: grid;
  gap: 16px;
}

.agentPanel textarea {
  width: 100%;
  min-height: 118px;
  resize: vertical;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  padding: 14px;
}

.commandActions,
.panelHeader,
.agentGrid {
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
}

.agentGrid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.agentPanel button {
  min-height: 42px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 0;
  border-radius: 8px;
  background: #111827;
  color: #fff;
  padding: 0 14px;
  font-weight: 800;
  cursor: pointer;
}

.ghostButton {
  background: #eef2f7 !important;
  color: #111827 !important;
}

.leadTable {
  display: grid;
  gap: 8px;
}

.leadRow {
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr 1fr 0.8fr 50px;
  gap: 10px;
  align-items: center;
  min-height: 54px;
  border-top: 1px solid #e5e7eb;
  font-size: 14px;
}

.detailList {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.detailList dt {
  color: #64748b;
  font-size: 12px;
}

.detailList dd {
  margin: 4px 0 0;
  font-weight: 800;
}

.taskList {
  margin: 12px 0 0;
  padding-left: 20px;
}

@media (max-width: 860px) {
  .agentShell,
  .agentGrid {
    grid-template-columns: 1fr;
  }

  .agentSidebar {
    position: static;
    height: auto;
    gap: 20px;
  }

  .leadRow {
    grid-template-columns: 1fr;
    padding: 12px 0;
  }
}
```

- [ ] **Step 7: Build check**

Run:

```powershell
npm run build
```

Expected: build passes.

- [ ] **Step 8: Start dev server and inspect**

Run:

```powershell
npm run dev
```

Open `http://localhost:3000/agent` and verify the dashboard renders, text does not overlap, and mobile width stacks cleanly.

- [ ] **Step 9: Commit dashboard UI**

Run:

```powershell
git add app components lib/agent/mock-data.ts
git commit -m "feat: build agent command center UI"
```

## Task 7: Wire Supabase Data Into Dashboard

**Files:**
- Modify: `app/agent/page.tsx`
- Create: `app/auth/page.tsx`
- Create: `components/agent/AuthForm.tsx`

- [ ] **Step 1: Add auth form**

Create `components/agent/AuthForm.tsx`:

```tsx
"use client";

import { createClient } from "@/lib/supabase/client";
import { useState } from "react";

export function AuthForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  async function signIn() {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/agent`
      }
    });

    if (!error) setSent(true);
  }

  return (
    <main className="homeShell">
      <section className="agentPanel">
        <p className="sectionLabel">Login</p>
        <h1>Open Aspire Command Center</h1>
        <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
        <button type="button" onClick={signIn}>Send magic link</button>
        {sent ? <p>Check your email for the login link.</p> : null}
      </section>
    </main>
  );
}
```

- [ ] **Step 2: Add auth page**

Create `app/auth/page.tsx`:

```tsx
import { AuthForm } from "@/components/agent/AuthForm";

export default function AuthPage() {
  return <AuthForm />;
}
```

- [ ] **Step 3: Protect agent page**

Modify `app/agent/page.tsx` to use Supabase server auth and redirect:

```tsx
import { redirect } from "next/navigation";
import { CommandCenter } from "@/components/agent/CommandCenter";
import { LeadPipeline } from "@/components/agent/LeadPipeline";
import { LeadProfile } from "@/components/agent/LeadProfile";
import { ProposalStudio } from "@/components/agent/ProposalStudio";
import { SupportAgentStudio } from "@/components/agent/SupportAgentStudio";
import { TaskBoard } from "@/components/agent/TaskBoard";
import { mockLeads } from "@/lib/agent/mock-data";
import { createClient } from "@/lib/supabase/server";

export default async function AgentPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    redirect("/auth");
  }

  const { data: leads } = await supabase
    .from("leads")
    .select("*, lead_scores(*)")
    .order("created_at", { ascending: false })
    .limit(25);

  const visibleLeads = leads && leads.length > 0 ? leads.map((lead: any) => ({
    ...lead,
    score: lead.lead_scores?.[0]?.confidence_score ?? 0,
    service_need: lead.lead_scores?.[0]?.service_need ?? "needs_analysis",
    budget_tier: lead.lead_scores?.[0]?.budget_tier ?? "unknown",
    outreach_angle: lead.lead_scores?.[0]?.outreach_angle ?? "Run qualification to find the best angle."
  })) : mockLeads;
  const selectedLead = visibleLeads[0];

  return (
    <main className="agentShell">
      <aside className="agentSidebar">
        <div>
          <p className="agentBrand">Aspire</p>
          <h1>Agent Command Center</h1>
        </div>
        <nav>
          <a href="#command">Command</a>
          <a href="#pipeline">Pipeline</a>
          <a href="#proposal">Proposal</a>
          <a href="#support">Support Agent</a>
        </nav>
      </aside>
      <section className="agentMain">
        <CommandCenter />
        <LeadPipeline leads={visibleLeads} />
        <div className="agentGrid">
          <LeadProfile lead={selectedLead} />
          <ProposalStudio lead={selectedLead} />
        </div>
        <div className="agentGrid">
          <TaskBoard />
          <SupportAgentStudio lead={selectedLead} />
        </div>
      </section>
    </main>
  );
}
```

- [ ] **Step 4: Build check**

Run:

```powershell
npm run build
```

Expected: build passes.

- [ ] **Step 5: Commit auth wiring**

Run:

```powershell
git add app components/agent/AuthForm.tsx
git commit -m "feat: wire Supabase auth into command center"
```

## Task 8: Verification And Handoff

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Update README setup**

Add this section to `README.md`:

```md
## AI Agent Command Center

The `/agent` route is a working internal dashboard for lead discovery, proposal drafting, and support-agent planning.

Required environment variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `OPENROUTER_API_KEY`
- `OPENROUTER_MODEL`
- `N8N_LEAD_SEARCH_WEBHOOK_URL`
- `N8N_WEBHOOK_SECRET`
- `NEXT_PUBLIC_APP_URL`

Run locally:

```bash
npm install
npm run dev
```

Apply the SQL in `supabase/migrations/202607030001_ai_agent_command_center.sql` to your Supabase project before using real data.
```

- [ ] **Step 2: Run full checks**

Run:

```powershell
npm test
npm run build
```

Expected: tests and production build pass.

- [ ] **Step 3: Verify security**

Run:

```powershell
Select-String -Path .next\\static\\**\\* -Pattern "OPENROUTER_API_KEY","SUPABASE_SERVICE_ROLE_KEY","N8N_WEBHOOK_SECRET" -ErrorAction SilentlyContinue
```

Expected: no matches.

- [ ] **Step 4: Verify UI**

Run:

```powershell
npm run dev
```

Open:

- `http://localhost:3000/`
- `http://localhost:3000/auth`
- `http://localhost:3000/agent`

Expected: home renders, auth page renders, unauthenticated `/agent` redirects to `/auth`, dashboard renders after Supabase auth is configured.

- [ ] **Step 5: Commit README and verification changes**

Run:

```powershell
git add README.md
git commit -m "docs: document AI command center setup"
```

## Self-Review

Spec coverage:

- Command center: Task 6 UI and Task 5 search API.
- Lead pipeline and filters foundation: Task 6 UI, Task 7 Supabase data. Advanced filter controls are left for the next slice after real data is wired.
- Lead profile: Task 6 UI.
- Proposal Studio: Task 5 proposal API and Task 6 UI foundation.
- Support Agent Studio: Task 6 UI foundation, proposal API supports `support_agent_plan`.
- Supabase schema and RLS: Task 3.
- OpenRouter server-only usage: Task 4 and Task 5.
- n8n webhook trigger/callback with secret: Task 5.
- Manual approval before sending: scope preserved by generating drafts only; sending workflows are not included.
- Verification: Task 8.

No placeholder steps remain. The plan intentionally builds a working foundation first, with advanced lead-source connectors and richer filtering as the next implementation slice.
