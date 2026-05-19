import mongoose from 'mongoose';
import type { IContact } from '../models/contact.model';
import { ContactModel } from '../models/contact.model';

export class ContactRepository {
  async findByIdsForOwner(ids: string[], ownerId: string): Promise<IContact[]> {
    const objectIds = ids.filter((id) => mongoose.Types.ObjectId.isValid(id)).map((id) => new mongoose.Types.ObjectId(id));
    if (!objectIds.length) return [];
    const docs = await ContactModel.find({
      _id: { $in: objectIds },
      ownerId: new mongoose.Types.ObjectId(ownerId),
    }).exec();
    return docs.map((d) => d.toObject() as IContact);
  }
}
