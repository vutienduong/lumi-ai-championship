import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';

// Import agents
import { prAnalysisAgent, dailyBriefingAgent, oneOnOneAgent, sprintOutlookAgent } from './agents/lead';
import { voiceSessionAgent, moodTrackingAgent, reflectionAgent } from './agents/care';
import { giftFinderAgent, outfitBuilderAgent, priceScoutAgent } from './agents/shop';
import { logger } from './utils/logger';
import { ValidationError } from './utils/errors';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 8080;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

// Initialize Express app
const app: Express = express();

// Middleware
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  const uptime = process.uptime();
  const memoryUsage = process.memoryUsage();

  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'lumi-mcp-server',
    version: '1.0.0',
    uptime: {
      seconds: Math.floor(uptime),
      formatted: `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m ${Math.floor(uptime % 60)}s`,
    },
    memory: {
      used: Math.floor(memoryUsage.heapUsed / 1024 / 1024),
      total: Math.floor(memoryUsage.heapTotal / 1024 / 1024),
      unit: 'MB',
    },
    environment: process.env.NODE_ENV || 'development',
    services: {
      cerebras: !!process.env.CEREBRAS_API_KEY,
      elevenlabs: !!process.env.ELEVENLABS_API_KEY,
      raindrop: !!process.env.RAINDROP_API_KEY,
    },
  });
});

// API Routes placeholder
app.get('/api', (req: Request, res: Response) => {
  res.json({
    message: 'Lumi MCP Server API',
    version: '0.1.0',
    endpoints: {
      auth: '/api/auth',
      lead: '/api/lead',
      care: '/api/care',
      shop: '/api/shop',
    },
  });
});

// ==================== Lumi Lead Endpoints ====================

app.post('/api/lead/briefing', async (req: Request, res: Response) => {
  try {
    const { userId, timeWindowHours = 24 } = req.body;

    if (!userId) {
      throw new ValidationError('userId is required');
    }

    logger.info('Generating briefing', { userId, timeWindowHours });
    const briefing = await dailyBriefingAgent.generateBriefing(userId, timeWindowHours);

    res.json({
      success: true,
      data: briefing,
    });
  } catch (error: any) {
    logger.error('Briefing generation failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to generate briefing',
    });
  }
});

app.post('/api/lead/analyze-pr', async (req: Request, res: Response) => {
  try {
    const { userId, prText } = req.body;

    if (!userId || !prText) {
      throw new ValidationError('userId and prText are required');
    }

    logger.info('Analyzing PR', { userId, prTextLength: prText.length });
    const analysis = await prAnalysisAgent.analyzePR(userId, prText);

    res.json({
      success: true,
      data: analysis,
    });
  } catch (error: any) {
    logger.error('PR analysis failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to analyze PR',
    });
  }
});

app.post('/api/lead/one-on-one', async (req: Request, res: Response) => {
  try {
    const { userId, teamMemberId } = req.body;

    if (!userId || !teamMemberId) {
      throw new ValidationError('userId and teamMemberId are required');
    }

    logger.info('Preparing 1:1', { userId, teamMemberId });
    const prep = await oneOnOneAgent.prepareOneOnOne(userId, teamMemberId);

    res.json({
      success: true,
      data: prep,
    });
  } catch (error: any) {
    logger.error('1:1 preparation failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to prepare 1:1',
    });
  }
});

app.get('/api/lead/team-members', async (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string;

    if (!userId) {
      throw new ValidationError('userId is required');
    }

    const teamMembers = await oneOnOneAgent.getTeamMembers(userId);

    res.json({
      success: true,
      data: teamMembers,
    });
  } catch (error: any) {
    logger.error('Get team members failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to get team members',
    });
  }
});

app.post('/api/lead/sprint-outlook', async (req: Request, res: Response) => {
  try {
    const { userId, sprintDays = 14 } = req.body;

    if (!userId) {
      throw new ValidationError('userId is required');
    }

    logger.info('Generating sprint outlook', { userId, sprintDays });
    const outlook = await sprintOutlookAgent.generateOutlook(userId, sprintDays);

    res.json({
      success: true,
      data: outlook,
    });
  } catch (error: any) {
    logger.error('Sprint outlook generation failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to generate sprint outlook',
    });
  }
});

app.get('/api/lead/velocity', async (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string;
    const days = parseInt(req.query.days as string) || 7;

    if (!userId) {
      throw new ValidationError('userId is required');
    }

    const velocity = await dailyBriefingAgent.getVelocityTrend(userId, days);

    res.json({
      success: true,
      data: velocity,
    });
  } catch (error: any) {
    logger.error('Get velocity trend failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to get velocity trend',
    });
  }
});

