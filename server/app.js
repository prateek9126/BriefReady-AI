import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { apiLimiter, errorHandler } from './middleware/securityMiddleware.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import approvalRoutes from './routes/approvalRoutes.js';
import authRoutes from './routes/authRoutes.js';
import mlRoutes from './routes/mlRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import { getStorageDiagnostics, initJsonStorage } from './storage/jsonStore.js';

export async function createApp({ enableRateLimit = true } = {}) {
  await initJsonStorage();

  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.corsOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} not allowed by CORS`));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  if (enableRateLimit) {
    app.use('/api', apiLimiter);
  }

  app.get('/api/health', async (_req, res, next) => {
    try {
      const storage = await getStorageDiagnostics();
      res.json({
        ok: true,
        service: 'BriefReady Persistent JSON Backend',
        storage,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/ml', mlRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/client-review', approvalRoutes);

  app.use('/api/{*splat}', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  app.use(errorHandler);
  return app;
}
