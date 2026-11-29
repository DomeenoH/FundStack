import test from 'node:test';
import assert from 'node:assert/strict';

import { DEFAULT_CONFIG } from '../lib/config-shared';
import { isEmailTemplateName, renderEmailTemplate } from '../lib/email-template';

test('email template names are restricted to configured notification templates', () => {
  assert.equal(isEmailTemplateName('donation_notification'), true);
  assert.equal(isEmailTemplateName('donation_confirmation'), true);
  assert.equal(isEmailTemplateName('donation_reply'), true);
  assert.equal(isEmailTemplateName('bulk-message'), false);
});

test('email template rendering escapes values and preserves unresolved placeholders', () => {
  const config = {
    ...DEFAULT_CONFIG,
    creator_name: 'Creator',
    email_config: {
      ...DEFAULT_CONFIG.email_config!,
      enabled: true,
      templates: {
        ...DEFAULT_CONFIG.email_config!.templates,
        donation_reply: {
          enabled: true,
          subject: 'Reply for {user_name} {missing}',
          body: '<p>{reply_content}</p><p>{creator_name}</p>',
        },
      },
    },
  };

  const rendered = renderEmailTemplate(config, 'donation_reply', {
    user_name: 'A <B>',
    reply_content: 'Hello & goodbye',
  }, 'https://example.test');

  assert.deepEqual(rendered, {
    subject: 'Reply for A <B> {missing}',
    html: '<p>Hello &amp; goodbye</p><p>Creator</p>',
  });
});

test('disabled email configuration does not render or send a template', () => {
  const rendered = renderEmailTemplate(DEFAULT_CONFIG, 'donation_reply', { user_name: 'A' });
  assert.equal(rendered, null);
});
