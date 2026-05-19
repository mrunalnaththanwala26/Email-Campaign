import { Router } from 'express';
import * as ctrl from '../controllers/tracking.controller';

const r = Router();

/**
 * Public tracking pixel — no auth.
 */
r.get('/open/:token', ctrl.openPixel);

export default r;
