import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '..', '.env') });

export const config = {
  port: Number(process.env.PORT ?? 3001),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  databasePath:
    process.env.DATABASE_PATH ??
    (process.env.VERCEL
      ? '/tmp/proofloop.db'
      : path.resolve(process.cwd(), 'data', 'proofloop.db')),
  geminiApiKey: (process.env.GEMINI_API_KEY ?? '').trim(),
  geminiModel: (process.env.GEMINI_MODEL ?? 'gemini-2.5-flash').trim(),
  maxUploadBytes: Number(process.env.MAX_UPLOAD_BYTES ?? 102400),
  aiRateLimitMax: Number(process.env.AI_RATE_LIMIT_MAX ?? 30),
  aiRateLimitWindowMs: Number(process.env.AI_RATE_LIMIT_WINDOW_MS ?? 60000),
};

export function isGeminiConfigured(): boolean {
  return Boolean(config.geminiApiKey && config.geminiApiKey !== 'your_gemini_api_key_here');
}
