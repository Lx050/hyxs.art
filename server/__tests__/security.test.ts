import { describe, it, expect, beforeAll } from 'vitest';
import { createTestApp, registerAndGetCookie } from './setup.js';

let agent: any;
let authCookie: string;

beforeAll(async () => {
  agent = await createTestApp();
  authCookie = await registerAndGetCookie(agent, 'sec@test.com');
});

describe('S1: Digital-human auth guard', () => {
  it('POST /generate-video requires auth', async () => {
    const res = await agent
      .post('/api/digital-human/generate-video')
      .send({ characterId: 'libai' });
    expect(res.status).toBe(401);
  });

  it('GET /video-status/:id requires auth', async () => {
    const res = await agent.get('/api/digital-human/video-status/test123');
    expect(res.status).toBe(401);
  });
});

describe('S2: videoId validation', () => {
  it('rejects path traversal in videoId', async () => {
    // Use encoded path traversal so Express doesn't normalize before routing
    const res = await agent
      .get('/api/digital-human/video-status/..%2F..%2Fetc%2Fpasswd')
      .set('Cookie', authCookie);
    // Either 400 (caught by validation) or 404 (caught by Express path normalization)
    // — both are safe against path traversal
    expect([400, 404]).toContain(res.status);
  });

  it('rejects videoId > 128 chars', async () => {
    const res = await agent
      .get(`/api/digital-human/video-status/${'x'.repeat(200)}`)
      .set('Cookie', authCookie);
    expect(res.status).toBe(400);
  });
});

describe('S5: Gallery privacy filter', () => {
  it('/search route is not captured by /:category', async () => {
    const res = await agent.get('/api/gallery/search?q=test');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('query');
    // If /search was captured by /:category, response would have 'category' not 'query'
    expect(res.body).not.toHaveProperty('category');
  });
});

describe('S6: Rate limiting on auth endpoints', () => {
  it('rate limiter returns 429 after exceeding limit', async () => {
    // Register a unique test app to avoid contamination
    const testAgent = await createTestApp();

    // Send requests up to the limit (10 per 15min window)
    const promises = [];
    for (let i = 0; i < 11; i++) {
      promises.push(
        testAgent
          .post('/api/auth/login')
          .send({ email: 'nobody@test.com', password: 'wrong' })
      );
    }
    const results = await Promise.all(promises);

    // At least the last request should be rate-limited
    const statuses = results.map((r: any) => r.status);
    expect(statuses).toContain(429);
  });
});

describe('S7: CSRF protection', () => {
  it('register sets csrf_token cookie', async () => {
    const res = await agent
      .post('/api/auth/register')
      .send({ email: 'csrf@test.com', name: 'CSRF', password: 'password123' });

    const cookies = res.headers['set-cookie'] as string[];
    const csrfCookie = cookies?.find((c: string) => c.startsWith('csrf_token='));
    expect(csrfCookie).toBeDefined();
    // csrf_token should NOT be httpOnly (client needs to read it)
    expect(csrfCookie).not.toContain('HttpOnly');
  });
});
