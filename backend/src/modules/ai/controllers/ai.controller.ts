import type { Response } from 'express';
import type { AuthRequest } from '../../../middlewares/auth.middleware';
import { catchAsync } from '../../../utils/catchAsync';
import { AiService } from '../services/ai.service';

const ai = new AiService();

export const generateEmail = catchAsync(async (req: AuthRequest, res: Response) => {
  const { prompt, tone } = req.body as { prompt: string; tone?: string };
  const result = await ai.generateEmail(prompt, tone);
  res.json({ success: true, data: result });
});
