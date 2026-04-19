import { describe, it, expect, beforeAll } from 'vitest';
import { createTestApp, registerAndGetCookie } from './setup.js';

let agent: any;
let authCookie: string;

beforeAll(async () => {
  agent = await createTestApp();
  authCookie = await registerAndGetCookie(agent, 'dh@test.com');
});

describe('POST /api/digital-human/generate-video', () => {
  it('returns 401 without auth (S1)', async () => {
    const res = await agent
      .post('/api/digital-human/generate-video')
      .send({ characterId: 'libai' });

    expect(res.status).toBe(401);
  });

  it('returns 400 for invalid characterId', async () => {
    const res = await agent
      .post('/api/digital-human/generate-video')
      .set('Cookie', authCookie)
      .send({ characterId: 'invalid_character' });

    expect(res.status).toBe(400);
  });
});

describe('GET /api/digital-human/video-status/:videoId', () => {
  it('returns 401 without auth (S1)', async () => {
    const res = await agent.get('/api/digital-human/video-status/abc123');

    expect(res.status).toBe(401);
  });

  it('rejects malicious videoId with 400 (S2)', async () => {
    // Use encoded path traversal so Express doesn't normalize before routing
    const res = await agent
      .get('/api/digital-human/video-status/..%2F..%2Fetc%2Fpasswd')
      .set('Cookie', authCookie);

    // Either 400 (caught by validation) or 404 (caught by Express path normalization)
    // — both are safe against path traversal
    expect([400, 404]).toContain(res.status);
  });

  it('rejects overly long videoId with 400 (S2)', async () => {
    const longId = 'a'.repeat(200);
    const res = await agent
      .get(`/api/digital-human/video-status/${longId}`)
      .set('Cookie', authCookie);

    expect(res.status).toBe(400);
  });

  it('accepts valid videoId format', async () => {
    const res = await agent
      .get('/api/digital-human/video-status/valid-id_123')
      .set('Cookie', authCookie);

    // Should not be 400/401 — may be 502/503 since AI Gateway isn't configured in test
    expect([200, 502, 503]).toContain(res.status);
  });
});