// ==================== Lumi Care Endpoints ====================

app.post('/api/care/session', async (req: Request, res: Response) => {
  try {
    const { userId, audioData, transcript } = req.body;

    if (!userId) {
      throw new ValidationError('userId is required');
    }

    if (!audioData && !transcript) {
      throw new ValidationError('Either audioData or transcript is required');
    }

    logger.info('Processing care session', { userId, hasAudio: !!audioData });
    const session = await voiceSessionAgent.processSession(userId, audioData, transcript);

    res.json({
      success: true,
      data: session,
    });
  } catch (error: any) {
    logger.error('Care session processing failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to process care session',
    });
  }
});

app.get('/api/care/session-history', async (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string;
    const limit = parseInt(req.query.limit as string) || 10;

    if (!userId) {
      throw new ValidationError('userId is required');
    }

    const history = await voiceSessionAgent.getSessionHistory(userId, limit);

    res.json({
      success: true,
      data: history,
    });
  } catch (error: any) {
    logger.error('Get session history failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to get session history',
    });
  }
});

app.get('/api/care/mood-timeline', async (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string;
    const days = parseInt(req.query.days as string) || 30;

    if (!userId) {
      throw new ValidationError('userId is required');
    }

    const timeline = await moodTrackingAgent.getMoodTimeline(userId, days);

    res.json({
      success: true,
      data: timeline,
    });
  } catch (error: any) {
    logger.error('Get mood timeline failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to get mood timeline',
    });
  }
});

app.post('/api/care/log-mood', async (req: Request, res: Response) => {
  try {
    const { userId, moodLabel, moodScore, notes } = req.body;

    if (!userId || !moodLabel || moodScore === undefined) {
      throw new ValidationError('userId, moodLabel, and moodScore are required');
    }

    await moodTrackingAgent.logMood(userId, moodLabel, moodScore, notes);

    res.json({
      success: true,
      message: 'Mood logged successfully',
    });
  } catch (error: any) {
    logger.error('Log mood failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to log mood',
    });
  }
});

app.get('/api/care/mood-insights', async (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string;
    const days = parseInt(req.query.days as string) || 30;

    if (!userId) {
      throw new ValidationError('userId is required');
    }

    const insights = await moodTrackingAgent.getMoodInsights(userId, days);

    res.json({
      success: true,
      data: insights,
    });
  } catch (error: any) {
    logger.error('Get mood insights failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to get mood insights',
    });
  }
});

app.get('/api/care/reflections', async (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string;
    const limit = parseInt(req.query.limit as string) || 5;

    if (!userId) {
      throw new ValidationError('userId is required');
    }

    const reflections = await reflectionAgent.getReflectionHistory(userId, limit);

    res.json({
      success: true,
      data: reflections,
    });
  } catch (error: any) {
    logger.error('Get reflections failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to get reflections',
    });
  }
});

app.post('/api/care/reflection', async (req: Request, res: Response) => {
  try {
    const { userId, sessionId } = req.body;

    if (!userId || !sessionId) {
      throw new ValidationError('userId and sessionId are required');
    }

    const reflection = await reflectionAgent.generateReflectionCard(userId, sessionId);

    res.json({
      success: true,
      data: reflection,
    });
  } catch (error: any) {
    logger.error('Generate reflection failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to generate reflection',
    });
  }
});

// ==================== Lumi Shop Endpoints ====================

app.post('/api/shop/find-gifts', async (req: Request, res: Response) => {
  try {
    const { userId, query, persona } = req.body;

    if (!userId || !query) {
      throw new ValidationError('userId and query are required');
    }

    logger.info('Finding gifts', { userId, query });
    const recommendations = await giftFinderAgent.findGifts(userId, query, persona);

    res.json({
      success: true,
      data: recommendations,
    });
  } catch (error: any) {
    logger.error('Gift finding failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to find gifts',
    });
  }
});

app.post('/api/shop/build-outfit', async (req: Request, res: Response) => {
  try {
    const { userId, occasion, climate, budget, style } = req.body;

    if (!userId || !occasion || !climate || !budget) {
      throw new ValidationError('userId, occasion, climate, and budget are required');
    }

    logger.info('Building outfit', { userId, occasion, climate });
    const outfit = await outfitBuilderAgent.buildOutfit(userId, {
      occasion,
      climate,
      budget,
      style,
    });

    res.json({
      success: true,
      data: outfit,
    });
  } catch (error: any) {
    logger.error('Outfit building failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to build outfit',
    });
  }
});

