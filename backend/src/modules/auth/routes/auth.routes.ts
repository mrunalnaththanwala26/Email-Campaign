import { Router } from 'express';
import { requireAuth } from '../../../middlewares/auth.middleware';
import { validateBody } from '../../../middlewares/validate.middleware';
import * as ctrl from '../controllers/auth.controller';
import {
  forgotSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
  resetSchema,
} from '../validation/auth.validation';

const r = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, name]
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *               name: { type: string }
 *     responses:
 *       201:
 *         description: Created
 */
r.post('/register', validateBody(registerSchema), ctrl.register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login
 *     security: []
 */
r.post('/login', validateBody(loginSchema), ctrl.login);
r.post('/refresh', validateBody(refreshSchema), ctrl.refresh);
r.post('/forgot-password', validateBody(forgotSchema), ctrl.forgotPassword);
r.post('/reset-password', validateBody(resetSchema), ctrl.resetPassword);

r.post('/logout', requireAuth, ctrl.logout);
r.get('/me', requireAuth, ctrl.me);

export default r;
