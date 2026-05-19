import cron from 'node-cron';
import { config } from '../config';
import { acquireLock, releaseLock } from '../config/redis';
import { CampaignRepository } from '../modules/campaigns/repositories/campaign.repository';
import { CampaignService } from '../modules/campaigns/services/campaign.service';

const LOCK_KEY = 'cron:scheduler:campaign';
const LOCK_TTL = 55;

function isWeekend(d: Date): boolean {
  const day = d.getUTCDay();
  return day === 0 || day === 6;
}

export function startCampaignScheduler(): void {
  if (!config.cronSchedulerEnabled) return;

  const campaigns = new CampaignRepository();
  const campaignService = new CampaignService();

  cron.schedule(
    '* * * * *',
    async () => {
      const acquired = await acquireLock(LOCK_KEY, LOCK_TTL);
      if (!acquired) return;

      try {
        const due = await campaigns.findScheduledDue(new Date());
        for (const c of due) {
          if (c.skipWeekends && isWeekend(new Date())) continue;
          const ownerId = c.ownerId.toString();
          await campaignService.dispatch(ownerId, c._id.toString());
        }
      } catch (e) {
        console.error('[Cron scheduler]', e);
      } finally {
        await releaseLock(LOCK_KEY);
      }
    },
    { timezone: 'UTC' },
  );

  console.info('[Cron] Campaign scheduler active (every minute, UTC)');
}
