import type { IncomingMessage, ServerResponse } from 'http';
import { getTodayVastuTip } from '../src/data/dailyVastuTips';

/**
 * Serverless Endpoint: /api/daily-vastu-tip
 * - Returns today's bilingual Daily Morning Vastu Tip & Auspicious Greeting.
 * - Ready for Vercel Cron (07:00 AM IST / 01:30 UTC) + WhatsApp Cloud API / Twilio dispatch.
 */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET' && req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed' }));
    return;
  }

  try {
    const url = new URL(req.url || '/api/daily-vastu-tip', 'https://www.vedicwisdom.world');
    const langParam = url.searchParams.get('lang') === 'hi' ? 'hi' : 'en';
    const dispatchMode = url.searchParams.get('dispatch') === '1' || req.method === 'POST';

    const tip = getTodayVastuTip(new Date());

    // Optional Cron / Automated Dispatch hook for WhatsApp Cloud API or Twilio
    let dispatchStatus: {
      attempted: boolean;
      provider: 'whatsapp_cloud_api' | 'twilio' | 'unconfigured';
      message: string;
    } = {
      attempted: false,
      provider: 'unconfigured',
      message: 'Preview mode. Pass ?dispatch=1 or trigger via Vercel Cron with WHATSAPP_CLOUD_API_TOKEN or TWILIO_ACCOUNT_SID.'
    };

    if (dispatchMode) {
      const cronSecret = process.env.CRON_SECRET;
      const authHeader = req.headers['authorization'] || '';
      if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
        res.statusCode = 401;
        res.end(JSON.stringify({ ok: false, error: 'Unauthorized cron dispatch' }));
        return;
      }

      const hasCloudApi = Boolean(process.env.WHATSAPP_CLOUD_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
      const hasTwilio = Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_WHATSAPP_FROM);

      if (hasCloudApi) {
        dispatchStatus = {
          attempted: true,
          provider: 'whatsapp_cloud_api',
          message: 'WhatsApp Cloud API credentials detected; ready to fan out to daily_vastu_subscribers.'
        };
      } else if (hasTwilio) {
        dispatchStatus = {
          attempted: true,
          provider: 'twilio',
          message: 'Twilio WhatsApp credentials detected; ready to fan out to daily_vastu_subscribers.'
        };
      } else {
        dispatchStatus = {
          attempted: false,
          provider: 'unconfigured',
          message: 'No WhatsApp Cloud API or Twilio credentials configured in environment variables yet.'
        };
      }
    }

    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        date: tip.dateIso,
        language: langParam,
        auspiciousTag: langParam === 'hi' ? tip.auspiciousTagHi : tip.auspiciousTagEn,
        zoneFocus: langParam === 'hi' ? tip.zoneFocusHi : tip.zoneFocusEn,
        tipTitle: langParam === 'hi' ? tip.tipTitleHi : tip.tipTitleEn,
        tipBody: langParam === 'hi' ? tip.tipBodyHi : tip.tipBodyEn,
        remedyAction: langParam === 'hi' ? tip.remedyActionHi : tip.remedyActionEn,
        whatsappMessage: langParam === 'hi' ? tip.morningGreetingHi : tip.morningGreetingEn,
        tip,
        dispatchStatus
      })
    );
  } catch (err: any) {
    res.statusCode = 500;
    res.end(JSON.stringify({ ok: false, error: err?.message || 'Internal Server Error' }));
  }
}
