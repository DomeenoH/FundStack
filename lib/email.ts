import nodemailer from 'nodemailer';
import { getConfig } from './config';
import type { SiteConfig } from './config-shared';
import {
  EmailTemplateData,
  EmailTemplateName,
  renderEmailTemplate,
} from './email-template';

export type { EmailTemplateData, EmailTemplateName } from './email-template';

export async function sendEmail(
  to: string,
  subject: string,
  html: string,
  config?: SiteConfig,
): Promise<boolean> {
  try {
    const siteConfig = config || await getConfig();
    const emailConfig = siteConfig.email_config;

    if (!emailConfig?.enabled) return false;

    const provider = emailConfig.provider || process.env.EMAIL_PROVIDER || 'smtp';
    let transportConfig: Record<string, unknown>;

    if (provider === 'resend') {
      transportConfig = {
        host: 'smtp.resend.com',
        port: 465,
        secure: true,
        auth: {
          user: 'resend',
          pass: emailConfig.apiKey || process.env.EMAIL_API_KEY || emailConfig.auth_pass,
        },
      };
    } else if (provider === 'sendgrid') {
      transportConfig = {
        host: 'smtp.sendgrid.net',
        port: 587,
        secure: false,
        auth: {
          user: 'apikey',
          pass: emailConfig.apiKey || process.env.EMAIL_API_KEY || emailConfig.auth_pass,
        },
      };
    } else {
      transportConfig = {
        host: emailConfig.host || process.env.SMTP_HOST,
        port: Number(emailConfig.port || process.env.SMTP_PORT || 465),
        secure: emailConfig.secure ?? (process.env.SMTP_SECURE === 'true'),
        auth: {
          user: emailConfig.auth_user || process.env.SMTP_USER,
          pass: emailConfig.auth_pass || process.env.SMTP_PASSWORD,
        },
      };
    }

    const auth = transportConfig.auth as { pass?: string } | undefined;
    if (!transportConfig.host || !auth?.pass) {
      console.warn('Email transporter config missing host or password');
      return false;
    }

    const transporter = nodemailer.createTransport(transportConfig);
    await transporter.sendMail({
      from: `"${emailConfig.from_name}" <${emailConfig.from_email}>`,
      to,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error('Email send failed:', error);
    return false;
  }
}

async function sendTemplateEmail(
  to: string,
  templateName: EmailTemplateName,
  data: EmailTemplateData,
): Promise<boolean> {
  try {
    const config = await getConfig();
    const rendered = renderEmailTemplate(config, templateName, data);
    if (!rendered) return false;
    return sendEmail(to, rendered.subject, rendered.html, config);
  } catch (error) {
    console.error('Template email send failed:', error);
    return false;
  }
}

export function sendDonationNotification(
  adminEmail: string,
  donationData: EmailTemplateData,
): Promise<boolean> {
  return sendTemplateEmail(adminEmail, 'donation_notification', donationData);
}

export function sendDonationConfirmation(
  userEmail: string,
  donationData: EmailTemplateData,
): Promise<boolean> {
  return sendTemplateEmail(userEmail, 'donation_confirmation', donationData);
}

export function sendDonationReply(
  userEmail: string,
  replyData: EmailTemplateData,
): Promise<boolean> {
  return sendTemplateEmail(userEmail, 'donation_reply', replyData);
}
