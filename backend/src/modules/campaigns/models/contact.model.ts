import mongoose, { Schema } from 'mongoose';

export interface IContact {
  _id: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  email: string;
  firstName?: string;
  lastName?: string;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const contactSchema = new Schema<IContact>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },
    tags: [{ type: String, trim: true }],
  },
  { timestamps: true },
);

contactSchema.index({ ownerId: 1, email: 1 }, { unique: true });

export const ContactModel = mongoose.model<IContact>('Contact', contactSchema);
