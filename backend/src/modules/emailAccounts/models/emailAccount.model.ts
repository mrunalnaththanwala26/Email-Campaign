import mongoose, { Schema } from 'mongoose';

export interface IEmailAccount {
  _id: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  provider: 'gmail' | 'smtp';
  label: string;
  email: string;
  googleRefreshTokenEnc?: string;
  smtpHost?: string;
  smtpPort?: number;
  createdAt: Date;
  updatedAt: Date;
}

const emailAccountSchema = new Schema<IEmailAccount>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    provider: { type: String, enum: ['gmail', 'smtp'], required: true },
    label: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    googleRefreshTokenEnc: { type: String, select: false },
    smtpHost: { type: String },
    smtpPort: { type: Number },
  },
  { timestamps: true },
);

emailAccountSchema.index({ ownerId: 1, email: 1 }, { unique: true });

export const EmailAccountModel = mongoose.model<IEmailAccount>('EmailAccount', emailAccountSchema);
