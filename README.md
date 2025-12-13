# Lumi - AI Life & Work Companion

> **Your life OS powered by Raindrop + Cerebras + Vultr + ElevenLabs**

Lumi is a production-ready multi-persona AI companion that adapts to your life with three specialized personas. Built with modern UI/UX, real-time AI integration, and comprehensive authentication.

- **Lumi Lead** — Engineering manager assistant with PR analysis and sprint forecasting
- **Lumi Care** — Voice-based emotional support with mood tracking
- **Lumi Shop** — Personal shopper with smart recommendations and price comparison

**Latest Updates (v1.0.0)**:
- ✅ Toast notification system
- ✅ Skeleton loading states
- ✅ User profile & settings pages
- ✅ Dark mode toggle (light/dark/system)
- ✅ User navigation menu
- ✅ Error boundaries for graceful failures
- ✅ Cerebras & ElevenLabs integration
- ✅ Enhanced health check endpoint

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

## 🎨 UI Components & Features

### Core Components
- **Button**: Multiple variants (primary, secondary, ghost) with loading states
- **Card**: Container with headers and hover effects
- **Input/TextArea**: Form inputs with labels and validation
- **Loading**: Spinner with custom messages
- **Modal**: Overlay modals for dialogs

### Advanced Components
- **Charts**: VelocityChart, MoodChart, PriceHistoryChart (Recharts)
- **Skeleton**: Loading placeholders with shimmer animation (SkeletonCard, SkeletonTable, SkeletonChart, SkeletonDashboard)
- **Toast**: Slide-in notifications (success, error, warning, info)
- **VoiceRecorder**: Browser microphone integration with audio playback
- **UserMenu**: Dropdown navigation (profile, settings, logout)
- **ErrorBoundary**: Graceful error handling with fallback UI
- **ProtectedRoute**: Authentication wrapper for private pages

### Contexts & State Management
- **AuthContext**: Login, signup, logout, session persistence
- **ToastContext**: Global notification system
- **ThemeContext**: Dark/light/system theme with localStorage persistence

### Pages
- `/` - Home with persona switcher
- `/login` & `/signup` - Authentication
- `/profile` - User profile management
- `/settings` - App settings with dark mode toggle
- `/lead/*` - Dashboard, PR analysis, 1:1 prep, sprint outlook
- `/care/*` - Voice sessions, mood tracking, reflections
- `/shop/*` - Gift finder, outfit builder, price comparison, history

## 📁 Project Structure

```
lumi-ai-championship/
├── frontend/
│   └── nextjs-app/               # Next.js frontend (TypeScript + Tailwind)
│       ├── components/           # 15+ reusable UI components
│       │   ├── Button.tsx
│       │   ├── Card.tsx
│       │   ├── Charts.tsx       # Data visualization
│       │   ├── Toast.tsx        # Notifications
│       │   ├── Skeleton.tsx     # Loading states
│       │   ├── VoiceRecorder.tsx
│       │   ├── UserMenu.tsx
│       │   └── ErrorBoundary.tsx
│       ├── contexts/             # React contexts
│       │   ├── AuthContext.tsx
│       │   ├── ToastContext.tsx
│       │   └── ThemeContext.tsx
│       ├── pages/                # 15+ Next.js pages
│       │   ├── login.tsx & signup.tsx
│       │   ├── profile.tsx & settings.tsx
│       │   ├── lead/            # 4 Lead pages
│       │   ├── care/            # 3 Care pages
│       │   └── shop/            # 3 Shop pages
│       ├── utils/
│       │   └── api-client.ts    # Type-safe API client
│       └── styles/
│
├── backend/
│   └── mcp-server/               # Express + MCP Server (TypeScript)
│       └── src/
│           ├── agents/           # 10 AI agents
│           │   ├── lead/        # 4 Lead agents
│           │   ├── care/        # 3 Care agents
│           │   └── shop/        # 3 Shop agents
│           ├── services/        # External API clients
│           │   ├── cerebras.ts  # Cerebras client
│           │   └── elevenlabs.ts
│           ├── memory/          # SmartMemory client
│           ├── buckets/         # SmartBuckets client
│           ├── sql/             # SmartSQL client
│           ├── inference/       # SmartInference client
│           ├── types/           # TypeScript types
│           ├── utils/           # Utilities
│           ├── index.ts         # 17+ REST endpoints
│           └── scripts/
│               └── init-db.sql  # PostgreSQL schema
│
├── docs/
│   ├── PRD.md                   # Product requirements
│   ├── CLAUDE.md                # Project instructions
│   ├── tech-doc.md              # Technical documentation
│   └── ux-wireframe.md          # UX wireframes
│
├── PROGRESS.md                  # Implementation tracking
└── README.md                    # This file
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

4. **Demo Login**
   - Email: `demo@lumi.ai`
   - Password: any password

   The authentication is in demo mode for development. For production, integrate with your auth provider.

## 🔌 API Endpoints

### System
- `GET /health` - Health check with uptime, memory, and service status

### Lumi Lead
- `POST /api/lead/briefing` - Generate daily briefing
- `POST /api/lead/pr-analysis` - Analyze pull request with Cerebras
- `POST /api/lead/one-on-one` - Prepare 1:1 meeting
- `POST /api/lead/sprint-outlook` - Forecast sprint completion
- `GET /api/lead/team-members` - List team members

### Lumi Care
- `POST /api/care/session` - Process voice session (with Cerebras emotion detection)
- `GET /api/care/mood-timeline` - Get 7-day mood history
- `POST /api/care/mood` - Log daily mood entry
- `GET /api/care/reflections` - Get reflection cards

### Lumi Shop
- `POST /api/shop/gift-finder` - Find personalized gifts
- `POST /api/shop/outfit-builder` - Build climate-aware outfits
- `POST /api/shop/price-scout` - Compare prices across sources
- `GET /api/shop/history` - Get shopping request history

All endpoints return JSON and use standard HTTP status codes.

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

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

This is a hackathon project. For questions or suggestions, please open an issue.

## 📧 Contact

For more information about this project, please refer to the documentation in the `docs/` directory.

---

**Built with ❤️ for the Lumi AI Championship**
