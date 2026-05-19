import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../../../config';
import { ApiError } from '../../../utils/ApiError';
import { publishEmailSend } from '../../../queues/email.producer';
import type { EmailJobMessage } from '../../../queues/email.producer';
import { signTrackingToken } from '../../../utils/trackingToken';
import { buildOpenTrackingUrl, injectTrackingPixel } from '../../../utils/injectTrackingPixel';
import type { ICampaign } from '../models/campaign.model';
import { CampaignRepository } from '../repositories/campaign.repository';
import { ContactRepository } from '../repositories/contact.repository';
import { EmailHistoryModel } from '../models/emailHistory.model';

const BATCH_PAUSE_MS = Number(process.env.RABBIT_PUBLISH_PAUSE_MS ?? '10');
const MAX_RECIPIENTS_PER_DISPATCH = Number(process.env.MAX_RECIPIENTS_PER_DISPATCH ?? '5000');

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export class CampaignService {
  constructor(
    private readonly campaigns = new CampaignRepository(),
    private readonly contacts = new ContactRepository(),
  ) {}

  async list(ownerId: string): Promise<ICampaign[]> {
    return this.campaigns.listByOwner(ownerId);
  }

  async get(ownerId: string, id: string): Promise<ICampaign> {
    const c = await this.campaigns.findById(id);
    if (!c || c.ownerId.toString() !== ownerId) throw ApiError.notFound('Campaign not found');
    return c;
  }

  async create(ownerId: string, data: Partial<ICampaign>): Promise<ICampaign> {
    const status = data.status ?? (data.scheduledAt ? 'scheduled' : 'draft');
    return this.campaigns.create({
      ...data,
      ownerId: new mongoose.Types.ObjectId(ownerId),
      status: status as ICampaign['status'],
    });
  }

  async update(ownerId: string, id: string, patch: Partial<ICampaign>): Promise<ICampaign> {
    await this.get(ownerId, id);
    const updated = await this.campaigns.updateById(id, ownerId, patch);
    if (!updated) throw ApiError.notFound('Campaign not found');
    return updated;
  }

  async remove(ownerId: string, id: string): Promise<void> {
    const ok = await this.campaigns.softDelete(id, ownerId);
    if (!ok) throw ApiError.notFound('Campaign not found');
  }

  /**
   * Queues email jobs for all contacts × steps. Applies soft rate limiting between publishes.
   */
  async dispatch(ownerId: string, campaignId: string): Promise<{ queued: number }> {
    const campaign = await this.get(ownerId, campaignId);
    if (campaign.status === 'paused') throw ApiError.badRequest('Campaign is paused');

    const contactIds = campaign.contactIds.map((id) => id.toString());
    if (contactIds.length * campaign.steps.length > MAX_RECIPIENTS_PER_DISPATCH) {
      throw ApiError.badRequest('Campaign too large for single dispatch; increase MAX_RECIPIENTS_PER_DISPATCH');
    }

    const contacts = await this.contacts.findByIdsForOwner(contactIds, ownerId);
    if (!contacts.length) throw ApiError.badRequest('No valid contacts selected');

    const sortedSteps = [...campaign.steps].sort((a, b) => a.order - b.order);
    let queued = 0;

    for (const step of sortedSteps) {
      for (const contact of contacts) {
        const jobId = uuidv4();
        const token = signTrackingToken({
          campaignId: campaign._id.toString(),
          contactId: contact._id.toString(),
          stepId: step.stepId,
        });
        const pixelUrl = buildOpenTrackingUrl(token);
        const html = injectTrackingPixel(step.htmlBody, pixelUrl);

        const job: EmailJobMessage = {
          jobId,
          campaignId: campaign._id.toString(),
          contactId: contact._id.toString(),
          stepId: step.stepId,
          to: contact.email,
          subject: step.subject,
          html,
          emailAccountId: campaign.emailAccountId?.toString(),
          meta: {
            ownerId,
            trackingPublicUrl: config.trackingPublicUrl,
          },
        };

        await publishEmailSend(job);
        queued += 1;

        if (BATCH_PAUSE_MS > 0) await sleep(BATCH_PAUSE_MS);
      }
    }

    await this.campaigns.updateById(campaignId, ownerId, { status: 'sending' });

    return { queued };
  }

  async getAnalytics(ownerId: string, campaignId: string) {
    await this.get(ownerId, campaignId);
    const oid = new mongoose.Types.ObjectId(campaignId);
    const [sent, failed, opened] = await Promise.all([
      EmailHistoryModel.countDocuments({ campaignId: oid, status: 'sent' }),
      EmailHistoryModel.countDocuments({ campaignId: oid, status: 'failed' }),
      EmailHistoryModel.countDocuments({ campaignId: oid, status: 'opened' }),
    ]);
    return { sent, failed, opened, queued: await EmailHistoryModel.countDocuments({ campaignId: oid, status: 'queued' }) };
  }
}
