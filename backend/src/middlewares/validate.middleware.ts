import type { NextFunction, Request, Response } from 'express';
import type { ObjectSchema } from 'joi';
import { ApiError } from '../utils/ApiError';

export function validateBody(schema: ObjectSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) {
      next(ApiError.badRequest('Validation failed', error.details.map((d) => d.message)));
      return;
    }
    req.body = value;
    next();
  };
}

export function validateQuery(schema: ObjectSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.query, { abortEarly: false, stripUnknown: true });
    if (error) {
      next(ApiError.badRequest('Validation failed', error.details.map((d) => d.message)));
      return;
    }
    req.query = value as typeof req.query;
    next();
  };
}
