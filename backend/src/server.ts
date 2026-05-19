import mongoose from 'mongoose';
import { config } from './config';
import { createApp } from './app';
import { getChannel } from './queues/rabbit.connection';
import { startCampaignScheduler } from './scheduler/cron.scheduler';

async function bootstrap(): Promise<void> {
  await mongoose.connect(config.dbUri);
  console.info('[MongoDB] Connected');

  await getChannel().catch((e) => console.warn('[RabbitMQ] Warmup failed — will retry on publish:', e.message));

  const app = createApp();
  app.listen(config.port, () => {
    console.info(`[API] Listening on ${config.port} ${config.apiPrefix}`);
  });

  startCampaignScheduler();
}

bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
