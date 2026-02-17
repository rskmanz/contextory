import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase-server';
import { authenticateRequest } from '@/lib/api-auth';
import { generateId } from '@/lib/db-mappers';

// DELETE /api/seed — Clean up all hub data + duplicate objects
export async function DELETE(request: NextRequest) {
  try {
    const db = createServiceClient();

    let userId: string;
    const auth = await authenticateRequest(request);
    if (auth) {
      userId = auth.userId;
    } else {
      const { data: firstUser } = await db.from('profiles').select('id').limit(1).single();
      if (!firstUser) {
        return NextResponse.json({ success: false, error: 'No users found.' }, { status: 401 });
      }
      userId = firstUser.id;
    }

    const summary: string[] = [];

    // Delete all hub items
    const { data: hubObjects } = await db
      .from('objects')
      .select('id, name')
      .eq('user_id', userId)
      .eq('category', 'Hub');

    if (hubObjects && hubObjects.length > 0) {
      const objectIds = hubObjects.map(o => o.id);

      // Delete markdown content for hub items
      const { data: hubItems } = await db
        .from('items')
        .select('id')
        .eq('user_id', userId)
        .in('object_id', objectIds);

      if (hubItems && hubItems.length > 0) {
        const itemIds = hubItems.map(i => i.id);
        await db.from('markdown_content').delete().in('id', itemIds);
        summary.push(`Deleted markdown for ${itemIds.length} items`);
      }

      // Delete hub items
      const { count } = await db
        .from('items')
        .delete({ count: 'exact' })
        .eq('user_id', userId)
        .in('object_id', objectIds);
      summary.push(`Deleted ${count ?? 0} hub items`);

      // Remove duplicate objects — keep only the first of each name
      const seen = new Map<string, string>();
      const dupeIds: string[] = [];
      for (const obj of hubObjects) {
        if (seen.has(obj.name)) {
          dupeIds.push(obj.id);
        } else {
          seen.set(obj.name, obj.id);
        }
      }
      if (dupeIds.length > 0) {
        await db.from('objects').delete().in('id', dupeIds);
        summary.push(`Deleted ${dupeIds.length} duplicate objects`);
      }
    }

    // Delete routing rules
    try {
      const { count } = await db
        .from('routing_rules')
        .delete({ count: 'exact' })
        .eq('user_id', userId);
      if (count && count > 0) summary.push(`Deleted ${count} routing rules`);
    } catch {
      // routing_rules table may not exist
    }

    // Clean up seed workspaces from projects table (DB `projects` = App Workspace)
    const seedWsNames = ['Product Launch', 'AI Platform', 'Marketing'];
    const { count: wsCount } = await db
      .from('projects')
      .delete({ count: 'exact' })
      .eq('user_id', userId)
      .in('name', seedWsNames);
    if (wsCount && wsCount > 0) summary.push(`Deleted ${wsCount} seed workspaces`);

    return NextResponse.json({ success: true, message: 'Cleaned up hub data', summary });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ success: false, error: `Cleanup failed: ${message}` }, { status: 500 });
  }
}

