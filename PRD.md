## 1. Full PRD – **Lumi: AI Life & Work Companion**

### 1.1. Product Overview

**Lumi** is a multi-persona AI companion for modern knowledge workers and founders.
From a single interface, Lumi can switch between three “personas”:

1. **Lumi Lead** – Engineering/Startup Lead assistant
2. **Lumi Care** – Voice-based emotional & light health support
3. **Lumi Shop** – Agentic shopping assistant (gifts, deals, outfits)

All three personas share a **unified memory & identity layer** built on Raindrop Smart Components, and leverage Vultr for compute/storage plus Cerebras for ultra-low-latency inference. Voice is powered by ElevenLabs.

### 1.2. Target Users

* Startup founders, engineering leads, and tech managers (Lumi Lead)
* Busy professionals needing lightweight emotional support and guidance (Lumi Care)
* Everyday users and solopreneurs wanting “done-for-you” gift/shopping assistance (Lumi Shop)

### 1.3. Tracks / Prize Mapping

* **Best Small Startup Agents** → Lumi Lead
* **Best Voice Agent (ElevenLabs)** → Lumi Care
* **Best Agentic Shopping Experience** → Lumi Shop
* **Best AI Solution for Public Good** → Care (mental health / confidence / guidance angle)
* **Best AI App by a Solopreneur** → you can honestly say you built core logic solo
* **Best Ultra-Low Latency (Cerebras)** → real-time emotional reflection + triage + shopping + work

---

### 2. Goals & Non-Goals

#### 2.1. Goals

* Deliver a **single app** where users can:

  * Switch between personas with one click/tap
  * Get **clear, useful, and fast** responses
  * See **persistent progress** (team health, emotional trends, shopping history)
* Showcase **deep use** of:

  * Raindrop SmartComponents (SmartMemory, SmartSQL, SmartBuckets, SmartInference)
  * Vultr services (compute, DB, or storage)
  * Cerebras inference (low-latency paths)
  * ElevenLabs voice (Lumi Care + optionally Lumi Shop)

#### 2.2. Non-goals (for v1)

* No full medical diagnosis or emergency handling (only **“not medical advice” guidance**).
* No complex multi-tenant RBAC; v1 can be single-user or simple “workspace”.
* No full real-time webhooks from GitHub/Jira – v1 uses manual imports / simple integrations.
* No production-grade negotiation with real merchants; we simulate or use public APIs.

---

### 3. Personas & Use Cases

#### 3.1. Lumi Lead – Engineering/Startup Lead Assistant

**Key use cases:**

* **Daily Briefing**
  “What happened yesterday with my team?”
  → Summary of PRs, tasks, incidents, risk.

* **PR Risk Review**
  Upload/export PR JSON or paste link → Lumi flags risky PRs, suggests comments.

* **1:1 Prep**
  Pick team member → Lumi gives:

  * Recent contributions
  * Themes (ownership, speed, quality)
  * Suggested coaching questions

* **Sprint Outlook**
  Uses basic metrics in SmartSQL to forecast:

  * Velocity
  * Risk of rollover
  * Overloaded people

#### 3.2. Lumi Care – Voice Emotional & Light Health Companion

**Key use cases:**

* **Future-You Reflection**
  User speaks about stress or decision → Lumi (voice) responds as wiser “Future You.”

* **Mood Tracking**
  Each session tagged with mood/emotional tone → timeline in dashboard.

* **Light Symptom Check** (optional, scoped)
  “I’ve had a headache for 3 days” → Provide structured questions + “seek doctor” suggestion if needed.

#### 3.3. Lumi Shop – Agentic Shopping Assistant

**Key use cases:**

* **Gift Finder**
  “Gift for my sister, 28, loves reading, budget $50” → list + reasoning + link.

* **Outfit Builder**
  “Office capsule wardrobe for Ho Chi Minh climate, budget $300” → recommended items.

* **Price Scout**
  For a given product → compares across sources (mock/simple for hackathon) and returns “best” pick.

