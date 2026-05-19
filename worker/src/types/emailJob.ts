export interface EmailJobMessage {
  jobId: string;
  campaignId: string;
  contactId: string;
  stepId?: string;
  to: string;
  subject: string;
  html: string;
  from?: string;
  replyTo?: string;
  emailAccountId?: string;
  retryCount?: number;
  meta?: Record<string, string>;
  dlqReason?: string;
}
