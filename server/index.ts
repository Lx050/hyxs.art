import 'dotenv/config';
import express, { Router, Request, Response } from 'express';
import { createServer } from 'http';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { createRestorationRoutes } from './routes/restoration.js';
import { createAuthRoutes } from './routes/auth.js';
import { runMigrations } from './db/migrate.js';
import { createSubscriptionRoutes } from './routes/subscription.js';
import { createGalleryRoutes } from './routes/gallery.js';
import { createUserRoutes } from './routes/user.js';
import { createAIHealthRoutes } from './routes/ai-health.js';
import { createDigitalHumanRoutes } from './routes/digital-human.js';
import { verifyCsrf } from './middleware/csrf.js';
import { recoverStaleJobs } from './services/restoration.service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Team D routes now implemented - see imports above

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  const server = createServer(app);

  // Run database migrations
  await runMigrations();
  await recoverStaleJobs();

  // Security headers
  app.use((req: Request, res: Response, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (env.NODE_ENV === 'production') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  // CORS setup
  app.use(cors({
    origin: env.NODE_ENV === 'production'
      ? ['https://hyxs.art', 'https://www.hyxs.art', 'https://web.hyxs.us.ci', 'https://huayunxinsheng.com']
      : true,
    credentials: true,
  }));
  app.use(cookieParser());

  // Health check endpoint
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

// Body parsing middleware with size limits
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // CSRF protection (must be after cookieParser and body parsers)
  app.use(verifyCsrf);

  // Serve uploaded files
  const uploadPath = path.resolve(env.UPLOAD_DIR);
  app.use('/uploads', express.static(uploadPath));

  // Swagger UI — load OpenAPI spec and serve interactive docs
  const swaggerDoc = YAML.load(path.resolve(process.cwd(), 'docs', 'openapi.yaml'));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc, {
    customSiteTitle: '画韵新生 API 文档',
    customCss: '.topbar { background-color: #1a1a2e; } .topbar .download-url-wrapper { display: none; }',
  }));

  // Mount API routes
  app.use('/api/auth', createAuthRoutes());
  app.use('/api/restoration', createRestorationRoutes());
  app.use('/api/subscription', createSubscriptionRoutes());
  app.use('/api/gallery', createGalleryRoutes());
  app.use('/api/user', createUserRoutes());
  app.use('/api/ai', createAIHealthRoutes());
  app.use('/api/digital-human', createDigitalHumanRoutes());

  // Serve static files from dist/public
  const staticPath = path.resolve(process.cwd(), 'dist', 'public');

  app.use(express.static(staticPath));

  // Return 404 for missing static assets instead of serving index.html
  app.use((req: Request, res: Response, next) => {
    if (/\.(js|css|png|jpg|jpeg|webp|svg|gif|ico|woff|woff2|ttf|eot|map)$/i.test(req.path)) {
      return res.status(404).end();
    }
    next();
  });

  // SPA fallback - serve index.html for all non-API routes
  app.get('*', (req: Request, res: Response) => {
    res.sendFile(path.join(staticPath, 'index.html'));
  });

  // Error handler (must be last)
  app.use(errorHandler);

  const port = env.PORT;

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
    console.log(`API docs:    http://localhost:${port}/api-docs`);
    console.log(`Environment: ${env.NODE_ENV}`);
  });
}

startServer().catch(console.error);
