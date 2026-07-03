# AI Agent Command Center Design

## Goal

Build a real working AI agent command center for Aspire that helps find, qualify, manage, and convert business leads for AI agents, chatbots, websites, apps, automations, and other development services.

The app should let Pruthvi type business goals in natural language, run public-internet lead discovery workflows, score the results with OpenRouter, store everything in Supabase, and generate proposals, outreach messages, follow-up tasks, and client support-agent ideas.

## Product Scope

The first version is a working internal dashboard, not a public client portal.

Included:

- Natural-language command center for lead search goals.
- Lead discovery through n8n workflows connected to public and allowed data sources.
- Supabase-backed lead pipeline with filters.
- OpenRouter-powered lead qualification and proposal generation.
- Task board for follow-ups and next actions.
- Support Agent Studio for drafting chatbot/support-agent plans for each lead.
- Secure backend API layer so secrets never reach the browser.

Not included in the first version:

- Unsafe scraping, bypassing platform rules, or using private/leaked data.
- Automatic sending of outreach without user approval.
- Billing, team permissions, or client-facing login.
- Full CRM replacement features such as invoices or contract signing.

## User Experience

### Command Center

The main screen opens directly into the agent workspace. Pruthvi enters commands such as:

> Find ecommerce businesses in India and the USA that may need AI chatbots, website development, or automation, with estimated budget above $500.

The app converts the command into a structured lead search with:

- Target service types.
- Business categories.
- Locations.
- Estimated budget range.
- Search priority.
- Lead limit.
- Notes for the AI qualifier.

The dashboard shows each search as queued, running, completed, failed, or needs review.

### Lead Pipeline

The pipeline lists discovered and manually added leads. Filters include:

- Service need: AI agent, chatbot, website, app, automation, SEO, UI, or other development.
- Industry.
- Location.
- Budget range.
- Urgency.
- Lead score.
- Status: new, researching, contacted, proposal, follow-up, won, lost, ignored.
- Source.

Each lead row shows business name, website or source URL, likely service need, estimated budget, confidence score, and next action.

### Lead Profile

Each lead profile includes:

- Business information and source links.
- AI summary.
- Pain points.
- Recommended services.
- Estimated budget tier.
- Outreach angle.
- Proposal history.
- Follow-up tasks.
- Manual notes.

AI fields are editable because model output should assist decisions, not silently become truth.

### Proposal Studio

For any lead, Pruthvi can generate:

- Short cold outreach message.
- WhatsApp-style message.
- Professional email.
- Proposal with scope, timeline, deliverables, and price range.
- Follow-up message.

Generated content must be previewed and manually approved before any external sending workflow runs.

### Support Agent Studio

For a selected lead, the app drafts a possible support/chatbot solution:

- Bot purpose.
- Suggested knowledge base topics.
- Example customer questions.
- Integration ideas.
- Handoff rules.
- Estimated implementation scope.

This helps sell chatbot and AI-agent services to businesses that may not yet know what they need.

## Architecture

Use a Next.js app for the working product because it gives the project server-side routes, frontend UI, and safer secret handling in one codebase.

High-level flow:

1. Browser submits a command to a protected Next.js API route.
2. API route validates the request and writes a lead search to Supabase.
3. API route calls an n8n webhook with a shared secret.
4. n8n searches configured public sources and returns candidate leads to a callback API route.
5. Callback API route stores candidates and queues AI qualification.
6. Server-side OpenRouter calls classify and enrich each lead.
7. Dashboard reads user-owned data from Supabase.
8. User generates and approves proposals or follow-up content.
9. Approved actions can trigger n8n follow-up workflows.

## Data Model

Core tables:

- `profiles`: one row per authenticated user.
- `lead_searches`: natural-language commands and structured search settings.
- `leads`: discovered or manually added businesses.
- `lead_scores`: AI analysis, confidence, budget tier, and recommendations.
- `proposals`: generated proposal drafts and approved versions.
- `tasks`: follow-ups, reminders, calls, research tasks, and proposal actions.
- `support_agent_plans`: chatbot/support-agent ideas for leads.
- `automation_events`: n8n request and callback audit trail.

Every user-owned table stores `user_id` and uses Supabase RLS.

## Integrations

### Supabase

Supabase provides authentication, Postgres storage, and RLS. The browser uses only the public Supabase client key. Server routes use privileged credentials only when necessary and never expose them to the frontend.

### OpenRouter

OpenRouter is used from server-side routes for:

- Turning commands into structured search settings.
- Qualifying leads.
- Estimating service fit and budget tier.
- Generating outreach and proposals.
- Drafting support-agent plans.

The OpenRouter API key must be stored in server-only environment variables.

### n8n

n8n handles external automation:

- Lead search workflows.
- Importing results from allowed public sources.
- Sending callbacks to the app.
- Optional approved follow-up actions.

Every webhook call includes a shared secret. The app logs automation events for debugging and accountability.

## Security Requirements

- Never expose OpenRouter API keys, Supabase service role keys, or n8n secrets in frontend code.
- Enable RLS on every exposed Supabase table.
- Policies must restrict rows by authenticated user ownership.
- Validate request bodies on every API route.
- Verify n8n webhook secrets on callbacks.
- Store source URLs and source names for each lead.
- Require manual approval before sending any outreach.
- Avoid storing unnecessary sensitive data.
- Do not use unsafe scraping or private data sources.

## Error Handling

- Failed searches remain visible with an error message and retry action.
- Failed AI calls save the lead without AI score and mark it as needs analysis.
- Failed n8n callbacks are rejected with clear status codes and logged.
- Proposal generation errors do not overwrite previous proposal drafts.
- Empty search results show a useful state with suggestions to broaden filters.

## Testing And Verification

Implementation should verify:

- Authenticated user can create and view only their own searches and leads.
- API keys are not present in built frontend assets.
- n8n callback rejects missing or invalid secrets.
- OpenRouter calls happen only on the server.
- Lead filters work across service, budget, industry, score, and status.
- Proposal generation creates editable drafts.
- Manual approval is required before automation actions.
- UI works on desktop and mobile dashboard widths.

## First Build Slice

Build the product in this order:

1. Next.js app shell and dashboard UI.
2. Supabase auth and schema migrations.
3. Lead searches, manual lead creation, and pipeline filters.
4. OpenRouter command parsing and lead qualification.
5. Proposal Studio.
6. n8n webhook trigger and callback.
7. Task board and Support Agent Studio.

This order creates a usable app even before every external search source is connected.
