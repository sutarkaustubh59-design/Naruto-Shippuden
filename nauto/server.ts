import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function classifyGeminiError(error: unknown): {
  status: number;
  message: string;
  requiresPaidKey?: boolean;
} {
  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();

  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message:
        'Image generation quota reached or this model requires a billing-enabled Gemini API key in Settings > Secrets.',
      requiresPaidKey: true,
    };
  }
  if (lower.includes('permission_denied') || lower.includes('403') || lower.includes('api_key_invalid')) {
    return {
      status: 403,
      message:
        'Gemini API key was rejected. Check or select a valid API key in Settings > Secrets.',
      requiresPaidKey: true,
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      message: 'The requested Gemini model is unavailable for this key or endpoint.',
    };
  }
  return {
    status: 500,
    message: raw || 'Upstream Gemini generation request failed.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY.trim() &&
        process.env.GEMINI_API_KEY.trim() !== 'MY_GEMINI_API_KEY'
    );
    res.json({ ok: true, geminiConfigured: hasKey });
  });

  app.post('/api/enhance-prompt', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Configure it in Settings > Secrets to enable AI prompt enhancement.',
      });
      return;
    }

    const { prompt, style, mood } = req.body as {
      prompt?: string;
      style?: string;
      mood?: string;
    };

    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      res.status(400).json({ error: 'Please provide a prompt idea first.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'You are an anime art director writing concise, ultra-vivid image generation prompts. Describe composition, original character silhouette, atmospheric lighting, textures, camera framing, and color palette in 1 to 2 tight sentences. Never reference copyrighted franchise names, logos, or text overlays. Return only the enhanced prompt text with no preamble or quotes.',
        input: `Base idea: ${prompt.trim()}\nArt style: ${style || 'Cinematic Anime'}\nColor mood: ${mood || 'Chakra Orange'}`,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const enhanced = interaction.output_text?.trim();
      if (!enhanced) {
        res.status(502).json({ error: 'No enhanced prompt returned by Gemini.' });
        return;
      }

      res.json({ enhancedPrompt: enhanced });
    } catch (error) {
      const info = classifyGeminiError(error);
      res.status(info.status).json({ error: info.message });
    }
  });

  app.post('/api/generate-image', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured on the server. Add a billing-enabled key in Settings > Secrets to generate live artwork.',
        requiresPaidKey: true,
      });
      return;
    }

    const { prompt, style, aspectRatio, mood } = req.body as {
      prompt?: string;
      style?: string;
      aspectRatio?: string;
      mood?: string;
    };

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length < 3) {
      res.status(400).json({ error: 'Please enter a descriptive prompt (at least 3 characters).' });
      return;
    }

    const allowedRatios = new Set(['1:1', '3:4', '4:3', '9:16', '16:9']);
    const safeRatio = aspectRatio && allowedRatios.has(aspectRatio) ? aspectRatio : '16:9';

    const fullPrompt = `${prompt.trim()}. Visual style: ${style || 'Cinematic anime movie key visual'}. Color mood and lighting: ${mood || 'dramatic twilight amber orange and midnight indigo'}. High-detail editorial anime illustration, atmospheric depth, crisp composition, no text, no watermark, no logos.`;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-3.1-flash-lite-image',
        input: fullPrompt,
        response_format: {
          type: 'image',
          aspect_ratio: safeRatio as '1:1' | '3:4' | '4:3' | '9:16' | '16:9',
        },
        store: false,
      });

      const img = interaction.output_image;
      if (!img?.data) {
        res.status(502).json({
          error: `Image generation returned no image data (status: ${interaction.status ?? 'unknown'}).`,
        });
        return;
      }

      const mimeType = img.mime_type || 'image/png';
      res.json({
        imageUrl: `data:${mimeType};base64,${img.data}`,
        mimeType,
        prompt: prompt.trim(),
        aspectRatio: safeRatio,
        model: 'gemini-3.1-flash-lite-image',
      });
    } catch (error) {
      const info = classifyGeminiError(error);
      res.status(info.status).json({
        error: info.message,
        requiresPaidKey: Boolean(info.requiresPaidKey),
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SHINOBI STUDIO server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
