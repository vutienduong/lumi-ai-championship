# Lumi - AI Life & Work Companion

> **Your life OS powered by Raindrop + Cerebras + Vultr + ElevenLabs**

Lumi is a multi-persona AI companion that adapts to your life with three specialized personas:

- **Lumi Lead** — Engineering manager assistant
- **Lumi Care** — Voice-based health & emotional support
- **Lumi Shop** — Personal shopper with smart recommendations

## 🎯 Features

### Lumi Lead (Work)
- **PR Risk Analysis** - Analyze pull requests with risk scoring and review suggestions
- **Daily Briefings** - Automated summaries of team activity and sprint progress
- **1:1 Preparation** - Team member insights and coaching questions
- **Sprint Outlook** - Velocity tracking and completion forecasting

### Lumi Care (Life + Health)
- **Voice Sessions** - Talk to your "Future You" for emotional guidance
- **Mood Tracking** - Timeline visualization and trend analysis
- **Reflection Cards** - Personalized insights from your sessions
- **Emotion Detection** - Ultra-fast emotion labeling with Cerebras (<500ms)

### Lumi Shop (Lifestyle)
- **Gift Finder** - Persona-based gift recommendations
- **Outfit Builder** - Climate-aware capsule wardrobe planning
- **Price Scout** - Multi-source price comparison and tracking

## 🏗 Architecture

### Tech Stack
- **Frontend**: Next.js, React, Tailwind CSS
- **Backend**: Raindrop MCP Server (Node.js/TypeScript)
- **AI/ML**: Cerebras (inference), ElevenLabs (voice)
- **Infrastructure**: Raindrop Smart Components, Vultr (compute/storage)

### Smart Components
- **SmartSQL** - Persistent data storage (users, events, sessions, shopping)
- **SmartMemory** - Personalization layer (profiles, preferences, history)
- **SmartBuckets** - File storage (PRs, transcripts, product catalogs)
- **SmartInference** - Multi-agent orchestration (3 persona workflows)

## 📁 Project Structure

```
lumi-ai-championship/
├── frontend/
│   └── nextjs-app/          # Next.js frontend application
│       ├── pages/           # Routes and pages
│       ├── components/      # React components
│       ├── hooks/           # Custom hooks
│       ├── utils/           # Utility functions
│       └── styles/          # Global styles
│
├── backend/
│   └── mcp-server/          # Raindrop MCP Server
│       └── src/
│           ├── agents/      # Persona-specific logic
│           │   ├── lead/    # Lumi Lead agents
│           │   ├── care/    # Lumi Care agents
│           │   └── shop/    # Lumi Shop agents
│           ├── inference/   # AI service integrations
│           ├── memory/      # SmartMemory client
│           ├── buckets/     # SmartBuckets client
│           ├── sql/         # SmartSQL client
│           ├── types/       # TypeScript types
│           └── utils/       # Utilities
│
├── infra/
│   ├── raindrop.config.json # Smart Components config
│   └── vultr/               # Vultr configuration
│
└── docs/
    ├── PRD.md               # Product requirements
    ├── CLAUDE.md            # Project instructions
    ├── tech-doc.md          # Technical documentation
    └── ux-wireframe.md      # UX designs
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Raindrop API credentials
- Cerebras API key
- ElevenLabs API key (for voice features)
- Vultr API key (optional, for enhanced features)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd lumi-ai-championship
   ```

2. **Install frontend dependencies**
   ```bash
   cd frontend/nextjs-app
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd ../../backend/mcp-server
   npm install
   ```

4. **Configure environment variables**

   Frontend (.env):
   ```bash
   cd frontend/nextjs-app
   cp .env.example .env
   # Edit .env with your configuration
   ```

   Backend (.env):
   ```bash
   cd backend/mcp-server
   cp .env.example .env
   # Edit .env with your API keys
   ```

### Running the Application

1. **Start the backend server**
   ```bash
   cd backend/mcp-server
   npm run dev
   ```

2. **Start the frontend (in a new terminal)**
   ```bash
   cd frontend/nextjs-app
   npm run dev
   ```

3. **Open your browser**
   ```
   http://localhost:3000
   ```

## 🔧 Development

### Backend Development
```bash
cd backend/mcp-server
npm run dev          # Start development server
npm run build        # Build for production
npm run type-check   # Run TypeScript type checking
```

### Frontend Development
```bash
cd frontend/nextjs-app
npm run dev          # Start development server
npm run build        # Build for production
npm run type-check   # Run TypeScript type checking
```

## 📊 Database Schema

The application uses SmartSQL with the following tables:

- **users** - User accounts and profiles
- **work_events** - PR, incident, and meeting logs (Lumi Lead)
- **care_sessions** - Voice session transcripts (Lumi Care)
- **mood_daily** - Daily mood entries (Lumi Care)
- **shopping_requests** - Shopping queries (Lumi Shop)
- **shopping_suggestions** - Product recommendations (Lumi Shop)

See `infra/raindrop.config.json` for the complete schema definition.

## 🎤 Voice Features

Lumi Care uses ElevenLabs for:
- **Speech-to-Text**: Transcribe user voice input
- **Text-to-Speech**: Generate "Future You" voice responses

Voice features require an ElevenLabs API key configured in the backend environment.

## ⚡ Performance

### Latency Targets
- **Cerebras Inference**: <500ms for emotion detection, PR analysis
- **Text Responses**: <1.5s for standard queries
- **Voice Processing**: Optimized through ElevenLabs streaming

## 🏆 Prize Track Alignment

This project targets multiple hackathon categories:

- ✅ **Best Small Startup Agents** - Lumi Lead
- ✅ **Best Voice Agent (ElevenLabs)** - Lumi Care
- ✅ **Best Agentic Shopping Experience** - Lumi Shop
- ✅ **Best AI Solution for Public Good** - Lumi Care (mental health)
- ✅ **Best AI App by a Solopreneur** - Complete application
- ✅ **Best Ultra-Low Latency (Cerebras)** - Cross-persona inference

## 🔐 Security & Privacy

- User transcripts are optionally anonymized
- Raw emotional/medical data not logged without consent
- API keys stored securely in environment variables
- No medical diagnosis - guidance only with disclaimers

## 📝 License

This project is for hackathon purposes.

## 🤝 Contributing

This is a hackathon project. For questions or suggestions, please open an issue.

## 📧 Contact

For more information about this project, please refer to the documentation in the `docs/` directory.

---

**Built with ❤️ for the Lumi AI Championship**