// POST /api/seed — Insert sample data for demo
export async function POST(request: NextRequest) {
  try {
    const db = createServiceClient();

    // Try auth first, fall back to first user in DB (dev convenience)
    let userId: string;
    const auth = await authenticateRequest(request);
    if (auth) {
      userId = auth.userId;
    } else {
      const { data: firstUser } = await db.from('profiles').select('id').limit(1).single();
      if (!firstUser) {
        return NextResponse.json({ success: false, error: 'No users found. Sign up first.' }, { status: 401 });
      }
      userId = firstUser.id;
    }
    const summary: string[] = [];

    // ── 1. Workspaces (DB `projects` table = App Workspace, top-level) ──
    const workspaceDefs = [
      { name: 'Product Launch', icon: '🚀', gradient: 'from-orange-500 to-red-500', category: 'Work' },
      { name: 'AI Platform', icon: '🤖', gradient: 'from-blue-500 to-purple-500', category: 'Work' },
      { name: 'Marketing', icon: '📣', gradient: 'from-green-500 to-teal-500', category: 'Work' },
    ];

    const workspaceIds: Record<string, string> = {};
    for (const ws of workspaceDefs) {
      const { data: existing } = await db
        .from('projects')
        .select('id')
        .eq('user_id', userId)
        .eq('name', ws.name)
        .single();

      if (existing) {
        workspaceIds[ws.name] = existing.id;
      } else {
        const id = generateId();
        const { error: wsError } = await db.from('projects').insert({
          id,
          user_id: userId,
          name: ws.name,
          icon: ws.icon,
          gradient: ws.gradient,
          category: ws.category,
        });
        if (wsError) {
          summary.push(`Failed workspace "${ws.name}": ${wsError.message}`);
        } else {
          workspaceIds[ws.name] = id;
          summary.push(`Created workspace: ${ws.name}`);
        }
      }
    }

    // ── 2. Find Hub Objects ──
    const { data: hubObjects } = await db
      .from('objects')
      .select('id, name')
      .eq('user_id', userId)
      .eq('category', 'Hub');

    if (!hubObjects || hubObjects.length < 3) {
      return NextResponse.json({
        success: false,
        error: 'Hub objects not found. Visit any /hub page first to trigger auto-creation, then retry.',
      }, { status: 400 });
    }

    const ideasObjectId = hubObjects.find(o => o.name === 'Hub Ideas')?.id;
    const tasksObjectId = hubObjects.find(o => o.name === 'Hub Tasks')?.id;
    const knowledgeObjectId = hubObjects.find(o => o.name === 'Hub Knowledge')?.id;

    if (!ideasObjectId || !tasksObjectId || !knowledgeObjectId) {
      return NextResponse.json({
        success: false,
        error: 'Missing Hub objects. Found: ' + hubObjects.map(o => o.name).join(', '),
      }, { status: 400 });
    }

    // ── 3. Check idempotency — skip if items already exist ──
    const { count: existingCount } = await db
      .from('items')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .in('object_id', [ideasObjectId, tasksObjectId, knowledgeObjectId]);

    if (existingCount && existingCount > 0) {
      return NextResponse.json({
        success: true,
        message: `Already seeded (${existingCount} hub items exist). Delete existing items first to re-seed.`,
        summary: [],
      });
    }

    // ── 4. Ideas ──
    const ideaIds: Record<string, string> = {};
    const ideas = [
      { name: 'Meeting: Product Launch Kickoff', fieldValues: { type: 'meeting', tags: ['product', 'meeting'], status: 'new' } },
      { name: 'AI News: GPT-5 Multimodal Release', fieldValues: { type: 'link', tags: ['ai', 'research'], status: 'routing' } },
      { name: 'Shower Idea: Voice-first Knowledge Capture', fieldValues: { type: 'memo', tags: ['product', 'ai'], status: 'new' } },
      { name: 'Research Paper: RAG vs Fine-tuning', fieldValues: { type: 'research', tags: ['ai', 'research'], status: 'processed' } },
      { name: 'X Post: Thread on AI Agent Workflows', fieldValues: { type: 'link', tags: ['ai', 'product'], status: 'new' } },
    ];

    for (const idea of ideas) {
      const id = generateId();
      ideaIds[idea.name] = id;
      await db.from('items').insert({
        id,
        user_id: userId,
        object_id: ideasObjectId,
        name: idea.name,
        field_values: idea.fieldValues,
        context_data: { nodes: [] },
      });
    }
    summary.push(`Created ${ideas.length} ideas`);

    // ── 5. Tasks ──
    const tasks = [
      { name: 'Finalize pricing by Friday', fieldValues: { status: 'todo', priority: 'high', origin: 'project', projectName: 'Product Launch', category: 'Strategy', dueDate: '2026-02-14' } },
      { name: 'Send deck to investors', fieldValues: { status: 'todo', priority: 'high', origin: 'global', projectName: '', category: 'Fundraising', dueDate: '2026-02-13' } },
      { name: 'Schedule design review', fieldValues: { status: 'in-progress', priority: 'medium', origin: 'project', projectName: 'Product Launch', category: 'Design', dueDate: '2026-02-15' } },
      { name: 'Research competitor pricing', fieldValues: { status: 'todo', priority: 'medium', origin: 'project', projectName: 'Marketing', category: 'Research', dueDate: '2026-02-18' } },
      { name: 'Write blog post about RAG', fieldValues: { status: 'in-progress', priority: 'low', origin: 'project', projectName: 'AI Platform', category: 'Content', dueDate: '2026-02-20' } },
      { name: 'Review agent test results', fieldValues: { status: 'done', priority: 'high', origin: 'project', projectName: 'AI Platform', category: 'Engineering', dueDate: '2026-02-10' } },
      { name: 'Set up analytics dashboard', fieldValues: { status: 'todo', priority: 'medium', origin: 'global', projectName: '', category: 'Engineering', dueDate: '2026-02-17' } },
      { name: 'Prepare demo for partners', fieldValues: { status: 'todo', priority: 'high', origin: 'project', projectName: 'Product Launch', category: 'Sales', dueDate: '2026-02-12' } },
    ];

    for (const task of tasks) {
      const id = generateId();
      await db.from('items').insert({
        id,
        user_id: userId,
        object_id: tasksObjectId,
        name: task.name,
        field_values: task.fieldValues,
        context_data: { nodes: [] },
      });
    }
    summary.push(`Created ${tasks.length} tasks`);

    // ── 6. Knowledge ──
    const knowledgeIds: Record<string, string> = {};
    const knowledge = [
      { name: 'Product Launch Decisions', fieldValues: { folder: 'Meetings', origin: 'project', projectName: 'Product Launch' } },
      { name: 'Pricing Strategy Notes', fieldValues: { folder: 'Strategy', origin: 'project', projectName: 'Product Launch' } },
      { name: 'RAG Architecture Overview', fieldValues: { folder: 'Technical', origin: 'project', projectName: 'AI Platform' } },
      { name: 'GPT-5 Key Findings', fieldValues: { folder: 'Research', origin: 'global', projectName: '' } },
      { name: 'Marketing Campaign Brief', fieldValues: { folder: 'Campaigns', origin: 'project', projectName: 'Marketing' } },
      { name: 'AI Agent Design Patterns', fieldValues: { folder: 'Technical', origin: 'global', projectName: '' } },
    ];

    for (const doc of knowledge) {
      const id = generateId();
      knowledgeIds[doc.name] = id;
      await db.from('items').insert({
        id,
        user_id: userId,
        object_id: knowledgeObjectId,
        name: doc.name,
        field_values: doc.fieldValues,
        context_data: { nodes: [] },
      });
    }
    summary.push(`Created ${knowledge.length} knowledge docs`);

    // ── 7. Markdown Content (all items) ──
    const markdownEntries = [
      // ── Ideas ──
      {
        id: ideaIds['Meeting: Product Launch Kickoff'],
        content: `# Product Launch Kickoff — Meeting Notes

**Date:** Feb 10, 2026
**Attendees:** Ryosuke, Design Lead, Engineering Lead, Marketing

## Key Decisions

1. **Launch date set for March 15** — firm deadline, no slipping
2. **Pricing model: Freemium** — free tier with 50 routing rules/month, Pro at $29/mo
3. **Priority features for launch:**
   - Routing engine (core)
   - Knowledge base auto-organization
   - Task extraction from meetings
   - Slack integration (MVP)

## Action Items

- Finalize pricing page design by Feb 14
- Send updated deck to investor pipeline by Feb 13
- Schedule design review for routing UI by Feb 15

## Open Questions

- Should we launch with mobile or web-only?
- Team plan pricing — per-seat or flat?
`,
      },
      {
        id: ideaIds['AI News: GPT-5 Multimodal Release'],
        content: `# GPT-5 Multimodal Release — Key Takeaways

**Source:** OpenAI Blog + X/Twitter threads
**Date captured:** Feb 9, 2026

## What's New

- **Native multimodal** — text, image, audio, video in a single model
- **1M token context window** — up from 128K
- **Real-time streaming** — sub-200ms first-token latency
- **Tool use improvements** — parallel function calling, structured outputs

## Relevance to Us

### Direct impact
- Our routing engine could leverage GPT-5's improved tool-use for more reliable action extraction
- 1M context means we can process entire meeting transcripts without chunking
- Multimodal opens up voice-note processing and whiteboard capture

### Competitive landscape
- Competitors using GPT-4 will need to migrate — we can get ahead by integrating early
- Cost likely 2-3x GPT-4 at launch, but context window efficiency may offset

## Next Steps

- [ ] Request API access through enterprise waitlist
- [ ] Benchmark against our current GPT-4o pipeline
- [ ] Estimate cost impact on per-user economics
`,
      },
      {
        id: ideaIds['Shower Idea: Voice-first Knowledge Capture'],
        content: `# Voice-first Knowledge Capture

## The Insight

Most valuable thoughts happen away from the keyboard — in the shower, on walks, during commutes. Current capture methods (typing into notes app) create friction that kills ideas.

## Concept

A **voice-first capture flow** that:
1. User speaks naturally ("Hey, I just realized we should price by routing rules, not seats")
2. AI transcribes + classifies in real-time
3. Auto-routes to correct project/knowledge base
4. Extracts actionable items and creates tasks
5. Links to related existing knowledge

## Technical Feasibility

- **Whisper V3** for transcription (real-time streaming available)
- **Our routing engine** handles classification
- **Structured extraction** via LLM for tasks/decisions/insights
- Mobile app needed for always-on capture

## Revenue Angle

Premium feature — voice capture + auto-routing could justify Pro tier alone. "Never lose a thought again."

## Open Questions

- Offline mode needed? (subway, airplane)
- Privacy concerns with always-on mic?
- How to handle ambiguous routing?
`,
      },
      {
        id: ideaIds['Research Paper: RAG vs Fine-tuning'],
        content: `# RAG vs Fine-tuning — Research Summary

**Paper:** "Retrieval-Augmented Generation vs Fine-Tuning: A Comprehensive Comparison" (2026)
**Authors:** Chen et al., Stanford HAI

## Key Findings

### When RAG Wins
- **Dynamic knowledge** — information changes frequently
- **Source attribution** — need to cite where answers come from
- **Multi-domain** — single model serves diverse knowledge bases
- **Cost efficiency** — no retraining needed for updates

### When Fine-tuning Wins
- **Style/tone** — consistent output format
- **Domain jargon** — specialized vocabulary
- **Latency sensitive** — no retrieval step overhead
- **Offline** — no vector DB dependency

### Hybrid Approach (Recommended)
- Fine-tune base model for **style** (output format, tone)
- Use RAG for **knowledge** (facts, documents, user data)
- The paper shows 23% improvement over either approach alone

## Implications for Our Product

We're already on the right track with RAG for knowledge retrieval. Should consider:
1. Light fine-tuning for consistent routing format
2. RAG for all user knowledge and documents
3. Hybrid for the AI chat assistant (style + knowledge)

## Citation

\`\`\`
Chen, L., et al. (2026). Retrieval-Augmented Generation vs Fine-Tuning:
A Comprehensive Comparison. Stanford HAI Technical Report.
\`\`\`
`,
      },
      {
        id: ideaIds['X Post: Thread on AI Agent Workflows'],
        content: `# AI Agent Workflows — Thread Summary

**Author:** @karpathy
**Date:** Feb 8, 2026
**Engagement:** 12K likes, 3.2K retweets

## Thread Summary

### Core Thesis
"The future of AI applications isn't chat — it's **agents with workflows**. The best products will orchestrate multiple AI calls into reliable pipelines."

### Key Points

1. **Single-call AI is a toy** — real products need multi-step reasoning
2. **Tool use > raw intelligence** — a GPT-3.5 with tools beats GPT-4 without
3. **Deterministic scaffolding** — use code for control flow, AI for decisions
4. **Error recovery** — agents need retry logic and fallback paths
5. **Human-in-the-loop** — critical decisions should surface for review

### Recommended Stack
- **LangGraph** for workflow orchestration
- **Structured outputs** for reliable tool calling
- **Streaming** for real-time feedback
- **Observability** (LangSmith/Helicone) for debugging

## How This Applies to Us

Our routing engine IS an agent workflow:
- Input capture → Classification → Routing → Extraction → Storage

We should lean into the "agent workflow" framing in marketing. It's a hot narrative.

## Quotes Worth Saving

> "The best AI products feel like having a smart intern who never forgets and never sleeps."

> "Don't build chatbots. Build workflows that happen to use chat as an interface."
`,
      },
      // ── Knowledge Docs ──
      {
        id: knowledgeIds['Product Launch Decisions'],
        content: `# Product Launch — Decision Log

## Pricing (Feb 10)
- **Free tier:** 50 routing rules/month, 100MB knowledge storage
- **Pro ($29/mo):** Unlimited routing, 10GB storage, priority AI processing
- **Team ($19/seat/mo):** Everything in Pro + shared workspaces, admin controls

## Launch Strategy (Feb 10)
- Web-first launch on March 15
- Mobile app in Q2 follow-up
- Product Hunt launch day 1
- Twitter/X content campaign starts Feb 20

## Technical Decisions
- RAG over fine-tuning for knowledge retrieval
- LangGraph for routing pipeline orchestration
- Supabase for real-time sync + auth

## Design Decisions (Feb 11)
- **Minimal chrome** — content-first UI, sidebars collapse
- **Dark mode** — deferred to v1.1
- **Mobile responsive** — table views stack vertically on small screens

## Integration Priorities
1. Slack (launch)
2. Notion import (week 2)
3. Google Calendar (week 3)
4. Email capture (v1.1)
`,
      },
      {
        id: knowledgeIds['Pricing Strategy Notes'],
        content: `# Pricing Strategy Notes

## Competitive Analysis

| Product | Free Tier | Pro | Team |
|---------|-----------|-----|------|
| Notion | Unlimited pages | $10/mo | $18/seat |
| Obsidian | Free (local) | $8/mo (sync) | $4/user |
| Mem.ai | 100 items | $15/mo | $10/seat |
| **Contextory** | **50 rules/100MB** | **$29/mo** | **$19/seat** |

## Pricing Rationale

### Why $29/mo for Pro
- Higher than Notion ($10) but we offer **AI-powered routing** — fundamentally different value prop
- Lower than dedicated AI tools (Jasper $49, Copy.ai $36)
- Sweet spot for indie hackers and small teams who value automation
- 50 free routing rules lets users experience the core value before paying

### Unit Economics
- **AI cost per user:** ~$2.50/mo (GPT-4o, avg 500 routing calls)
- **Infrastructure:** ~$0.80/mo (Supabase, Vercel)
- **Gross margin at $29:** ~88%
- **Break-even:** ~2,000 paid users

### Growth Levers
1. Free tier → Pro conversion (target 8% within 60 days)
2. Pro → Team expansion (target 15% upgrade within 90 days)
3. Usage-based overage for high-volume users ($0.01/routing call above limit)

## A/B Test Plan
- Test $24 vs $29 vs $34 Pro pricing
- Test 30 vs 50 vs 100 free routing rules
- Measure: trial-to-paid conversion, 30-day retention, MRR
`,
      },
      {
        id: knowledgeIds['RAG Architecture Overview'],
        content: `# RAG Architecture Overview

## Design Principles

1. **Chunk size:** 512 tokens with 50-token overlap
2. **Embedding model:** text-embedding-3-large (3072 dimensions)
3. **Vector store:** Supabase pgvector extension
4. **Retrieval:** Hybrid search (semantic + keyword BM25)

## Pipeline

\`\`\`
User Input --> Tag Detection --> Context Retrieval --> LLM Processing --> Output Routing
                                       |
                            Knowledge Base (pgvector)
                            Web Search (Tavily API)
\`\`\`

## Performance Benchmarks

| Metric | Value |
|--------|-------|
| Retrieval latency (p50) | 120ms |
| Retrieval latency (p99) | 450ms |
| Relevance score (avg) | 0.87 |
| Context window usage | ~4k tokens |
| Embedding throughput | 1,200 docs/min |

## Chunking Strategy

### Current Approach
- Fixed-size chunks (512 tokens) with overlap
- Metadata preserved: source document, section headers, timestamps

### Planned Improvements
- **Semantic chunking** — split on topic boundaries, not token count
- **Hierarchical indexing** — document summary + section summaries + chunks
- **Multi-vector retrieval** — embed both chunk content and hypothetical questions

## Embedding Pipeline

\`\`\`
Document --> Preprocessor --> Chunker --> Embedder --> pgvector
                |                           |
          (clean HTML,             (text-embedding-3-large,
           extract text,            batch size: 100,
           normalize)               rate limit: 3000 RPM)
\`\`\`

## Re-ranking (Planned)

After initial retrieval (top-20), apply **Cohere Rerank** to select top-5:
- Reduces hallucination by filtering marginally relevant chunks
- Adds ~80ms latency but improves answer quality by 15%

## Next Steps

- Implement re-ranking with Cohere Rerank
- Add citation tracking (source -> output mapping)
- Test multi-hop retrieval for complex queries
- Evaluate ColBERT for faster retrieval at scale
`,
      },
      {
        id: knowledgeIds['GPT-5 Key Findings'],
        content: `# GPT-5 Key Findings

**Last updated:** Feb 9, 2026

## Capability Summary

| Capability | GPT-4o | GPT-5 | Delta |
|-----------|--------|-------|-------|
| Context window | 128K | 1M | 8x |
| First-token latency | 400ms | 180ms | 2.2x faster |
| Tool use reliability | 87% | 96% | +9pp |
| Multimodal | Text+Image | Text+Image+Audio+Video | +2 modalities |
| Structured output | Good | Near-perfect | Significant |
| Cost (1M tokens) | $5 | ~$12 | 2.4x |

## What This Means for Contextory

### Immediate Opportunities
1. **Meeting transcription** — process 4-hour meetings in single context window
2. **Reliable routing** — 96% tool use means fewer misrouted items
3. **Voice capture** — native audio understanding without separate Whisper step
4. **Image extraction** — whiteboard photos -> structured knowledge

### Cost Considerations
- 2.4x cost increase per token, but:
  - Fewer retries needed (better reliability)
  - Single call replaces multi-step pipelines
  - Net impact: estimated +30% cost per user

### Migration Plan
1. **Week 1:** Benchmark GPT-5 against GPT-4o on our routing test suite
2. **Week 2:** A/B test with 10% of Pro users
3. **Week 3:** Full rollout if quality metrics improve
4. **Ongoing:** Monitor cost per user, adjust pricing if needed

## Competitive Intelligence

- Most competitors still on GPT-4 or GPT-4o
- Early GPT-5 adoption = 2-3 month advantage
- Focus marketing on "powered by GPT-5" once rolled out

## Raw Notes from Announcement

- Sam Altman: "GPT-5 is our most reliable model ever"
- System prompt adherence significantly improved
- JSON mode now supports complex nested schemas
- Batch API discount: 50% off for async workloads
`,
      },
      {
        id: knowledgeIds['Marketing Campaign Brief'],
        content: `# Marketing Campaign Brief

**Campaign:** Contextory Launch
**Timeline:** Feb 20 — March 15, 2026
**Budget:** $5,000

## Target Audience

### Primary: Indie Hackers & Solo Founders
- Age 25-40, tech-savvy
- Drowning in information from multiple sources
- Value automation and efficiency
- Active on Twitter/X, Hacker News, Product Hunt

### Secondary: Small Dev Teams (2-10)
- Need shared knowledge base
- Currently using Notion + scattered bookmarks
- Pain point: knowledge silos between team members

## Key Messages

1. **"Your brain's routing engine"** — automatically organize everything you capture
2. **"From chaos to clarity"** — turn meeting notes, links, and ideas into structured knowledge
3. **"Think less about organizing, more about creating"** — AI handles the filing

## Channel Strategy

### Pre-launch (Feb 20 — March 14)
| Channel | Action | Budget |
|---------|--------|--------|
| Twitter/X | Daily thread on knowledge management | $0 |
| Blog | 4 posts on AI-powered productivity | $0 |
| Email | Waitlist nurture sequence (5 emails) | $200 (Resend) |
| Hacker News | "Show HN" draft ready | $0 |

### Launch Day (March 15)
| Channel | Action | Budget |
|---------|--------|--------|
| Product Hunt | Launch at 12:01 AM PT | $0 |
| Twitter/X | Launch thread + influencer outreach | $1,000 (sponsored posts) |
| Hacker News | "Launch HN" post | $0 |
| Email | Waitlist launch blast | $0 |
| Reddit | r/SideProject, r/startups, r/productivity | $0 |

### Post-launch (March 16 — 31)
| Channel | Action | Budget |
|---------|--------|--------|
| Retargeting | Facebook/Google ads to site visitors | $2,500 |
| Content | Case studies from beta users | $300 (writer) |
| Partnerships | Productivity YouTuber collab | $1,000 |

## Success Metrics

| Metric | Target |
|--------|--------|
| Waitlist signups (pre-launch) | 2,000 |
| Launch day signups | 500 |
| Week 1 active users | 1,000 |
| Product Hunt upvotes | Top 5 |
| Trial-to-paid (30 day) | 8% |

## Creative Assets Needed

- [ ] Landing page hero video (30s demo)
- [ ] Product Hunt thumbnail + gallery (5 images)
- [ ] Twitter/X header + launch thread visuals
- [ ] Blog post hero images (4)
- [ ] Email template design
`,
      },
      {
        id: knowledgeIds['AI Agent Design Patterns'],
        content: `# AI Agent Design Patterns

## Overview

A collection of proven patterns for building reliable AI agent systems. Compiled from production experience and research papers.

## Pattern 1: Router Agent

**Use case:** Classify input and delegate to specialized handlers

\`\`\`
Input --> Router Agent --> Handler A (meetings)
                      --> Handler B (research)
                      --> Handler C (tasks)
                      --> Handler D (general)
\`\`\`

**Key principles:**
- Router should be fast and cheap (GPT-3.5 or rule-based)
- Each handler is specialized (fine-tuned or prompted)
- Fallback to general handler on low confidence

**Our implementation:** This IS our routing engine core.

## Pattern 2: Chain-of-Thought Extraction

**Use case:** Extract structured data from unstructured text

\`\`\`
Raw Text --> Step 1: Identify entities
         --> Step 2: Classify relationships
         --> Step 3: Validate with schema
         --> Step 4: Output structured JSON
\`\`\`

**Key principles:**
- Multi-step beats single-call for complex extraction
- Each step should have a clear, testable output
- Schema validation catches hallucinated fields

## Pattern 3: Human-in-the-Loop Review

**Use case:** High-stakes decisions need human verification

\`\`\`
AI Decision --> Confidence Check --> High: Auto-execute
                                 --> Medium: Queue for review
                                 --> Low: Flag + suggest alternatives
\`\`\`

**Threshold guidelines:**
- Auto-execute above 95% confidence
- Queue for review between 70-95%
- Flag below 70%

## Pattern 4: Memory-Augmented Agent

**Use case:** Agent needs context from previous interactions

\`\`\`
User Input + Short-term Memory (last 5 turns)
           + Long-term Memory (RAG from history)
           + Working Memory (current task state)
           --> Agent Decision
\`\`\`

**Implementation notes:**
- Short-term: conversation buffer
- Long-term: vector search over past interactions
- Working: structured state object (JSON)

## Pattern 5: Parallel Tool Execution

**Use case:** Agent needs data from multiple sources simultaneously

\`\`\`
Query --> Planner --> Tool A (web search)    --|
                  --> Tool B (database)      --|--> Aggregator --> Response
                  --> Tool C (calculation)   --|
\`\`\`

**Benefits:**
- 3x faster than sequential execution
- Aggregator can cross-reference results
- Partial results OK if some tools fail

## Anti-Patterns

### 1. Mega-Prompt
Stuffing everything into one prompt. Fragile and hard to debug.

### 2. Unbounded Loops
Agent retrying forever. Always set max iterations.

### 3. Ignoring Latency
Users expect <2s response. Multi-agent chains can easily hit 10s+. Stream intermediate results.

### 4. No Observability
If you can't trace why the agent made a decision, you can't fix it. Log every step.
`,
      },
    ];

    for (const entry of markdownEntries) {
      if (!entry.id) continue;
      await db.from('markdown_content').upsert({
        id: entry.id,
        user_id: userId,
        type: 'items',
        content: entry.content,
      });
    }
    summary.push(`Created ${markdownEntries.filter(e => e.id).length} markdown documents`);

    // ── 8. Routing Rules (try/catch — table may not exist) ──
    try {
      const routingRuleIds = [generateId(), generateId(), generateId()];
      const routingRules = [
        {
          id: routingRuleIds[0],
          name: 'Meeting Processor',
          tag: '#meeting',
          description: 'Extract action items and decisions from meeting notes, then route to tasks and knowledge base',
          output_target: 'both',
          status: 'active',
          scope: 'global',
          pipeline: [
            { step: 'extract', label: 'Extract key decisions and action items' },
            { step: 'classify', label: 'Classify by urgency and topic' },
            { step: 'route', label: 'Route to Tasks (actions) + Knowledge (decisions)' },
            { step: 'notify', label: 'Send summary to Slack channel' },
          ],
        },
        {
          id: routingRuleIds[1],
          name: 'Research Router',
          tag: '#research',
          description: 'Route research findings to relevant knowledge bases with automatic tagging and cross-referencing',
          output_target: 'knowledge',
          status: 'active',
          scope: 'global',
          pipeline: [
            { step: 'summarize', label: 'Generate executive summary' },
            { step: 'tag', label: 'Auto-tag with topic taxonomy' },
            { step: 'crossref', label: 'Cross-reference with existing knowledge' },
            { step: 'store', label: 'Store in Knowledge Base' },
          ],
        },
        {
          id: routingRuleIds[2],
          name: 'AI News Digest',
          tag: '#ai',
          description: 'Summarize AI news and route insights to projects with relevance scoring',
          output_target: 'knowledge',
          status: 'standby',
          scope: 'global',
          pipeline: [
            { step: 'ingest', label: 'Fetch and parse source content' },
            { step: 'score', label: 'Score relevance to active projects' },
            { step: 'digest', label: 'Generate condensed digest' },
          ],
        },
      ];

      for (const rule of routingRules) {
        await db.from('routing_rules').insert({
          user_id: userId,
          ...rule,
        });
      }
      summary.push(`Created ${routingRules.length} routing rules`);

      // Routing Logs — sample activity
      const now = new Date();
      const routingLogs = [
        { routing_rule_id: routingRuleIds[0], source_item_id: 'Meeting Notes — Feb 10', output_item_ids: ['task-1', 'task-2'], target: 'tasks', status: 'completed', created_at: new Date(now.getTime() - 15 * 60000).toISOString() },
        { routing_rule_id: routingRuleIds[0], source_item_id: 'Product Standup Recap', output_item_ids: ['doc-pricing'], target: 'knowledge', status: 'completed', created_at: new Date(now.getTime() - 45 * 60000).toISOString() },
        { routing_rule_id: routingRuleIds[0], source_item_id: 'Design Review Notes', output_item_ids: [], target: 'both', status: 'processing', created_at: new Date(now.getTime() - 3 * 60000).toISOString() },
        { routing_rule_id: routingRuleIds[1], source_item_id: 'RAG vs Fine-tuning Paper', output_item_ids: ['kb-rag-summary'], target: 'knowledge', status: 'completed', created_at: new Date(now.getTime() - 2 * 3600000).toISOString() },
        { routing_rule_id: routingRuleIds[1], source_item_id: 'Hybrid Retrieval Benchmark', output_item_ids: ['kb-benchmark'], target: 'knowledge', status: 'completed', created_at: new Date(now.getTime() - 5 * 3600000).toISOString() },
        { routing_rule_id: routingRuleIds[1], source_item_id: 'ColBERT v3 Release Notes', output_item_ids: [], target: 'knowledge', status: 'failed', created_at: new Date(now.getTime() - 8 * 3600000).toISOString() },
      ];

      for (const log of routingLogs) {
        await db.from('routing_logs').insert({
          id: generateId(),
          user_id: userId,
          ...log,
        });
      }
      summary.push(`Created ${routingLogs.length} routing logs`);
    } catch {
      summary.push('Skipped routing rules/logs (table not found — run supabase db push first)');
    }

    return NextResponse.json({
      success: true,
      message: 'Sample data seeded successfully',
      summary,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ success: false, error: `Seed failed: ${message}` }, { status: 500 });
  }
}