app.post('/api/shop/compare-price', async (req: Request, res: Response) => {
  try {
    const { productQuery } = req.body;

    if (!productQuery) {
      throw new ValidationError('productQuery is required');
    }

    logger.info('Comparing prices', { productQuery });
    const comparison = await priceScoutAgent.comparePrice(productQuery);

    res.json({
      success: true,
      data: comparison,
    });
  } catch (error: any) {
    logger.error('Price comparison failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to compare prices',
    });
  }
});

app.get('/api/shop/history', async (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string;
    const limit = parseInt(req.query.limit as string) || 10;

    if (!userId) {
      throw new ValidationError('userId is required');
    }

    const history = await giftFinderAgent.getShoppingHistory(userId, limit);

    res.json({
      success: true,
      data: history,
    });
  } catch (error: any) {
    logger.error('Get shopping history failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to get shopping history',
    });
  }
});

app.get('/api/shop/price-history', async (req: Request, res: Response) => {
  try {
    const productQuery = req.query.productQuery as string;
    const days = parseInt(req.query.days as string) || 30;

    if (!productQuery) {
      throw new ValidationError('productQuery is required');
    }

    const history = await priceScoutAgent.getPriceHistory(productQuery, days);

    res.json({
      success: true,
      data: history,
    });
  } catch (error: any) {
    logger.error('Get price history failed', { error: error.message });
    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || 'Failed to get price history',
    });
  }
});

// Initialize MCP Server
const mcpServer = new Server(
  {
    name: 'lumi-mcp-server',
    version: '0.1.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define MCP tools
const tools: Tool[] = [
  {
    name: 'lumi_lead_briefing',
    description: 'Generate a daily engineering briefing for a user',
    inputSchema: {
      type: 'object',
      properties: {
        userId: {
          type: 'string',
          description: 'User ID',
        },
        timeWindowHours: {
          type: 'number',
          description: 'Time window in hours (default: 24)',
        },
      },
      required: ['userId'],
    },
  },
  {
    name: 'lumi_lead_analyze_pr',
    description: 'Analyze a pull request and provide risk assessment',
    inputSchema: {
      type: 'object',
      properties: {
        userId: {
          type: 'string',
          description: 'User ID',
        },
        prText: {
          type: 'string',
          description: 'Pull request text or diff',
        },
      },
      required: ['userId', 'prText'],
    },
  },
  {
    name: 'lumi_care_session',
    description: 'Process a Lumi Care emotional reflection session',
    inputSchema: {
      type: 'object',
      properties: {
        userId: {
          type: 'string',
          description: 'User ID',
        },
        transcript: {
          type: 'string',
          description: 'Voice session transcript',
        },
      },
      required: ['userId', 'transcript'],
    },
  },
  {
    name: 'lumi_shop_recommend',
    description: 'Generate shopping recommendations based on query',
    inputSchema: {
      type: 'object',
      properties: {
        userId: {
          type: 'string',
          description: 'User ID',
        },
        query: {
          type: 'string',
          description: 'Shopping query',
        },
      },
      required: ['userId', 'query'],
    },
  },
];

// Register MCP handlers
mcpServer.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools,
}));

mcpServer.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'lumi_lead_briefing':
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                briefing: 'Daily briefing generated',
                timestamp: new Date().toISOString(),
              }),
            },
          ],
        };

      case 'lumi_lead_analyze_pr':
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                analysis: 'PR analysis completed',
                riskScore: 0.5,
              }),
            },
          ],
        };

      case 'lumi_care_session':
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                reply: 'Care session processed',
                emotionLabel: 'neutral',
              }),
            },
          ],
        };

      case 'lumi_shop_recommend':
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                recommendations: [],
                reasoning: 'Shopping recommendations generated',
              }),
            },
          ],
        };

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    throw new Error(`Tool execution failed: ${error}`);
  }
});

// Start Express server
app.listen(PORT, () => {
  console.log(`🚀 Lumi MCP Server running on port ${PORT}`);
  console.log(`📍 API endpoint: http://localhost:${PORT}/api`);
  console.log(`💚 Health check: http://localhost:${PORT}/health`);
});

// Start MCP server on stdio
async function runMcpServer() {
  const transport = new StdioServerTransport();
  await mcpServer.connect(transport);
  console.log('🔌 MCP Server connected via stdio');
}

// Only run MCP server if explicitly requested
if (process.env.MCP_MODE === 'stdio') {
  runMcpServer().catch(console.error);
}

export default app;
