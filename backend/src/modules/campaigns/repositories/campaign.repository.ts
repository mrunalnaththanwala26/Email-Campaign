import type { ICampaign } from '../models/campaign.model';
import { CampaignModel } from '../models/campaign.model';

export class CampaignRepository {
  async create(data: Partial<ICampaign>): Promise<ICampaign> {
    const doc = await CampaignModel.create(data);
    return doc.toObject() as ICampaign;
  }

  async findById(id: string): Promise<ICampaign | null> {
    const doc = await CampaignModel.findOne({ _id: id, deletedAt: null }).exec();
    return doc ? (doc.toObject() as ICampaign) : null;
  }

  async listByOwner(ownerId: string, skip = 0, limit = 50): Promise<ICampaign[]> {
    const docs = await CampaignModel.find({ ownerId, deletedAt: null })
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();
    return docs.map((d) => d.toObject() as ICampaign);
  }

  async updateById(id: string, ownerId: string, patch: Partial<ICampaign>): Promise<ICampaign | null> {
    const doc = await CampaignModel.findOneAndUpdate(
      { _id: id, ownerId, deletedAt: null },
      { $set: patch },
      { new: true },
    ).exec();
    return doc ? (doc.toObject() as ICampaign) : null;
  }

  async softDelete(id: string, ownerId: string): Promise<boolean> {
    const res = await CampaignModel.findOneAndUpdate(
      { _id: id, ownerId, deletedAt: null },
      { $set: { deletedAt: new Date(), status: 'cancelled' } },
    ).exec();
    return !!res;
  }

  async findScheduledDue(before: Date): Promise<ICampaign[]> {
    const docs = await CampaignModel.find({
      status: 'scheduled',
      scheduledAt: { $lte: before },
      deletedAt: null,
    }).exec();
    return docs.map((d) => d.toObject() as ICampaign);
  }
}
