### 6. Non-functional Requirements

* **Performance:**

  * Target < 1.5s response for text-only flows.
  * Target < 500ms LLM response path on Cerebras for “fast reflex” (e.g., emotional label).

* **Security:**

  * Do not store raw medical/emotional texts in logs without consent.
  * Anonymise demo content.

* **Reliability:**

  * Handle API failure gracefully with friendly fallback messages.

---

### 7. Tech Stack

* **Frontend:** Next.js / React, Tailwind
* **Backend / AI:** Raindrop MCP Server (Node/TS)
* **Smart Components:** SmartMemory, SmartSQL, SmartBuckets, SmartInference
* **Infra:**

  * Raindrop for orchestration/deployment
  * Vultr (compute/DB/storage)
  * Cerebras for inference
  * ElevenLabs for voice

---

### 8. Data Model (High-Level)

**Tables (SmartSQL / Vultr DB):**

* `users` – id, email, name, role
* `work_events` – id, user_id, type (pr, incident, meeting), payload, timestamp
* `care_sessions` – id, user_id, transcript, emotion_label, summary, timestamp
* `mood_daily` – id, user_id, date, mood_score, mood_label
* `shopping_requests` – id, user_id, query, persona_json, created_at
* `shopping_suggestions` – id, request_id, product_name, url, price, metadata_json

---

## 2. Smart Component Configuration (Template)

Below is a **conceptual config** you can adapt to Raindrop’s actual syntax.

```jsonc
{
  "smartBuckets": [
    {
      "name": "lumi-pr-bucket",
      "description": "Stores PR diffs, logs, and incident files for Lumi Lead.",
      "allowedFileTypes": ["text/plain", "application/json", "text/x-diff"]
    },
    {
      "name": "lumi-care-bucket",
      "description": "Stores optional voice transcripts, reflection exports, and anonymized notes.",
      "allowedFileTypes": ["application/json", "text/plain"]
    },
    {
      "name": "lumi-shop-bucket",
      "description": "Stores product catalog snapshots or cached search results.",
      "allowedFileTypes": ["application/json"]
    }
  ],
  "smartSQL": {
    "schemas": [
      {
        "name": "lumi_core",
        "tables": [
          {
            "name": "users",
            "columns": [
              "id UUID PRIMARY KEY",
              "email TEXT UNIQUE",
              "name TEXT",
              "role TEXT",
              "created_at TIMESTAMP",
              "updated_at TIMESTAMP"
            ]
          },
          {
            "name": "work_events",
            "columns": [
              "id UUID PRIMARY KEY",
              "user_id UUID",
              "event_type TEXT", // 'pr', 'incident', 'meeting'
              "payload JSONB",
              "created_at TIMESTAMP"
            ]
          },
          {
            "name": "care_sessions",
            "columns": [
              "id UUID PRIMARY KEY",
              "user_id UUID",
              "transcript TEXT",
              "emotion_label TEXT",
              "summary TEXT",
              "created_at TIMESTAMP"
            ]
          },
          {
            "name": "mood_daily",
            "columns": [
              "id UUID PRIMARY KEY",
              "user_id UUID",
              "date DATE",
              "mood_label TEXT",
              "mood_score INT",
              "notes TEXT"
            ]
          },
          {
            "name": "shopping_requests",
            "columns": [
              "id UUID PRIMARY KEY",
              "user_id UUID",
              "query TEXT",
              "persona JSONB",
              "created_at TIMESTAMP"
            ]
          },
          {
            "name": "shopping_suggestions",
            "columns": [
              "id UUID PRIMARY KEY",
              "request_id UUID",
              "product_name TEXT",
              "product_url TEXT",
              "price NUMERIC",
              "currency TEXT",
              "metadata JSONB",
              "created_at TIMESTAMP"
            ]
          }
        ]
      }
    ]
  },
  "smartMemory": {
    "namespaces": [
      {
        "name": "user_profile",
        "description": "Long-term profile data for each user.",
        "keys": ["user_id", "work_style", "care_goals", "shopping_preferences"]
      },
      {
        "name": "lumi_lead",
        "description": "Memory for Lumi Lead about squads, patterns, and preferences.",
        "keys": ["user_id", "team_name", "code_review_style", "manager_values"]
      },
      {
        "name": "lumi_care",
        "description": "Memory for Lumi Care— emotional themes and recurring topics.",
        "keys": ["user_id", "long_term_themes", "coping_tools", "positive_memories"]
      },
      {
        "name": "lumi_shop",
        "description": "Memory for Lumi Shop— styles, disliked items, size, budget range.",
        "keys": ["user_id", "style_profile", "brands_liked", "price_sensitivity"]
      }
    ]
  },
  "smartInference": {
    "workflows": [
      {
        "name": "lumi_lead_briefing",
        "description": "Generates daily engineering briefing for a user.",
        "inputs": ["user_id", "time_window"],
        "uses": {
          "smartSQL": ["work_events"],
          "smartMemory": ["user_profile", "lumi_lead"]
        },
        "outputs": ["briefing_markdown"]
      },
      {
        "name": "lumi_care_session",
        "description": "Handles a single Lumi Care emotional reflection session.",
        "inputs": ["user_id", "transcript"],
        "uses": {
          "smartMemory": ["user_profile", "lumi_care"],
          "smartSQL": ["care_sessions", "mood_daily"]
        },
        "outputs": ["future_you_reply", "emotion_label", "mood_update"]
      },
      {
        "name": "lumi_shop_recommend",
        "description": "Produces shopping recommendations for a given query.",
        "inputs": ["user_id", "query"],
        "uses": {
          "smartSQL": ["shopping_requests", "shopping_suggestions"],
          "smartMemory": ["user_profile", "lumi_shop"],
          "smartBuckets": ["lumi-shop-bucket"]
        },
        "outputs": ["product_list_markdown"]
      }
    ]
  }
}
```

