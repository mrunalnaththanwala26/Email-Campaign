import mongoose from 'mongoose';
import type { Channel, ConsumeMessage } from 'amqplib';
import { config } from './config';
import { EmailHistoryModel } from './models/emailHistory.model';
import { EmailAccountModel } from './models/emailAccount.model';
import type { EmailJobMessage } from './types/emailJob';
import { EXCHANGE, RK_DLQ, RK_RETRY, RK_SEND, Q_SEND, getChannel, publish } from './rabbit';
import { createTransportForJob } from './mailer';

let lastSendAt = 0;

async function upsertQueued(job: EmailJobMessage, ownerId: string): Promise<void> {
  await EmailHistoryModel.findOneAndUpdate(
    { jobId: job.jobId },
    {
      ownerId: new mongoose.Types.ObjectId(ownerId),
      campaignId: new mongoose.Types.ObjectId(job.campaignId),
      contactId: new mongoose.Types.ObjectId(job.contactId),
      stepId: job.stepId ?? '',
      jobId: job.jobId,
      to: job.to,
      subject: job.subject,
      status: 'queued',
    },
    { upsert: true, new: true },
  ).exec();
}

async function handleSuccess(job: EmailJobMessage): Promise<void> {
  await EmailHistoryModel.updateOne(
    { jobId: job.jobId },
    { $set: { status: 'sent', sentAt: new Date(), errorMessage: undefined } },
  ).exec();
}

async function handleFailure(job: EmailJobMessage, err: unknown): Promise<void> {
  const msg = err instanceof Error ? err.message : String(err);
  await EmailHistoryModel.updateOne(
    { jobId: job.jobId },
    { $set: { status: 'failed', errorMessage: msg } },
  ).exec();
}

async function publishRetry(ch: Channel, job: EmailJobMessage): Promise<void> {
  const next: EmailJobMessage = {
    ...job,
    retryCount: (job.retryCount ?? 0) + 1,
  };
  publish(ch, RK_RETRY, Buffer.from(JSON.stringify(next)));
}

async function publishDlq(ch: Channel, job: EmailJobMessage, reason: string): Promise<void> {
  const payload: EmailJobMessage = { ...job, dlqReason: reason };
  publish(ch, RK_DLQ, Buffer.from(JSON.stringify(payload)));
}

async function processMessage(ch: Channel, msg: ConsumeMessage | null): Promise<void> {
  if (!msg) return;

  let job: EmailJobMessage;
  try {
    job = JSON.parse(msg.content.toString()) as EmailJobMessage;
  } catch {
    ch.nack(msg, false, false);
    return;
  }

  const ownerId = job.meta?.ownerId;
  if (!ownerId) {
    await publishDlq(ch, job, 'missing_meta_ownerId');
    ch.ack(msg);
    return;
  }

  await upsertQueued(job, ownerId);

  const now = Date.now();
  const wait = Math.max(0, config.rateLimitMs - (now - lastSendAt));
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));

  try {
    let account = null as import('./models/emailAccount.model').IEmailAccount | null;
    if (job.emailAccountId) {
      account = await EmailAccountModel.findById(job.emailAccountId).select('+googleRefreshTokenEnc').exec();
    }

    const transport = await createTransportForJob(account);
    const fromAddr = job.from ?? account?.email ?? config.smtp.user;

    await transport.sendMail({
      from: fromAddr,
      to: job.to,
      subject: job.subject,
      html: job.html,
      replyTo: job.replyTo,
    });

    lastSendAt = Date.now();
    await handleSuccess(job);
    ch.ack(msg);
  } catch (e) {
    const retries = job.retryCount ?? 0;
    if (retries >= config.maxRetries) {
      await handleFailure(job, e);
      await publishDlq(ch, job, e instanceof Error ? e.message : String(e));
      ch.ack(msg);
    } else {
      await publishRetry(ch, job);
      ch.ack(msg);
    }
  }
}

async function bootstrap(): Promise<void> {
  await mongoose.connect(config.dbUri);
  console.info('[worker] MongoDB connected');

  const ch = await getChannel();
  await ch.prefetch(config.prefetch);

  await ch.consume(Q_SEND, (m) => void processMessage(ch, m));
  console.info(`[worker] Consuming ${Q_SEND} (exchange ${EXCHANGE}, rk ${RK_SEND})`);

  process.on('SIGTERM', async () => {
    await mongoose.disconnect().catch(() => undefined);
    process.exit(0);
  });
}

bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
