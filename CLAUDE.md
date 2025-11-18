# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Lumi** is a multi-persona AI companion application targeting startup founders and modern knowledge workers. The project integrates multiple AI services and platforms to deliver three distinct personas:

1. **Lumi Lead** - Engineering/startup lead assistant for PR reviews, daily briefings, sprint planning, and 1:1 preparation
2. **Lumi Care** - Voice-based emotional support and light health guidance with mood tracking
3. **Lumi Shop** - Agentic shopping assistant for gifts, outfits, and price comparisons

## Tech Stack

- **Frontend**: Next.js/React with Tailwind CSS
- **Backend**: Raindrop MCP Server (Node/TypeScript)
- **Smart Components**: SmartMemory, SmartSQL, SmartBuckets, SmartInference (Raindrop AI)
- **Infrastructure**:
  - Raindrop for orchestration/deployment
  - Vultr (compute/DB/storage/GPU)
  - Cerebras for ultra-low-latency inference (<500ms targets)
  - ElevenLabs for voice synthesis/transcription

## Architecture

### Smart Components Architecture

The application leverages Raindrop's Smart Components as core architectural layers:

**SmartMemory (Personalization Layer)**
- User identity and profiles across all personas
- Work style preferences (Lumi Lead)
- Emotional patterns and coping tools (Lumi Care)
- Shopping preferences and style profiles (Lumi Shop)
- Organized in namespaces: `user_profile`, `lumi_lead`, `lumi_care`, `lumi_shop`

**SmartSQL (Analytics Layer)**
- Tables: `users`, `work_events`, `care_sessions`, `mood_daily`, `shopping_requests`, `shopping_suggestions`
- Stores time-series data for metrics, logs, and history
- Powers dashboards and trend analysis

**SmartBuckets (File Storage Layer)**
- `lumi-pr-bucket`: PR diffs, logs, incident files
- `lumi-care-bucket`: Voice transcripts, reflection exports
- `lumi-shop-bucket`: Product catalog snapshots, cached search results

**SmartInference (Multi-Agent Orchestration)**
- Separate reasoning chains for each persona
- Workflows: `lumi_lead_briefing`, `lumi_care_session`, `lumi_shop_recommend`
- Integrates with SmartMemory, SmartSQL, and SmartBuckets

### Backend Structure

The MCP server should follow this structure:
```
backend/mcp-server/
├── agents/
│   ├── lead/     # Lumi Lead persona logic
│   ├── care/     # Lumi Care persona logic
│   └── shop/     # Lumi Shop persona logic
├── inference/    # SmartInference integrations
├── memory/       # SmartMemory integrations
├── buckets/      # SmartBuckets integrations
└── sql/          # SmartSQL integrations
```

### Frontend Structure

```
frontend/nextjs-app/
├── pages/        # Next.js pages/routes
├── components/   # React components
├── hooks/        # Custom React hooks
└── utils/        # Utility functions
```

## Key Features by Persona

### Lumi Lead
- Upload PR data (JSON/text diff) → get summary, risk score, review suggestions
- Daily briefing from last 24h work events
- 1:1 prep with team member contributions and coaching suggestions
- Sprint velocity forecasting and risk analysis

### Lumi Care
- Voice sessions with ElevenLabs transcription/synthesis
- "Future You" reflection responses
- Emotional tone labeling and mood tracking
- Mood timeline visualization
- Session metadata stored in SmartSQL, summaries in SmartMemory

### Lumi Shop
- Natural language shopping requests
- Gift finder with persona/budget constraints
- Outfit builder for specific climates/occasions
- Price comparison across sources
- Shopping history and preferences

## Performance Targets

- **Text-only flows**: < 1.5s response time
- **Cerebras fast reflex**: < 500ms for emotional labeling, PR analysis, symptom triage
- **Voice latency**: Minimize through ElevenLabs streaming

## Security & Privacy

- Do not store raw medical/emotional texts in logs without consent
- Anonymize demo content
- Handle API failures gracefully with friendly fallback messages
- No full medical diagnosis or emergency handling (guidance only with "not medical advice" disclaimers)

## Data Model

Core tables in SmartSQL (`lumi_core` schema):

- `users`: id, email, name, role, timestamps
- `work_events`: id, user_id, event_type (pr/incident/meeting), payload (JSONB), timestamp
- `care_sessions`: id, user_id, transcript, emotion_label, summary, timestamp
- `mood_daily`: id, user_id, date, mood_label, mood_score, notes
- `shopping_requests`: id, user_id, query, persona (JSONB), timestamp
- `shopping_suggestions`: id, request_id, product_name, product_url, price, currency, metadata (JSONB), timestamp

## Integration Points

### Vultr Usage
- **Compute**: Scraping for shopping, PR risk models, health triage, OCR for medicine labels
- **Object Storage**: Large logs, catalog datasets, voice files, conversation histories
- **GPU**: Sentiment models, medical classification, PR anomaly detection

### Cerebras Usage
- Emotional tone detection (<30ms target)
- PR structural analysis (<100ms target)
- Symptom triage inference (<100ms target)
- Price comparison reasoning (<200ms target)

### ElevenLabs Usage
- Voice input transcription (Lumi Care primary, optional for Shop)
- Voice output synthesis with different persona characteristics
- Streaming for low-latency voice interactions

## Development Approach

This is a hackathon project targeting multiple prize tracks:
- Best Small Startup Agents (Lumi Lead)
- Best Voice Agent (Lumi Care)
- Best Agentic Shopping Experience (Lumi Shop)
- Best AI Solution for Public Good (Care persona)
- Best AI App by a Solopreneur
- Best Ultra-Low Latency (Cerebras integration)

Focus on demonstrating deep integration with sponsor technologies rather than production-scale features. V1 scope excludes:
- Full multi-tenant RBAC (simple single-user or workspace)
- Real-time GitHub/Jira webhooks (manual imports acceptable)
- Production merchant negotiations (simulations/public APIs)
- Complete medical diagnosis systems (guidance only)

## Persona Switching

The core UX centers on seamless persona switching:
- Single unified interface with mode toggle
- Voice command: "Lumi, switch to [Lead/Care/Shop] mode"
- All personas share unified SmartMemory for user identity
- Each persona has scoped memory for domain-specific context