You’ll adapt this to Raindrop’s actual config format, but conceptually this is what you want.

---

## 3. MCP Server Starter Code (TypeScript Skeleton)

This is a **conceptual** Node/TypeScript setup for Raindrop MCP Server.
You’ll plug in their actual SDK imports according to docs.

```ts
// backend/mcp-server/src/index.ts

import { createServer } from "http";
// Pseudo-imports – replace with actual Raindrop MCP SDK imports
import {
  RaindropMCP,
  SmartSQLClient,
  SmartMemoryClient,
  SmartBucketsClient,
  SmartInferenceClient
} from "@raindrop-ai/mcp-sdk"; // adjust accordingly

// Initialize Smart Component clients
const smartSQL = new SmartSQLClient({ schema: "lumi_core" });
const smartMemory = new SmartMemoryClient();
const smartBuckets = new SmartBucketsClient();
const smartInference = new SmartInferenceClient();

const mcp = new RaindropMCP({
  name: "lumi-mcp-server",
  version: "0.1.0"
});

// ---------- Lumi Lead Handlers ----------

mcp.registerAction("lumi_lead.generateBriefing", async (ctx) => {
  const userId = ctx.input.userId;
  const timeWindowHours = ctx.input.timeWindowHours ?? 24;

  const since = new Date(Date.now() - timeWindowHours * 3600 * 1000);

  const events = await smartSQL.query(`
    SELECT * FROM work_events
    WHERE user_id = $1 AND created_at >= $2
    ORDER BY created_at DESC
  `, [userId, since]);

  const profile = await smartMemory.get("user_profile", { user_id: userId });

  const result = await smartInference.run("lumi_lead_briefing", {
    userProfile: profile,
    workEvents: events
  });

  return {
    briefingMarkdown: result.briefing_markdown
  };
});

mcp.registerAction("lumi_lead.analyzePR", async (ctx) => {
  const userId = ctx.input.userId;
  const prText = ctx.input.prText;

  // Optionally save to bucket
  await smartBuckets.putObject("lumi-pr-bucket", {
    key: `user-${userId}/pr-${Date.now()}.txt`,
    content: prText,
    contentType: "text/plain"
  });

  const result = await smartInference.run("lumi_lead_pr_analysis", {
    userId,
    prText
  });

  return {
    summary: result.summary,
    riskScore: result.risk_score,
    suggestions: result.suggestions
  };
});

// ---------- Lumi Care Handlers ----------

mcp.registerAction("lumi_care.session", async (ctx) => {
  const userId = ctx.input.userId;
  const transcript = ctx.input.transcript;

  const profile = await smartMemory.get("user_profile", { user_id: userId });
  const careMemory = await smartMemory.get("lumi_care", { user_id: userId });

  const result = await smartInference.run("lumi_care_session", {
    userId,
    transcript,
    profile,
    careMemory
  });

  // Persist session
  await smartSQL.execute(
    `INSERT INTO care_sessions (id, user_id, transcript, emotion_label, summary, created_at)
     VALUES (gen_random_uuid(), $1, $2, $3, $4, NOW())`,
    [userId, transcript, result.emotion_label, result.summary]
  );

  return {
    reply: result.future_you_reply,
    emotionLabel: result.emotion_label
  };
});

// ---------- Lumi Shop Handlers ----------

mcp.registerAction("lumi_shop.recommend", async (ctx) => {
  const userId = ctx.input.userId;
  const query = ctx.input.query;

  const profile = await smartMemory.get("lumi_shop", { user_id: userId });

  const result = await smartInference.run("lumi_shop_recommend", {
    userId,
    query,
    profile
  });

  // Save request + top suggestions
  const inserted = await smartSQL.query(
    `INSERT INTO shopping_requests (id, user_id, query, persona, created_at)
     VALUES (gen_random_uuid(), $1, $2, $3, NOW())
     RETURNING id`,
    [userId, query, profile]
  );

  const requestId = inserted[0].id;

  // Optionally save suggestions if result includes structured products
  if (Array.isArray(result.products)) {
    for (const p of result.products) {
      await smartSQL.execute(
        `INSERT INTO shopping_suggestions
         (id, request_id, product_name, product_url, price, currency, metadata, created_at)
         VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, NOW())`,
        [
          requestId,
          p.name,
          p.url ?? "",
          p.price ?? 0,
          p.currency ?? "USD",
          p.metadata ?? {}
        ]
      );
    }
  }

  return {
    markdown: result.product_list_markdown
  };
});

// ---------- HTTP Server Wrapper ----------

const server = createServer((req, res) => {
  mcp.handleHttp(req, res); // assuming SDK provides this
});

server.listen(process.env.PORT || 8080, () => {
  console.log("Lumi MCP server running on port", process.env.PORT || 8080);
});
```

