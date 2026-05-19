import { Router } from 'express';
import { requireAuth } from '../../../middlewares/auth.middleware';
import { validateBody } from '../../../middlewares/validate.middleware';
import * as ctrl from '../controllers/campaign.controller';
import { createCampaignSchema, updateCampaignSchema } from '../validation/campaign.validation';

const r = Router();

r.use(requireAuth);

r.get('/', ctrl.listCampaigns);
r.get('/:id/analytics', ctrl.analytics);
r.get('/:id', ctrl.getCampaign);
r.post('/', validateBody(createCampaignSchema), ctrl.createCampaign);
r.patch('/:id', validateBody(updateCampaignSchema), ctrl.updateCampaign);
r.delete('/:id', ctrl.deleteCampaign);
r.post('/:id/dispatch', ctrl.dispatchCampaign);

export default r;
