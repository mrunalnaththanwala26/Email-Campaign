import crypto from 'crypto';
import { ApiError } from '../../../utils/ApiError';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../../utils/jwt';
import type { IUser } from '../models/user.model';
import { hashPassword, UserModel, verifyPassword } from '../models/user.model';
import { UserRepository } from '../repositories/user.repository';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export class AuthService {
  constructor(private readonly users = new UserRepository()) {}

  private toPublic(user: IUser): PublicUser {
    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    };
  }

  async register(email: string, password: string, name: string): Promise<{ user: PublicUser } & AuthTokens> {
    const existing = await this.users.findByEmail(email);
    if (existing) throw ApiError.conflict('Email already registered');

    const passwordHash = await hashPassword(password);
    const created = await UserModel.create({
      email: email.toLowerCase(),
      passwordHash,
      name,
      role: 'user',
    });

    const user = created.toObject({ getters: true }) as IUser;
    const tokens = this.issueTokens(user);
    return { user: this.toPublic(user), ...tokens };
  }

  async login(email: string, password: string): Promise<{ user: PublicUser } & AuthTokens> {
    const doc = await UserModel.findOne({ email: email.toLowerCase() }).select('+passwordHash').exec();
    if (!doc) throw ApiError.unauthorized('Invalid credentials');

    const ok = await verifyPassword(password, doc.passwordHash);
    if (!ok) throw ApiError.unauthorized('Invalid credentials');

    const user = doc.toObject({ getters: true }) as IUser;
    const tokens = this.issueTokens(user);
    return { user: this.toPublic(user), ...tokens };
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw ApiError.unauthorized('Invalid refresh token');
    }

    const userDoc = await UserModel.findById(payload.sub).exec();
    if (!userDoc || (payload.tokenVersion ?? 0) !== userDoc.refreshTokenVersion) {
      throw ApiError.unauthorized('Refresh token revoked');
    }

    const user = userDoc.toObject({ getters: true }) as IUser;
    return this.issueTokens(user);
  }

  async logout(userId: string): Promise<void> {
    await this.users.incrementRefreshVersion(userId);
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await UserModel.findOne({ email: email.toLowerCase() }).exec();
    if (!user) return;

    const raw = crypto.randomBytes(32).toString('hex');
    const hash = crypto.createHash('sha256').update(raw).digest('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000);

    await UserModel.findByIdAndUpdate(user._id, {
      passwordResetToken: hash,
      passwordResetExpires: expires,
    }).exec();

    console.info(`[ForgotPassword] Reset token for ${email} (dev only): ${raw}`);
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await UserModel.findOne({
      passwordResetToken: hash,
      passwordResetExpires: { $gt: new Date() },
    }).exec();

    if (!user) throw ApiError.badRequest('Invalid or expired token');

    const passwordHash = await hashPassword(newPassword);
    await UserModel.findByIdAndUpdate(user._id, {
      passwordHash,
      passwordResetToken: null,
      passwordResetExpires: null,
      $inc: { refreshTokenVersion: 1 },
    }).exec();
  }

  private issueTokens(user: IUser): AuthTokens {
    const id = user._id.toString();
    return {
      accessToken: signAccessToken({ sub: id, email: user.email }),
      refreshToken: signRefreshToken({
        sub: id,
        tokenVersion: user.refreshTokenVersion ?? 0,
      }),
    };
  }
}
