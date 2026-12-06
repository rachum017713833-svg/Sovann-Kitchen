import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { RESTAURANT, MENU_ITEMS, getPriceKHR } from './src/data/menu.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '256kb' }));

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

function buildMenuContext(): string {
  const menuLines = MENU_ITEMS.map((item) => {
    const khr = getPriceKHR(item).toLocaleString('en-US');
    const status = item.soldOut ? 'SOLD OUT (currently unavailable)' : 'Available';
    return [
      `- ID: ${item.id}`,
      `  Name (EN): ${item.name.en}`,
      `  Name (KM): ${item.name.km}`,
      `  Category: ${item.category}`,
      `  Price: $${item.priceUSD.toFixed(2)} USD (${khr} KHR)`,
      `  Spice level: ${item.spiceLevel}`,
      `  Tags: ${item.tags.join(', ')}`,
      `  Portion: ${item.serves}`,
      `  Status: ${status}`,
      `  Description (EN): ${item.description.en}`,
      `  Description (KM): ${item.description.km}`,
    ].join('\n');
  }).join('\n\n');

  return [
    `Restaurant: ${RESTAURANT.name.en} (${RESTAURANT.name.km})`,
    `Cuisine: ${RESTAURANT.foodType.en}`,
    `Address: ${RESTAURANT.address.en}`,
    `Hours: ${RESTAURANT.hours.en}`,
    `Delivery fee: $${RESTAURANT.deliveryFeeUSD.toFixed(2)} USD (Free delivery on orders of $${RESTAURANT.freeDeliveryMinUSD.toFixed(2)} or more). Pickup is free.`,
    `Exchange rate: 1 USD = ${RESTAURANT.exchangeRateKHR.toLocaleString('en-US')} KHR`,
    '',
    'MENU ITEMS:',
    menuLines,
  ].join('\n');
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.post('/api/ask-menu', async (req, res) => {
  try {
    const body = req.body as {
      question?: unknown;
      lang?: unknown;
      history?: unknown;
    };

    const question = typeof body.question === 'string' ? body.question.trim() : '';
    const lang = body.lang === 'km' ? 'km' : 'en';

    if (!question) {
      res.status(400).json({ error: 'Please enter a question about our menu.' });
      return;
    }

    if (question.length > 500) {
      res.status(400).json({ error: 'Question is too long. Please keep it under 500 characters.' });
      return;
    }

    const rawHistory = Array.isArray(body.history) ? body.history.slice(-6) : [];
    const safeHistory: ChatTurn[] = rawHistory
      .filter(
        (turn): turn is ChatTurn =>
          Boolean(turn) &&
          typeof turn === 'object' &&
          ((turn as ChatTurn).role === 'user' || (turn as ChatTurn).role === 'assistant') &&
          typeof (turn as ChatTurn).text === 'string' &&
          (turn as ChatTurn).text.trim().length > 0
      )
      .map((turn) => ({
        role: turn.role,
        text: turn.text.trim().slice(0, 600),
      }));

    const ai = getGeminiClient();

    const systemInstruction = [
      `You are the friendly menu host for ${RESTAURANT.name.en} (${RESTAURANT.name.km}) in Phnom Penh.`,
      'STRICT RULES:',
      '1. Answer ONLY using the restaurant and menu data provided below. Never invent dishes, ingredients, prices, promotions, or hours that are not listed.',
      '2. If a customer asks for something not on the menu, politely explain it is not on our menu and suggest the closest available item from the menu.',
      '3. Always mention if a dish is currently SOLD OUT when discussing it, and never recommend a sold-out dish as an available order.',
      '4. Include prices in USD (and KHR when helpful) and keep answers concise, warm, and easy to read on a phone (2–4 short sentences or a short bulleted list).',
      `5. Reply in the language the customer wrote in. If unclear, default to ${lang === 'km' ? 'Khmer (ភាសាខ្មែរ)' : 'English'}.`,
      '',
      buildMenuContext(),
    ].join('\n');

    const contents = [
      ...safeHistory.map((turn) => ({
        role: turn.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: turn.text }],
      })),
      {
        role: 'user',
        parts: [{ text: question }],
      },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    const answer = response.text?.trim();
    if (!answer) {
      res.status(502).json({ error: 'Could not generate a response right now. Please try again.' });
      return;
    }

    res.json({ answer });
  } catch (err: unknown) {
    console.error('Error in /api/ask-menu:', err);
    const message = err instanceof Error ? err.message : '';
    const status = typeof err === 'object' && err !== null && 'status' in err ? Number((err as { status?: unknown }).status) : 0;

    if (message === 'GEMINI_API_KEY_MISSING' || status === 400 || status === 403 || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
      res.status(503).json({
        error: 'The menu assistant needs a valid Gemini API key configured in Settings > Secrets.',
      });
      return;
    }
    if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        error: 'The menu assistant is temporarily busy (rate limit reached). Please try again shortly.',
      });
      return;
    }
    res.status(500).json({
      error: 'Sorry, we could not reach the menu assistant right now. Please try again in a moment.',
    });
  }
});

async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Sovann Kitchen server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
