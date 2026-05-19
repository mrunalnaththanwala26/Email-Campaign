import mongoose, { Schema } from 'mongoose';

export interface IEmailAccount {
  _id: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  provider: 'gmail' | 'smtp';
  label: string;
  email: string;
  googleRefreshTokenEnc?: string;
}

const emailAccountSchema = new Schema<IEmailAccount>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    provider: { type: String, enum: ['gmail', 'smtp'], required: true },
    label: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    googleRefreshTokenEnc: { type: String, select: false },
  },
  { timestamps: true },
);

export const EmailAccountModel = mongoose.model<IEmailAccount>('EmailAccount', emailAccountSchema);
