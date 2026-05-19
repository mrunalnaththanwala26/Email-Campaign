import mongoose, { Schema } from 'mongoose';

export type EmailDeliveryStatus = 'queued' | 'sent' | 'failed' | 'opened';

export interface IEmailHistory {
  _id: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  campaignId: mongoose.Types.ObjectId;
  contactId: mongoose.Types.ObjectId;
  stepId: string;
  jobId: string;
  to: string;
  subject: string;
  status: EmailDeliveryStatus;
  errorMessage?: string;
  sentAt?: Date;
  openedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const emailHistorySchema = new Schema<IEmailHistory>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    campaignId: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true, index: true },
    contactId: { type: Schema.Types.ObjectId, ref: 'Contact', required: true, index: true },
    stepId: { type: String, required: true },
    jobId: { type: String, required: true, index: true },
    to: { type: String, required: true },
    subject: { type: String, required: true },
    status: {
      type: String,
      enum: ['queued', 'sent', 'failed', 'opened'],
      default: 'queued',
    },
    errorMessage: { type: String },
    sentAt: { type: Date },
    openedAt: { type: Date },
  },
  { timestamps: true },
);

emailHistorySchema.index({ campaignId: 1, contactId: 1, stepId: 1 });

export const EmailHistoryModel = mongoose.model<IEmailHistory>('EmailHistory', emailHistorySchema);
