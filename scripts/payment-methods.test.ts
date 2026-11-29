import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getPaymentMethodChartColor,
  getPaymentMethodColor,
  getPaymentMethodLabel,
  getPaymentMethodShortLabel,
  isPaymentMethodValue,
  PAYMENT_METHOD_VALUES,
} from '../lib/payment-methods';
import { donationSchema } from '../lib/validation';

test('payment method values are canonical and validation uses the same set', () => {
  assert.deepEqual(PAYMENT_METHOD_VALUES, ['wechat', 'alipay', 'qq', 'other']);
  assert.equal(isPaymentMethodValue('wechat'), true);
  assert.equal(isPaymentMethodValue('微信支付'), false);
  assert.equal(donationSchema.safeParse({
    user_name: 'Tester',
    user_email: '',
    user_url: '',
    user_message: '',
    amount: 1,
    payment_method: 'wechat',
  }).success, true);
  assert.equal(donationSchema.safeParse({
    user_name: 'Tester',
    user_email: '',
    user_url: '',
    user_message: '',
    amount: 1,
    payment_method: '微信支付',
  }).success, false);
});

test('payment display helpers retain fallback for historical values', () => {
  assert.equal(getPaymentMethodLabel('wechat'), '微信支付');
  assert.equal(getPaymentMethodShortLabel('wechat'), '微信');
  assert.equal(getPaymentMethodColor('alipay'), 'text-blue-600');
  assert.equal(getPaymentMethodChartColor('qq'), '#12B7F5');
  assert.equal(getPaymentMethodLabel('legacy-provider'), 'legacy-provider');
  assert.equal(getPaymentMethodColor('legacy-provider'), 'text-gray-600');
  assert.equal(getPaymentMethodChartColor('legacy-provider'), '#8884d8');
});
