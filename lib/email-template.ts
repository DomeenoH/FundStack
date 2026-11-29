import { getCreatorAvatarUrl } from './avatar-utils';
import type { EmailConfig, SiteConfig } from './config-shared';

export const EMAIL_TEMPLATE_NAMES = [
  'donation_notification',
  'donation_confirmation',
  'donation_reply',
] as const satisfies readonly (keyof EmailConfig['templates'])[];

export type EmailTemplateName = typeof EMAIL_TEMPLATE_NAMES[number];
export type EmailTemplateData = Record<string, unknown>;

export function isEmailTemplateName(value: unknown): value is EmailTemplateName {
  return EMAIL_TEMPLATE_NAMES.some(name => name === value);
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]!);
}

export function renderEmailTemplate(
  config: SiteConfig,
  templateName: EmailTemplateName,
  data: EmailTemplateData,
  siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
): { subject: string; html: string } | null {
  const template = config.email_config?.templates?.[templateName];
  if (!config.email_config?.enabled || !template?.enabled) return null;

  const baseUrl = /^https?:\/\//i.test(siteUrl) ? siteUrl : `https://${siteUrl}`;
  const avatar = getCreatorAvatarUrl(config.creator_avatar, config.creator_qq_number);
  const creatorAvatar = new URL(avatar, baseUrl).href;
  const values: EmailTemplateData = {
    ...data,
    creator_name: config.creator_name,
    creator_avatar: creatorAvatar,
  };

  // One pass prevents inserted values from becoming templates; callbacks preserve literal $&.
  const substitute = (source: string, html: boolean) => source.replace(
    /\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g,
    (placeholder, key: string) => {
      if (!Object.prototype.hasOwnProperty.call(values, key)) return placeholder;
      const text = String(values[key] ?? '');
      return html ? escapeHtml(text) : text.replace(/[\r\n]+/g, ' ');
    },
  );

  return {
    subject: substitute(template.subject, false),
    html: substitute(template.body, true),
  };
}
