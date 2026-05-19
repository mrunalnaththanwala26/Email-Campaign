import type { Channel } from 'amqplib';
import { EXCHANGE, RK_DLQ, RK_RETRY, RK_SEND, getChannel } from './rabbit.connection';

export interface EmailJobMessage {
  jobId: string;
  campaignId: string;
  contactId: string;
  stepId?: string;
  to: string;
  subject: string;
  html: string;
  from?: string;
  replyTo?: string;
  emailAccountId?: string;
  retryCount?: number;
  meta?: Record<string, string>;
  dlqReason?: string;
}

function publish(ch: Channel, rk: string, payload: EmailJobMessage, persistent = true): boolean {
  return ch.publish(EXCHANGE, rk, Buffer.from(JSON.stringify(payload)), {
    persistent,
    contentType: 'application/json',
  });
}

export async function publishEmailSend(job: EmailJobMessage): Promise<void> {
  const ch = await getChannel();
  const ok = publish(ch, RK_SEND, { ...job, retryCount: job.retryCount ?? 0 });
  if (!ok) {
    throw new Error('Failed to publish to email exchange (buffer full)');
  }
}

export async function publishEmailRetry(job: EmailJobMessage, delayViaRetryQueue = true): Promise<void> {
  const ch = await getChannel();
  const next: EmailJobMessage = {
    ...job,
    retryCount: (job.retryCount ?? 0) + 1,
  };
  const rk = delayViaRetryQueue ? RK_RETRY : RK_SEND;
  const ok = publish(ch, rk, next);
  if (!ok) throw new Error('Failed to publish retry');
}

export async function publishToDlq(job: EmailJobMessage, reason: string): Promise<void> {
  const ch = await getChannel();
  const body: EmailJobMessage = { ...job, dlqReason: reason };
  publish(ch, RK_DLQ, body);
}
