import { describe, it, expect, beforeAll } from 'vitest';
import { createTestApp, registerAndGetCookie } from './setup.js';

let agent: any;
let authCookie: string;

beforeAll(async () => {
  agent = await createTestApp();
  authCookie = await registerAndGetCookie(agent, 'restore@test.com');
});

describe('POST /api/restoration/calligraphy', () => {
  it('returns 401 without auth', async () => {
    const res = await agent
      .post('/api/restoration/calligraphy')
      .send({ poem: 'test', style_wid: 'test' });

    expect(res.status).toBe(401);
  });

  it('returns 400 with missing fields', async () => {
    const res = await agent
      .post('/api/restoration/calligraphy')
      .set('Cookie', authCookie)
      .send({});

    expect(res.status).toBe(400);
  });
});

describe('POST /api/restoration/ink-painting', () => {
  it('returns 401 without auth', async () => {
    const res = await agent
      .post('/api/restoration/ink-painting')
      .send({ prompt1: 'a', prompt2: 'b', prompt3: 'c', prompt4: 'd' });

    expect(res.status).toBe(401);
  });
});

describe('GET /api/restoration/', () => {
  it('returns 401 without auth', async () => {
    const res = await agent.get('/api/restoration/');

    expect(res.status).toBe(401);
  });

  it('returns paginated list with auth', async () => {
    const res = await agent
      .get('/api/restoration/')
      .set('Cookie', authCookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('items');
    expect(res.body.data).toHaveProperty('total');
    expect(res.body.data).toHaveProperty('page');
  });
});

describe('GET /api/restoration/:id', () => {
  it('returns 401 without auth', async () => {
    const res = await agent.get('/api/restoration/1');

    expect(res.status).toBe(401);
  });

  it('returns 400 for non-numeric id', async () => {
    const res = await agent
      .get('/api/restoration/abc')
      .set('Cookie', authCookie);

    expect(res.status).toBe(400);
  });

  it('returns 404 for non-existent id', async () => {
    const res = await agent
      .get('/api/restoration/99999')
      .set('Cookie', authCookie);

    expect(res.status).toBe(404);
  });
});
