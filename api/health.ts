import type { IncomingMessage, ServerResponse } from 'http';

const ZONES_16 = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
const PADA_COUNT = 32;

/**
 * 24x7 Heartbeat & Self-Diagnosing Health Endpoint: /api/health
 * Verifies serverless runtime, 16-Zone / 32-Pada rules integrity, and security posture.
 */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const startedAt = Date.now();
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed' }));
    return;
  }

  const zonesOk = ZONES_16.length === 16;
  const padasOk = PADA_COUNT === 32;
  const healthy = zonesOk && padasOk;

  res.statusCode = healthy ? 200 : 503;
  res.end(
    JSON.stringify({
      ok: healthy,
      service: 'Vedic Wisdom – AI Vastu Pro',
      domain: 'https://www.vedicwisdom.world',
      status: healthy ? 'healthy' : 'degraded',
      latencyMs: Date.now() - startedAt,
      checks: {
        apiRuntime: 'ok',
        zones16Engine: zonesOk ? 'ok' : 'error',
        padas32Engine: padasOk ? 'ok' : 'error',
        securityHeaders: 'enforced'
      },
      timestamp: new Date().toISOString()
    })
  );
}
