import compression from 'compression';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { config, validateConfig } from './config';
import { swaggerSpec } from './config/swagger';
import { errorHandler } from './middlewares/errorHandler';
import authRoutes from './modules/auth/routes/auth.routes';
import campaignRoutes from './modules/campaigns/routes/campaign.routes';
import aiRoutes from './modules/ai/routes/ai.routes';
import trackingRoutes from './modules/tracking/routes/tracking.routes';

validateConfig();

export function createApp(): express.Application {
  const app = express();

  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors({
      origin: config.corsOrigin.split(',').map((s) => s.trim()),
      credentials: true,
    }),
  );
  app.use(compression());
  app.use(express.json({ limit: '2mb' }));

  app.use(
    rateLimit({
      windowMs: config.rateLimitWindowMs,
      max: config.rateLimitMax,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );

  const prefix = config.apiPrefix.replace(/\/$/, '');

  app.get(`${prefix}/health`, (_req, res) => {
    res.json({ ok: true, env: config.nodeEnv });
  });

  app.use(`${prefix}/docs`, swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use(`${prefix}/auth`, authRoutes);
  app.use(`${prefix}/campaigns`, campaignRoutes);
  app.use(`${prefix}/tracking`, trackingRoutes);
  app.use(`${prefix}/ai`, aiRoutes);

  app.use((_req, res) => {
    res.status(404).json({ success: false, message: 'Not found' });
  });

  app.use(errorHandler);

  return app;
}
