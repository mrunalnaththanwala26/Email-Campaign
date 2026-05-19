import jwt, { type SignOptions } from 'jsonwebtoken';
import { config } from '../config';

export interface AccessPayload {
  sub: string;
  email: string;
}

export interface RefreshPayload {
  sub: string;
  tokenVersion?: number;
}

export function signAccessToken(payload: AccessPayload): string {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtAccessExpires,
  } as SignOptions);
}

export function signRefreshToken(payload: RefreshPayload): string {
  return jwt.sign(payload, config.jwtRefreshSecret, {
    expiresIn: config.jwtRefreshExpires,
  } as SignOptions);
}

export function verifyAccessToken(token: string): AccessPayload {
  return jwt.verify(token, config.jwtSecret) as AccessPayload;
}

export function verifyRefreshToken(token: string): RefreshPayload {
  return jwt.verify(token, config.jwtRefreshSecret) as RefreshPayload;
}
