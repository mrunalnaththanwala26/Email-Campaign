import type { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import mongoose from 'mongoose';
import type { AuthRequest } from '../../../middlewares/auth.middleware';
import { ApiError } from '../../../utils/ApiError';
import { catchAsync } from '../../../utils/catchAsync';
import { CampaignService } from '../services/campaign.service';
import type { ICampaign, ICampaignStep } from '../models/campaign.model';

const service = new CampaignService();

function requireUserId(req: AuthRequest): string {
  const id = req.user?.sub;
  if (!id) throw ApiError.unauthorized();
  return id;
}

export const listCampaigns = catchAsync(async (req: AuthRequest, res: Response) => {
  const ownerId = requireUserId(req);
  const rows = await service.list(ownerId);
  res.json({ success: true, data: rows });
});

export const getCampaign = catchAsync(async (req: AuthRequest, res: Response) => {
  const ownerId = requireUserId(req);
  const row = await service.get(ownerId, req.params.id);
  res.json({ success: true, data: row });
});

export const createCampaign = catchAsync(async (req: AuthRequest, res: Response) => {
  const ownerId = requireUserId(req);
  const body = req.body as {
    title: string;
    steps: {
      stepId?: string;
      order: number;
      subject: string;
      htmlBody: string;
      templateId?: string;
    }[];
    contactIds?: string[];
    emailAccountId?: string;
    scheduledAt?: string;
    skipWeekends?: boolean;
    status?: string;
  };

  const steps: ICampaignStep[] = body.steps.map((s, i) => ({
    stepId: s.stepId ?? uuidv4(),
    order: s.order ?? i,
    subject: s.subject,
    htmlBody: s.htmlBody,
    templateId: s.templateId ? new mongoose.Types.ObjectId(s.templateId) : undefined,
  }));

  const row = await service.create(ownerId, {
    title: body.title,
    steps,
    contactIds: (body.contactIds ?? []).map((id) => new mongoose.Types.ObjectId(id)),
    emailAccountId: body.emailAccountId ? new mongoose.Types.ObjectId(body.emailAccountId) : undefined,
    scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : undefined,
    skipWeekends: body.skipWeekends,
    status: body.status as ICampaign['status'] | undefined,
  });

  res.status(201).json({ success: true, data: row });
});

export const updateCampaign = catchAsync(async (req: AuthRequest, res: Response) => {
  const ownerId = requireUserId(req);
  const patch = req.body as Record<string, unknown>;
  if (Array.isArray(patch.steps)) {
    patch.steps = (patch.steps as ICampaignStep[]).map((s, i) => ({
      ...s,
      stepId: s.stepId ?? uuidv4(),
      order: s.order ?? i,
      templateId: s.templateId ? new mongoose.Types.ObjectId(String(s.templateId)) : undefined,
    }));
  }
  if (Array.isArray(patch.contactIds)) {
    patch.contactIds = (patch.contactIds as string[]).map((id) => new mongoose.Types.ObjectId(id));
  }
  if (patch.emailAccountId) patch.emailAccountId = new mongoose.Types.ObjectId(String(patch.emailAccountId));
  const row = await service.update(ownerId, req.params.id, patch as never);
  res.json({ success: true, data: row });
});

export const deleteCampaign = catchAsync(async (req: AuthRequest, res: Response) => {
  const ownerId = requireUserId(req);
  await service.remove(ownerId, req.params.id);
  res.json({ success: true, message: 'Deleted' });
});

export const dispatchCampaign = catchAsync(async (req: AuthRequest, res: Response) => {
  const ownerId = requireUserId(req);
  const result = await service.dispatch(ownerId, req.params.id);
  res.json({ success: true, data: result });
});

export const analytics = catchAsync(async (req: AuthRequest, res: Response) => {
  const ownerId = requireUserId(req);
  const stats = await service.getAnalytics(ownerId, req.params.id);
  res.json({ success: true, data: stats });
});