You’ll adapt the exact SDK function names once you check Raindrop’s docs, but the flow + structure is ready.

---

# 🧠 Unified Raindrop Architecture

Your Raindrop Smart Components map beautifully:

### **SmartMemory → Personalization Layer**

Stores:

* User identity
* Work profile
* Health profile
* Shopping taste
* Emotional pattern timeline

### **SmartSQL → Analytics Layer**

For each persona:

* PR metrics
* Sprint logs
* Health logs
* Shopping history
* Price comparisons
* Negotiation logs

### **SmartBuckets → File Layer**

* PR diffs
* Incident logs
* Lab report images
* Shopping catalogs
* Voice session transcripts

### **SmartInference → Multi-agent Orchestration**

* Lumi Lead agent
* Lumi Care agent
* Lumi Shop agent

Each persona is a separate reasoning chain.

---

# ☁️ Vultr Integration (Multiple Ways)

To maximize track eligibility:

### **Vultr Compute**

* Run scraping jobs for shopping agent
* Run parallel PR risk models
* Run health triage sub-model
* Run image OCR for medicine labels

### **Vultr Object Storage**

* Large logs
* Catalog datasets
* Voice files
* Conversation histories

### **Vultr GPU**

* Running sentiment model
* Running medical classification
* Running PR anomaly detector

You can mention all three in DevPost.

---

# ⚡ Cerebras Integration

You’ll use Cerebras for **ultra-low-latency** tasks:

* Emotional tone detection (<30ms)
* PR structural analysis (<100ms)
* Symptom triage inference (<100ms)
* Price comparison reasoning (<200ms)

Perfect for the Cerebras track.

---

# 🎨 ASCII Architecture Diagram (Unified)

```
                   +-----------------------+
                   |   Client App (Web/Mobile) |
                   +------------+----------+
                                |
                                v
                     +----------+-----------+
                     |   Raindrop MCP API   |
                     +----------+-----------+
                                |
     --------------------------------------------------------------------
     |               |                   |                   |           |
     v               v                   v                   v           v
 SmartInference   SmartMemory         SmartSQL          SmartBuckets   Auth (WorkOS)
  (Agents)        (Profiles)          (Logs/DB)         (Files/Data)

     |                 |                    |                    |
     |                 v                    |                    v
     |           User Identity        Work/Health/Shop DB      Uploads
     |
     v
+---------------------------+        +------------------------------+
| VULTR Compute/GPU         |        | ElevenLabs TTS/STT           |
| - scraping                |<------>| Voice Persona Output         |
| - emotion model           |        +------------------------------+
| - price model             |
+---------------------------+

              +------------------------+
              | Cerebras Inference     |
              | - low-latency triage   |
              | - real-time emotion    |
              +------------------------+
```

---

# 📁 Combined Repo Structure

```
lumi/
│
├── frontend/
│   └── nextjs-app/
│       ├── pages/
│       ├── components/
│       ├── hooks/
│       └── utils/
│
├── backend/
│   ├── mcp-server/
│   │   ├── agents/
│   │   │   ├── lead/
│   │   │   ├── care/
│   │   │   └── shop/
│   │   ├── inference/
│   │   ├── memory/
│   │   ├── buckets/
│   │   └── sql/
│   └── package.json
│
├── data/
│   ├── medical_kb.sql
│   ├── product_catalog.json
│   ├── pr_samples/
│   └── emotional_model/
│
├── infra/
│   ├── raindrop.config.json
│   ├── vultr/
│   │   ├── gpu.tf
│   │   ├── compute.tf
│   │   └── storage.tf
│
└── docs/
    ├── PRD.md
    ├── ARCHITECTURE.md
    ├── DEMO_SCRIPT.md
    ├── TRACK_SUBMISSION.md
    └── SOCIAL_POSTS.md
```