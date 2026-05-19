import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import type { AccessPayload } from '../utils/jwt';
import { verifyAccessToken } from '../utils/jwt';

export interface AuthRequest extends Request {
  user?: AccessPayload;
}

export function requireAuth(req: AuthRequest, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    next(ApiError.unauthorized('Missing bearer token'));
    return;
  }
  const token = header.slice(7);
  try {
    req.user = verifyAccessToken(token);
    next();
  } catch {
    next(ApiError.unauthorized('Invalid or expired token'));
  }
}
