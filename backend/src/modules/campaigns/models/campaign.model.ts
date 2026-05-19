import mongoose, { Schema } from 'mongoose';

export type CampaignStatus = 'draft' | 'scheduled' | 'sending' | 'paused' | 'completed' | 'cancelled';

export interface ICampaignStep {
  stepId: string;
  order: number;
  subject: string;
  htmlBody: string;
  templateId?: mongoose.Types.ObjectId;
}

export interface ICampaign {
  _id: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  title: string;
  steps: ICampaignStep[];
  contactIds: mongoose.Types.ObjectId[];
  emailAccountId?: mongoose.Types.ObjectId;
  status: CampaignStatus;
  scheduledAt?: Date;
  skipWeekends: boolean;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const stepSchema = new Schema<ICampaignStep>(
  {
    stepId: { type: String, required: true },
    order: { type: Number, required: true },
    subject: { type: String, required: true },
    htmlBody: { type: String, required: true },
    templateId: { type: Schema.Types.ObjectId, ref: 'EmailTemplate' },
  },
  { _id: false },
);

const campaignSchema = new Schema<ICampaign>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    steps: { type: [stepSchema], required: true },
    contactIds: [{ type: Schema.Types.ObjectId, ref: 'Contact' }],
    emailAccountId: { type: Schema.Types.ObjectId, ref: 'EmailAccount' },
    status: {
      type: String,
      enum: ['draft', 'scheduled', 'sending', 'paused', 'completed', 'cancelled'],
      default: 'draft',
    },
    scheduledAt: { type: Date },
    skipWeekends: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

campaignSchema.index({ ownerId: 1, status: 1, scheduledAt: 1 });
campaignSchema.index({ title: 'text' });

export const CampaignModel = mongoose.model<ICampaign>('Campaign', campaignSchema);
