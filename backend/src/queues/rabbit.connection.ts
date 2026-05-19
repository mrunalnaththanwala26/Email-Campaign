import type { Channel, ChannelModel } from 'amqplib';
import { connect } from 'amqplib';
import { config } from '../config';

let conn: ChannelModel | undefined;
let channel: Channel | undefined;

export const EXCHANGE = 'email_exchange';
export const RK_SEND = 'email.send';
export const RK_RETRY = 'email.retry';
export const RK_DLQ = 'email.dlq';

export const Q_SEND = 'email_send_queue';
export const Q_RETRY = 'email_retry_queue';
export const Q_DLQ = 'email_dlq';

export async function getChannel(): Promise<Channel> {
  if (channel) return channel;
  const connection = await connect(config.rabbitmqUrl);
  conn = connection;
  const ch = await connection.createChannel();
  channel = ch;
  await ch.assertExchange(EXCHANGE, 'topic', { durable: true });
  await ch.assertQueue(Q_SEND, { durable: true });
  await ch.assertQueue(Q_RETRY, {
    durable: true,
    arguments: {
      'x-message-ttl': 60000,
      'x-dead-letter-exchange': EXCHANGE,
      'x-dead-letter-routing-key': RK_SEND,
    },
  });
  await ch.assertQueue(Q_DLQ, { durable: true });

  await ch.bindQueue(Q_SEND, EXCHANGE, RK_SEND);
  await ch.bindQueue(Q_RETRY, EXCHANGE, RK_RETRY);
  await ch.bindQueue(Q_DLQ, EXCHANGE, RK_DLQ);

  connection.on('error', (err) => console.error('[RabbitMQ]', err));
  connection.on('close', () => {
    channel = undefined;
    conn = undefined;
  });

  return ch;
}

export async function closeRabbit(): Promise<void> {
  await channel?.close().catch(() => undefined);
  const root = conn as ChannelModel & { close?: () => Promise<void> };
  await root?.close?.()?.catch(() => undefined);
  channel = undefined;
  conn = undefined;
}
