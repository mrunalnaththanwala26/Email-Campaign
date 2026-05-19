import crypto from 'crypto';
import { config } from '../config';

export interface TrackingPayload {
  campaignId: string;
  contactId: string;
  stepId?: string;
}

/**
 * HMAC-signed opaque token for open tracking URLs (no DB lookup to validate shape).
 */
export function signTrackingToken(payload: TrackingPayload): string {
  const body = JSON.stringify({
    c: payload.campaignId,
    t: payload.contactId,
    s: payload.stepId ?? '',
  });
  const h = crypto.createHmac('sha256', config.jwtSecret).update(body).digest('hex');
  return Buffer.from(JSON.stringify({ b: body, h }), 'utf8').toString('base64url');
}

export function verifyTrackingToken(token: string): TrackingPayload | null {
  try {
    const raw = Buffer.from(token, 'base64url').toString('utf8');
    const { b, h } = JSON.parse(raw) as { b: string; h: string };
    const expected = crypto.createHmac('sha256', config.jwtSecret).update(b).digest('hex');
    if (expected !== h) return null;
    const parsed = JSON.parse(b) as { c: string; t: string; s: string };
    return {
      campaignId: parsed.c,
      contactId: parsed.t,
      stepId: parsed.s || undefined,
    };
  } catch {
    return null;
  }
}
