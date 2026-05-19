import Joi from 'joi';

const stepSchema = Joi.object({
  stepId: Joi.string().min(8).max(64).optional(),
  order: Joi.number().integer().min(0).required(),
  subject: Joi.string().max(998).required(),
  htmlBody: Joi.string().max(1024 * 512).required(),
  templateId: Joi.string().hex().length(24).optional(),
});

export const createCampaignSchema = Joi.object({
  title: Joi.string().min(1).max(200).required(),
  steps: Joi.array().items(stepSchema).min(1).required(),
  contactIds: Joi.array().items(Joi.string().hex().length(24)).default([]),
  emailAccountId: Joi.string().hex().length(24).optional(),
  scheduledAt: Joi.date().iso().optional(),
  skipWeekends: Joi.boolean().optional(),
  status: Joi.string().valid('draft', 'scheduled').optional(),
});

export const updateCampaignSchema = Joi.object({
  title: Joi.string().min(1).max(200),
  steps: Joi.array().items(stepSchema).min(1),
  contactIds: Joi.array().items(Joi.string().hex().length(24)),
  emailAccountId: Joi.string().hex().length(24).allow(null),
  scheduledAt: Joi.date().iso().allow(null),
  skipWeekends: Joi.boolean(),
  status: Joi.string().valid('draft', 'scheduled', 'paused', 'sending', 'completed', 'cancelled'),
}).min(1);
