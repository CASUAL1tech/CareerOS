import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../server.ts';
import {
  extractBearerToken,
  isSafeHttpUrl,
  sanitizePayloadStrings,
  sanitizeTextInput,
} from '../server/security.ts';

describe('CareerOS auth guards, rate limiting & input sanitization', () => {
  it('enforces Bearer token auth guard on protected session endpoint', async () => {
    const verifyToken = vi.fn(async (token: string) =>
      token === 'valid_session_token_1234567890'
        ? { uid: 'uid_student_1', email: 'student@example.edu' }
        : null
    );
    const app = createApp({ verifyToken });

    const noHeader = await request(app).get('/api/session/verify');
    expect(noHeader.status).toBe(401);
    expect(noHeader.body.code).toBe('UNAUTHORIZED');

    const badScheme = await request(app)
      .get('/api/session/verify')
      .set('Authorization', 'Basic dXNlcjpwYXNz');
    expect(badScheme.status).toBe(401);

    const shortToken = await request(app)
      .get('/api/session/verify')
      .set('Authorization', 'Bearer short');
    expect(shortToken.status).toBe(401);

    const wrongToken = await request(app)
      .get('/api/session/verify')
      .set('Authorization', 'Bearer invalid_token_value_1234567890');
    expect(wrongToken.status).toBe(401);
    expect(wrongToken.body.code).toBe('INVALID_TOKEN');

    const ok = await request(app)
      .get('/api/session/verify')
      .set('Authorization', 'Bearer valid_session_token_1234567890');
    expect(ok.status).toBe(200);
    expect(ok.body).toEqual({
      authenticated: true,
      user: { uid: 'uid_student_1', email: 'student@example.edu' },
    });
  });

  it('enforces per-IP rate limiting on /api/ai/* routes with 429 and Retry-After header', async () => {
    const app = createApp({
      rateLimitMax: 2,
      rateLimitWindowMs: 60_000,
      aiHandlers: {
        runCareerAgent: vi.fn().mockResolvedValue({ reply: 'ok' }),
      },
    });

    const r1 = await request(app)
      .post('/api/ai/agent')
      .set('X-Forwarded-For', '203.0.113.10')
      .send({ message: 'First' });
    expect(r1.status).toBe(200);
    expect(r1.headers['x-ratelimit-remaining']).toBe('1');

    const r2 = await request(app)
      .post('/api/ai/agent')
      .set('X-Forwarded-For', '203.0.113.10')
      .send({ message: 'Second' });
    expect(r2.status).toBe(200);
    expect(r2.headers['x-ratelimit-remaining']).toBe('0');

    const r3 = await request(app)
      .post('/api/ai/agent')
      .set('X-Forwarded-For', '203.0.113.10')
      .send({ message: 'Third (blocked)' });
    expect(r3.status).toBe(429);
    expect(r3.body.code).toBe('RATE_LIMITED');
    expect(Number(r3.headers['retry-after'])).toBeGreaterThanOrEqual(1);
  });

  it('sanitizes XSS scripts, HTML tags, control chars, prototype pollution, and unsafe URLs', () => {
    const xssInput = '<script>alert("xss")</script><img src=x onerror=alert(1)>Hello\u0000 World';
    const cleaned = sanitizeTextInput(xssInput);
    expect(cleaned).not.toContain('<script>');
    expect(cleaned).not.toContain('alert(');
    expect(cleaned).not.toContain('<img');
    expect(cleaned).not.toContain('\u0000');
    expect(cleaned).toBe('Hello World');

    const maliciousObj = JSON.parse(
      '{"name":"<b>Aarav</b>","__proto__":{"isAdmin":true},"constructor":{"polluted":true},"nested":{"note":"<script>evil()</script>Safe"}}'
    );
    const safeObj = sanitizePayloadStrings(maliciousObj) as Record<string, unknown>;
    expect(safeObj.name).toBe('Aarav');
    expect((safeObj.nested as Record<string, string>).note).toBe('Safe');
    expect(Object.prototype.hasOwnProperty.call(safeObj, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(safeObj, 'constructor')).toBe(false);

    expect(isSafeHttpUrl('https://github.com/aarav/project')).toBe(true);
    expect(isSafeHttpUrl('http://localhost:3000')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeHttpUrl('not-a-url')).toBe(false);

    expect(extractBearerToken('Bearer abcdef1234567890')).toBe('abcdef1234567890');
    expect(extractBearerToken('Bearer invalid space token')).toBeNull();
  });

  it('sanitizes untrusted message input before forwarding to AI handlers', async () => {
    const runCareerAgent = vi.fn().mockResolvedValue({ reply: 'clean' });
    const app = createApp({ aiHandlers: { runCareerAgent } });

    const res = await request(app)
      .post('/api/ai/agent')
      .send({ message: '<script>steal()</script>Help me prepare for Google SWE' });

    expect(res.status).toBe(200);
    expect(runCareerAgent).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Help me prepare for Google SWE',
      })
    );
  });

  it('isolates rate-limit buckets per client IP and handles auth verifier exceptions safely', async () => {
    const app = createApp({
      rateLimitMax: 1,
      rateLimitWindowMs: 60_000,
      aiHandlers: {
        runCareerAgent: vi.fn().mockResolvedValue({ reply: 'ok' }),
      },
      verifyToken: vi.fn().mockRejectedValue(new Error('Internal KMS timeout')),
    });

    // Client A consumes its quota
    expect(
      (
        await request(app)
          .post('/api/ai/agent')
          .set('X-Forwarded-For', '198.51.100.1')
          .send({ message: 'Hi' })
      ).status
    ).toBe(200);
    expect(
      (
        await request(app)
          .post('/api/ai/agent')
          .set('X-Forwarded-For', '198.51.100.1')
          .send({ message: 'Blocked' })
      ).status
    ).toBe(429);

    // Client B maintains its own independent quota
    expect(
      (
        await request(app)
          .post('/api/ai/agent')
          .set('X-Forwarded-For', '198.51.100.2')
          .send({ message: 'Independent client' })
      ).status
    ).toBe(200);

    // Auth verifier exception returns clean 401 without leaking internal error
    const authRes = await request(app)
      .get('/api/session/verify')
      .set('Authorization', 'Bearer valid_looking_token_1234567890');
    expect(authRes.status).toBe(401);
    expect(authRes.body.code).toBe('AUTH_VERIFICATION_FAILED');
    expect(JSON.stringify(authRes.body)).not.toContain('KMS');
  });

  it('caps and sanitizes agent chat history entries before forwarding', async () => {
    const runCareerAgent = vi.fn().mockResolvedValue({ reply: 'ok' });
    const app = createApp({ aiHandlers: { runCareerAgent } });
    const longHistory = Array.from({ length: 25 }, (_, i) => ({
      role: i % 2 === 0 ? 'user' : 'assistant',
      content: `<script>bad()</script>Turn ${i}`,
    }));

    const res = await request(app)
      .post('/api/ai/agent')
      .send({ message: 'Next step?', history: longHistory });

    expect(res.status).toBe(200);
    const forwarded = runCareerAgent.mock.calls[0][0];
    expect(forwarded.history).toHaveLength(16);
    expect(forwarded.history[0].content).toBe('Turn 9');
  });
});
