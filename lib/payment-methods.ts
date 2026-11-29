export const PAYMENT_METHOD_VALUES = ['wechat', 'alipay', 'qq', 'other'] as const;

export type PaymentMethodValue = typeof PAYMENT_METHOD_VALUES[number];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethodValue, string> = {
  wechat: '微信支付',
  alipay: '支付宝',
  qq: 'QQ支付',
  other: '其他',
};

export const PAYMENT_METHOD_SHORT_LABELS: Record<PaymentMethodValue, string> = {
  wechat: '微信',
  alipay: '支付宝',
  qq: 'QQ支付',
  other: '其他',
};

export const PAYMENT_METHOD_COLORS: Record<PaymentMethodValue, string> = {
  wechat: 'text-green-600',
  alipay: 'text-blue-600',
  qq: 'text-red-600',
  other: 'text-gray-600',
};

export const PAYMENT_METHOD_CHART_COLORS: Record<PaymentMethodValue, string> = {
  wechat: '#09BB07',
  alipay: '#1677FF',
  qq: '#12B7F5',
  other: '#8B8B8B',
};

export function isPaymentMethodValue(value: unknown): value is PaymentMethodValue {
  return typeof value === 'string' && PAYMENT_METHOD_VALUES.includes(value as PaymentMethodValue);
}

export function getPaymentMethodLabel(value: string, fallback = value): string {
  return isPaymentMethodValue(value) ? PAYMENT_METHOD_LABELS[value] : fallback;
}

export function getPaymentMethodShortLabel(value: string, fallback = value): string {
  return isPaymentMethodValue(value) ? PAYMENT_METHOD_SHORT_LABELS[value] : fallback;
}

export function getPaymentMethodColor(value: string, fallback = 'text-gray-600'): string {
  return isPaymentMethodValue(value) ? PAYMENT_METHOD_COLORS[value] : fallback;
}

export function getPaymentMethodChartColor(value: string, fallback = '#8884d8'): string {
  return isPaymentMethodValue(value) ? PAYMENT_METHOD_CHART_COLORS[value] : fallback;
}
