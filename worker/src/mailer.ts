import nodemailer from 'nodemailer';
import { OAuth2Client } from 'google-auth-library';
import { config } from './config';
import { decryptSecret } from './cryptoVault';
import type { IEmailAccount } from './models/emailAccount.model';

export async function createTransportForJob(account?: IEmailAccount | null): Promise<nodemailer.Transporter> {
  if (account?.provider === 'gmail' && account.googleRefreshTokenEnc) {
    const refreshToken = decryptSecret(account.googleRefreshTokenEnc);
    const oauth2 = new OAuth2Client(config.googleClientId, config.googleClientSecret);
    oauth2.setCredentials({ refresh_token: refreshToken });

    const access = await oauth2.getAccessToken();
    const accessToken = access.token ?? '';
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        type: 'OAuth2',
        user: account.email,
        clientId: config.googleClientId,
        clientSecret: config.googleClientSecret,
        refreshToken,
        accessToken,
      },
    });
  }

  if (!config.smtp.host || !config.smtp.user) {
    throw new Error('SMTP is not configured (SMTP_HOST/SMTP_USER)');
  }

  return nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    auth: { user: config.smtp.user, pass: config.smtp.pass },
  });
}
