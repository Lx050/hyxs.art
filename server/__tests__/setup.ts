import { vi } from 'vitest';

export async function createTestApp() {
  vi.resetModules();

  // Use unique temp file per invocation (path.resolve(':memory:') breaks SQLite)
  const testDbPath = `/tmp/huayun-test-${Date.now()}-${Math.random().toString(36).slice(2)}.db`;
  vi.stubEnv('DATABASE_URL', testDbPath);
  vi.stubEnv('JWT_SECRET', 'test-secret-that-is-at-least-32-characters-long!!');
  vi.stubEnv('UPLOAD_DIR', '/tmp/huayun-test-uploads');
  vi.stubEnv('ACADEMIC_MODE', 'true');

  const { default: express } = await import('express');
  const cookieParser = (await import('cookie-parser')).default;
  const { createAuthRoutes } = await import('../routes/auth.js');
  const { createRestorationRoutes } = await import('../routes/restoration.js');
  const { createGalleryRoutes } = await import('../routes/gallery.js');
  const { createDigitalHumanRoutes } = await import('../routes/digital-human.js');
  const { errorHandler } = await import('../middleware/errorHandler.js');
  const { runMigrations } = await import('../db/migrate.js');

  await runMigrations();

  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use('/api/auth', createAuthRoutes());
  app.use('/api/restoration', createRestorationRoutes());
  app.use('/api/gallery', createGalleryRoutes());
  app.use('/api/digital-human', createDigitalHumanRoutes());
  app.use(errorHandler);

  const supertest = (await import('supertest')).default;
  return supertest(app);
}

export async function registerAndGetCookie(agent: any, email = 'test@test.com') {
  const res = await agent
    .post('/api/auth/register')
    .send({ email, name: 'Test', password: 'password123' });
  const cookies = res.headers['set-cookie'] as string[];
  return cookies?.find((c: string) => c.startsWith('app_session_id=')) ?? '';
}
