import test from 'node:test';
import assert from 'node:assert/strict';

import { toPublicDonation, toPublicDonationDetail, toPublicDonorProfile, toPublicMergedDonor } from '../lib/public-donation';
import type { Donation, MergedDonor } from '../lib/donor-utils';

const donation: Donation = {
  id: 7,
  user_name: 'Test donor',
  user_email: 'private@example.com',
  user_url: 'https://example.com/profile',
  user_message: 'Thanks',
  amount: 12.5,
  payment_method: 'wechat',
  status: 'confirmed',
  created_at: new Date('2026-11-29T00:00:00.000Z'),
  reply_content: 'Thank you',
  reply_at: new Date('2026-11-29T01:00:00.000Z'),
};

test('public donation projection preserves display fields and excludes private metadata', () => {
  const result = toPublicDonation(donation);

  assert.deepEqual(result, {
    id: 7,
    user_name: 'Test donor',
    user_avatar_url: 'https://cravatar.cn/avatar/2a1454e724832f3b0d3b15c42b347401?s=40&d=identicon',
    user_contact_masked: 'pr*****@example.com',
    user_url: 'https://example.com/profile',
    amount: 12.5,
    payment_method: 'wechat',
    user_message: 'Thanks',
    created_at: '2026-11-29T00:00:00.000Z',
    status: 'confirmed',
    reply_content: 'Thank you',
    reply_at: new Date('2026-11-29T01:00:00.000Z'),
  });
  assert.equal('user_email' in result, false);
  assert.equal('user_ip' in result, false);
  assert.equal('user_agent' in result, false);
});

test('public avatar projection never embeds a QQ number', () => {
  const result = toPublicDonation({
    ...donation,
    user_email: '123456@qq.com',
  });

  assert.match(result.user_avatar_url, /^https:\/\/cravatar\.cn\/avatar\//);
  assert.equal(result.user_avatar_url.includes('dst_uin='), false);
  assert.equal(result.user_contact_masked, '12****@qq.com');
});

test('public detail projection preserves avatar and masked contact while excluding raw email', () => {
  const result = toPublicDonationDetail(donation);

  assert.equal(result.user_avatar_url, 'https://cravatar.cn/avatar/2a1454e724832f3b0d3b15c42b347401?s=64&d=identicon');
  assert.equal(result.user_contact_masked, 'pr*****@example.com');
  assert.equal('user_email' in result, false);
  assert.equal('user_ip' in result, false);
  assert.equal('user_agent' in result, false);
});

test('public donor profile preserves avatar without exposing raw email', () => {
  const donor: MergedDonor = {
    id: 'merged-7',
    user_name: 'Test donor',
    user_email: 'private@example.com',
    user_url: 'https://example.com/profile',
    total_amount: 25,
    donation_count: 2,
    last_donation_at: '2026-11-29T00:00:00.000Z',
    donations: [donation],
  };

  const result = toPublicDonorProfile(donor);

  assert.equal(result.user_avatar_url, 'https://cravatar.cn/avatar/2a1454e724832f3b0d3b15c42b347401?s=80&d=identicon');
  assert.equal('user_email' in result, false);
});

test('public merged donor projection keeps latest display data without email', () => {
  const donor: MergedDonor = {
    id: 'merged-7',
    user_name: 'Test donor',
    user_email: 'private@example.com',
    user_url: 'https://example.com/profile',
    total_amount: 25,
    donation_count: 2,
    last_donation_at: '2026-11-29T00:00:00.000Z',
    donations: [donation, { ...donation, id: 6, payment_method: 'alipay', user_message: 'Older' }],
  };

  const result = toPublicMergedDonor(donor);

  assert.deepEqual(result, {
    id: 'merged-7',
    user_name: 'Test donor',
    user_avatar_url: 'https://cravatar.cn/avatar/2a1454e724832f3b0d3b15c42b347401?s=40&d=identicon',
    user_contact_masked: 'pr*****@example.com',
    user_url: 'https://example.com/profile',
    amount: 25,
    payment_method: 'wechat',
    user_message: 'Thanks',
    created_at: '2026-11-29T00:00:00.000Z',
    status: 'confirmed',
    donation_count: 2,
  });
  assert.equal('user_email' in result, false);
});
