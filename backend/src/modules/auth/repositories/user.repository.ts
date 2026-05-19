import type { FilterQuery } from 'mongoose';
import type { IUser } from '../models/user.model';
import { UserModel } from '../models/user.model';

export class UserRepository {
  async findByEmail(email: string, withPassword = false): Promise<IUser | null> {
    const q = UserModel.findOne({ email: email.toLowerCase() });
    if (withPassword) q.select('+passwordHash');
    const doc = await q.exec();
    return doc ? (doc.toObject({ getters: true }) as IUser) : null;
  }

  async findById(id: string): Promise<IUser | null> {
    const doc = await UserModel.findById(id).exec();
    return doc ? (doc.toObject({ getters: true }) as IUser) : null;
  }

  async findOne(filter: FilterQuery<IUser>): Promise<IUser | null> {
    const doc = await UserModel.findOne(filter).exec();
    return doc ? (doc.toObject({ getters: true }) as IUser) : null;
  }

  async incrementRefreshVersion(id: string): Promise<void> {
    await UserModel.findByIdAndUpdate(id, { $inc: { refreshTokenVersion: 1 } }).exec();
  }
}
