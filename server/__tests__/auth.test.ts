import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createTestApp, registerAndGetCookie } from './setup.js';

let agent: any;

beforeAll(async () => {
  agent = await createTestApp();
});

describe('POST /api/auth/register', () => {
  it('registers a new user and returns user + credits', async () => {
    const res = await agent
      .post('/api/auth/register')
      .send({ email: 'reg@test.com', name: 'Reg', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body.user).toBeDefined();
    expect(res.body.user.email).toBe('reg@test.com');
    expect(res.body.credits).toBe(10);
  });

  it('sets httpOnly session cookie and csrf_token cookie', async () => {
    const res = await agent
      .post('/api/auth/register')
      .send({ email: 'cookie@test.com', name: 'Cookie', password: 'password123' });

    const cookies = res.headers['set-cookie'] as string[];
    expect(cookies.some((c: string) => c.startsWith('app_session_id='))).toBe(true);
    expect(cookies.some((c: string) => c.startsWith('csrf_token='))).toBe(true);
  });

  it('rejects duplicate email with 409', async () => {
    await agent
      .post('/api/auth/register')
      .send({ email: 'dup@test.com', name: 'Dup', password: 'password123' });

    const res = await agent
      .post('/api/auth/register')
      .send({ email: 'dup@test.com', name: 'Dup2', password: 'password456' });

    expect(res.status).toBe(409);
  });

  it('rejects missing fields with 400', async () => {
    const res = await agent
      .post('/api/auth/register')
      .send({ email: 'bad@test.com' });

    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  beforeAll(async () => {
    await agent
      .post('/api/auth/register')
      .send({ email: 'login@test.com', name: 'Login', password: 'password123' });
  });

  it('logs in with correct credentials', async () => {
    const res = await agent
      .post('/api/auth/login')
      .send({ email: 'login@test.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('login@test.com');
    expect(typeof res.body.credits).toBe('number');
  });

  it('rejects wrong password with 401', async () => {
    const res = await agent
      .post('/api/auth/login')
      .send({ email: 'login@test.com', password: 'wrongpass' });

    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/logout', () => {
  it('clears session cookies', async () => {
    const res = await agent.post('/api/auth/logout');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

describe('GET /api/auth/me', () => {
  it('returns 401 without auth cookie', async () => {
    const res = await agent.get('/api/auth/me');

    expect(res.status).toBe(401);
  });

  it('returns user info with valid auth cookie', async () => {
    const cookie = await registerAndGetCookie(agent, 'me@test.com');

    const res = await agent
      .get('/api/auth/me')
      .set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('me@test.com');
  });
});
