import type { Response } from 'express';
import { catchAsync } from '../../../utils/catchAsync';
import type { AuthRequest } from '../../../middlewares/auth.middleware';
import { AuthService } from '../services/auth.service';
import { UserRepository } from '../repositories/user.repository';

const authService = new AuthService();
const users = new UserRepository();

export const register = catchAsync(async (req: AuthRequest, res: Response) => {
  const { email, password, name } = req.body as { email: string; password: string; name: string };
  const result = await authService.register(email, password, name);
  res.status(201).json({ success: true, data: result });
});

export const login = catchAsync(async (req: AuthRequest, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };
  const result = await authService.login(email, password);
  res.json({ success: true, data: result });
});

export const refresh = catchAsync(async (req: AuthRequest, res: Response) => {
  const { refreshToken } = req.body as { refreshToken: string };
  const tokens = await authService.refresh(refreshToken);
  res.json({ success: true, data: tokens });
});

export const logout = catchAsync(async (req: AuthRequest, res: Response) => {
  const id = req.user?.sub;
  if (!id) {
    res.status(401).json({ success: false, message: 'Unauthorized' });
    return;
  }
  await authService.logout(id);
  res.json({ success: true, message: 'Logged out' });
});

export const forgotPassword = catchAsync(async (req: AuthRequest, res: Response) => {
  const { email } = req.body as { email: string };
  await authService.forgotPassword(email);
  res.json({ success: true, message: 'If the email exists, a reset link has been sent' });
});

export const resetPassword = catchAsync(async (req: AuthRequest, res: Response) => {
  const { token, password } = req.body as { token: string; password: string };
  await authService.resetPassword(token, password);
  res.json({ success: true, message: 'Password updated' });
});

export const me = catchAsync(async (req: AuthRequest, res: Response) => {
  const id = req.user?.sub;
  if (!id) {
    res.status(401).json({ success: false, message: 'Unauthorized' });
    return;
  }
  const user = await users.findById(id);
  if (!user) {
    res.status(404).json({ success: false, message: 'User not found' });
    return;
  }
  res.json({
    success: true,
    data: {
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
      },
    },
  });
});
