import test from 'node:test';
import assert from 'node:assert/strict';

import { DEFAULT_CONFIG, type SiteConfig } from '../lib/config-shared';
import { toPublicConfig } from '../lib/public-config';

test('public config projection excludes email credentials and unknown fields', () => {
  const fixture = {
    ...DEFAULT_CONFIG,
    email_config: {
      ...DEFAULT_CONFIG.email_config!,
      auth_user: 'fixture-user',
      auth_pass: 'fixture-password',
      apiKey: 'fixture-api-key',
    },
    future_secret: 'fixture-future-secret',
    nested_secret: { token: 'fixture-token' },
  } as SiteConfig & Record<string, unknown>;

  const result = toPublicConfig(fixture);
  const serialized = JSON.stringify(result);

  assert.equal('email_config' in result, false);
  assert.equal('future_secret' in result, false);
  assert.equal('nested_secret' in result, false);
  assert.equal(serialized.includes('fixture-password'), false);
  assert.equal(serialized.includes('fixture-api-key'), false);
  assert.equal(serialized.includes('fixture-future-secret'), false);
  assert.equal(serialized.includes('fixture-token'), false);
});

test('public config projection preserves public UI settings', () => {
  const fixture = {
    ...DEFAULT_CONFIG,
    site_title: 'Fixture title',
    site_subtitles: ['First subtitle', 'Second subtitle'],
    payment_methods: [{ value: 'custom', label: 'Custom payment' }],
    donation_tips: ['Fixture tip'],
    footer: {
      enabled: true,
      text: 'Fixture footer',
      show_copyright: false,
      show_runtime: false,
      start_date: '2026-01-01',
    },
  };

  const result = toPublicConfig(fixture);

  assert.equal(result.site_title, 'Fixture title');
  assert.deepEqual(result.site_subtitles, ['First subtitle', 'Second subtitle']);
  assert.deepEqual(result.payment_methods, [{ value: 'custom', label: 'Custom payment' }]);
  assert.deepEqual(result.donation_tips, ['Fixture tip']);
  assert.deepEqual(result.footer, fixture.footer);
});
