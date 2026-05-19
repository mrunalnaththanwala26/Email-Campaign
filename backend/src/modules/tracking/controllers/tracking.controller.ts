import type { Response } from 'express';
import type { Request } from 'express';
import mongoose from 'mongoose';
import { catchAsync } from '../../../utils/catchAsync';
import { verifyTrackingToken } from '../../../utils/trackingToken';
import { EmailHistoryModel } from '../../campaigns/models/emailHistory.model';

const PIXEL = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
  'base64',
);

export const openPixel = catchAsync(async (req: Request, res: Response) => {
  const token = req.params.token;
  const payload = verifyTrackingToken(decodeURIComponent(token));

  res.setHeader('Content-Type', 'image/gif');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  if (payload) {
    await EmailHistoryModel.updateOne(
      {
        campaignId: new mongoose.Types.ObjectId(payload.campaignId),
        contactId: new mongoose.Types.ObjectId(payload.contactId),
        stepId: payload.stepId ?? '',
        openedAt: { $exists: false },
      },
      { $set: { openedAt: new Date(), status: 'opened' } },
    ).exec();
  }

  res.status(200).send(PIXEL);
});
