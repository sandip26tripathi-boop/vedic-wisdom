import type { IncomingMessage, ServerResponse } from 'http';
import crypto from 'crypto';

// Sliding-window in-memory rate limiter (60 req/min per IP)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 60;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipHits.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  ipHits.set(ip, timestamps);
  if (ipHits.size > 5000) {
    // Prevent unbounded memory growth under high concurrency
    const firstKey = ipHits.keys().next().value;
    if (firstKey) ipHits.delete(firstKey);
  }
  return false;
}

const VALID_MODES = new Set([
  'home',
  'office',
  'shop',
  'plot',
  'hospital',
  'restaurant',
  'factory',
  'hotel',
  'school',
  'warehouse',
  'salon',
  'farmhouse'
]);

const ZONES_16 = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];

const PADA_32_STATUS: ('balanced' | 'needs_attention' | 'defect')[] = [
  'balanced', 'balanced', 'needs_attention', 'defect',
  'defect', 'needs_attention', 'balanced', 'balanced',
  'needs_attention', 'needs_attention', 'defect', 'defect',
  'needs_attention', 'needs_attention', 'balanced', 'balanced',
  'defect', 'defect', 'defect', 'defect',
  'defect', 'needs_attention', 'balanced', 'balanced',
  'balanced', 'defect', 'defect', 'defect',
  'defect', 'needs_attention', 'balanced', 'balanced'
];

function getClientIp(req: IncomingMessage): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string') return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function readJsonBody(req: IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 64_000) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  // Security Headers
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    return;
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    res.statusCode = 429;
    res.setHeader('Retry-After', '60');
    res.end(JSON.stringify({ error: 'Rate limit exceeded. Please wait 60 seconds.' }));
    return;
  }

  try {
    const body = (req as any).body || (await readJsonBody(req));
    const mode = typeof body?.mode === 'string' && VALID_MODES.has(body.mode) ? body.mode : null;
    const taggedRecords = body?.taggedRecords;

    if (!mode || !taggedRecords || typeof taggedRecords !== 'object' || Array.isArray(taggedRecords)) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Invalid evaluation payload' }));
      return;
    }

    const entries = Object.entries(taggedRecords).slice(0, 40);
    const verifiedZones: Record<string, { degrees: number; zone16: string; padaStatus?: string }> = {};

    for (const [rawId, rawDeg] of entries) {
      const cleanId = rawId.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 40);
      const degNum = Number(rawDeg);
      if (!cleanId || Number.isNaN(degNum) || !Number.isFinite(degNum)) continue;

      const norm = ((Math.round(degNum) % 360) + 360) % 360;
      const zoneIdx = Math.floor(((norm + 11.25) % 360) / 22.5) % 16;
      const padaIdx = Math.floor(norm / 11.25) % 32;

      verifiedZones[cleanId] = {
        degrees: norm,
        zone16: ZONES_16[zoneIdx],
        ...(cleanId === 'sal_reception' || cleanId.includes('entrance') || cleanId.includes('gate')
          ? { padaStatus: PADA_32_STATUS[padaIdx] }
          : {})
      };
    }

    const reportId = `VW-${mode.slice(0, 3).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const evaluatedAt = new Date().toISOString();
    const signature = crypto
      .createHmac('sha256', process.env.VASTU_HMAC_SECRET || 'vedic-wisdom-integrity-v1')
      .update(`${reportId}:${mode}:${Object.keys(verifiedZones).length}:${evaluatedAt}`)
      .digest('hex')
      .slice(0, 16);

    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        reportId,
        mode,
        evaluatedAt,
        serverSignature: signature,
        verifiedZones
      })
    );
  } catch (err: any) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: err?.message || 'Bad Request' }));
  }
}
