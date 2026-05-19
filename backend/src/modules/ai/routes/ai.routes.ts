import { Router } from 'express';
import Joi from 'joi';
import { requireAuth } from '../../../middlewares/auth.middleware';
import { validateBody } from '../../../middlewares/validate.middleware';
import * as ctrl from '../controllers/ai.controller';

const schema = Joi.object({
  prompt: Joi.string().min(10).max(4000).required(),
  tone: Joi.string().max(120).optional(),
});

const r = Router();
r.use(requireAuth);
r.post('/generate-email', validateBody(schema), ctrl.generateEmail);

export default r;