---

### 4. Core Feature List (MVP)

#### 4.1. Common Features

* **Authentication**: Basic login (email+password or WorkOS/OAuth if time).
* **Persona Switcher**: Top-level UI toggle between Lead, Care, Shop.
* **Unified Profile** (SmartMemory): Name, role, preferences, goals.

#### 4.2. Lumi Lead Features

1. Upload PR data (JSON/text diff) → get:

   * Summary
   * Risk score
   * Suggested review comments

2. Daily Briefing:

   * “Generate my daily briefing” → Lumi pulls from SmartSQL (last 24h items).

3. 1:1 Prep:

   * Select team member → summarise contributions + suggestions.

#### 4.3. Lumi Care Features

1. Voice Session:

   * Press mic → speak.
   * Lumi transcribes, processes emotions, responds via ElevenLabs.
   * Store session metadata in SmartSQL and key summaries in SmartMemory.

2. Mood Timeline:

   * Chart based on emotional labels (e.g., calm, anxious, hopeful).

3. Reflection Cards:

   * After session → one short “Future You” card.

#### 4.4. Lumi Shop Features

1. Natural Language Shopping Request:

   * “Find gift for X” → structured profile (persona, age, budget, style).

2. Product Suggestion:

   * Use simple product data (local JSON or public APIs) via Vultr compute.
   * Store suggestions in SmartBuckets or SmartSQL.

3. History:

   * View past shopping conversations / decisions.

---

### 5. Functional Requirements

* **F1:** User can create an account, log in, and have persistent profile.
* **F2:** User can switch between the three personas in one interface.
* **F3:** Each persona uses the shared SmartMemory but has its **own scoped memory**.
* **F4:** Voice input and voice output (Lumi Care at minimum).
* **F5:** At least one flow uses Cerebras as inference provider.
* **F6:** At least one flow uses Vultr for compute/DB/storage.
* **F7:** App is deployed and stable, with a public URL.



---

# **“Lumi”—Your AI Life & Work Companion (Voice + Health + Leadership + Shopping)**

*One agent, three personas, four tracks, one codebase.*

Lumi is a **multi-persona AI agent** that adapts to your life:

* **Lumi Lead** — engineering manager assistant
* **Lumi Care** — voice-based health & emotional support
* **Lumi Shop** — personal shopper with negotiation
* **Lumi Vault** — your long-term SmartMemory identity

You can position it as:
**“Your life OS powered by Raindrop + Cerebras + Vultr + ElevenLabs.”**

# 🌟 PRODUCT OVERVIEW (Combined App)

## **Persona 1 — Lumi Lead (Work)**

A founder/engineering lead assistant that:

* Reads PRs → gives risk score
* Summarizes Slack-style logs
* Gives sprint prediction
* Generates 1:1 agendas
* Summarizes incidents
* Suggests growth coaching

Uses: SmartSQL, SmartMemory, SmartInference, Vultr DB

---

## **Persona 2 — Lumi Care (Life + Health)**

A gentle voice therapist + symptom checker.

Capabilities:

* Future-you voice advice
* Stress reflection
* Symptom triage
* Medicine lookup
* Emotional wellness report
* Family care mode

Uses: ElevenLabs, SmartMemory for long-term profile

---

## **Persona 3 — Lumi Shop (Lifestyle)**

A smart voice-personal shopper:

* “I need a gift for my father, 55, likes whiskey, under $100.”
* “Find me the cheapest mechanical keyboard.”
* “Negotiate with stores for this shoe.”
* “Build my wardrobe for Vietnam winter.”

Uses: Vultr GPU search / compute
SmartBuckets for product catalogs
Stripe integration

---

# 🎤 Voice UX (All in One)

User speaks:

**“Lumi, switch to Lead mode: summarize my PRs.”**
**“Lumi, switch to Care mode: I feel anxious today.”**
**“Lumi, switch to Shop mode: find winter outfits under $80.”**

ElevenLabs replies in different personas.

---