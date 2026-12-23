'use client';

import Image from 'next/image';
import { WalletCards, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import type { SiteConfig } from '@/lib/config-shared';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

interface PaymentQrPanelProps {
  config: SiteConfig;
  selectedPaymentMethod?: string;
  compact?: boolean;
  className?: string;
}

export function PaymentQrPanel({
  config,
  selectedPaymentMethod,
  compact = false,
  className,
}: PaymentQrPanelProps) {
  const [copied, setCopied] = useState(false);

  const activeMethod = selectedPaymentMethod || 'wechat';
  const qqNumber = config.payment_qq_number || config.creator_qq_number;
  const qrSize = compact ? 168 : 200;

  const handleCopyQQ = async () => {
    if (!qqNumber) return;
    try {
      await navigator.clipboard.writeText(qqNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <div
      className={cn(
        'flex flex-col justify-center items-center relative overflow-hidden',
        compact
          ? 'rounded-2xl bg-gray-50/90 dark:bg-zinc-800/80 border border-gray-200/70 dark:border-zinc-700/80 p-4'
          : 'flex-1 bg-gray-50/80 dark:bg-zinc-900/60 border-t border-gray-100 dark:border-zinc-800 p-8',
        className
      )}
    >
      <AnimatePresence mode="wait">
        {(activeMethod === 'alipay' || activeMethod === 'wechat') && (
          <motion.div
            key={`qr-${activeMethod}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="flex flex-col items-center w-full"
          >
            <div
              className={cn(
                'relative bg-white rounded-2xl shadow-sm border border-gray-200/60',
                compact ? 'p-2.5' : 'p-4'
              )}
            >
              <Image
                src={activeMethod === 'alipay' ? config.payment_alipay_qr : config.payment_wechat_qr}
                alt={activeMethod === 'alipay' ? '支付宝收款码' : '微信收款码'}
                width={qrSize}
                height={qrSize}
                className="rounded-xl"
                priority={compact}
              />
            </div>
            <div
              className={cn(
                'flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-zinc-300',
                compact ? 'mt-3' : 'mt-6 text-gray-500 dark:text-zinc-400'
              )}
            >
              <span
                className={cn(
                  'w-2 h-2 rounded-full',
                  activeMethod === 'alipay' ? 'bg-blue-500' : 'bg-green-500'
                )}
              />
              {activeMethod === 'alipay' ? '支付宝' : '微信'}扫码支付
            </div>
          </motion.div>
        )}

        {activeMethod === 'qq' && (
          <motion.div
            key="qq-avatar"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="flex flex-col items-center w-full"
          >
            <div
              className={cn(
                'relative bg-white rounded-2xl shadow-sm border border-gray-200/60',
                compact ? 'p-2.5' : 'p-4'
              )}
            >
              <Image
                src={`https://q.qlogo.cn/headimg_dl?dst_uin=${qqNumber}&spec=640&img_type=jpg`}
                alt="QQ 头像"
                width={qrSize}
                height={qrSize}
                className="rounded-xl"
              />
            </div>
            <div className={cn('flex flex-col items-center gap-2', compact ? 'mt-3' : 'mt-6 gap-3')}>
              <div className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-zinc-400">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                QQ 支付
              </div>
              <div className="flex items-center gap-2 bg-white dark:bg-zinc-900 px-3.5 py-1.5 rounded-xl border border-gray-200 dark:border-zinc-700 shadow-sm">
                <span className="text-base md:text-lg font-mono font-bold text-gray-900 dark:text-zinc-100">
                  {qqNumber || '未设置'}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyQQ}
                  aria-label="复制QQ号"
                  className="h-7 w-7 p-0"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-green-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-gray-400" />
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {(activeMethod === 'other' || !selectedPaymentMethod) && (
          <motion.div
            key="message"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-center text-center max-w-xs py-2"
          >
            <div className="w-10 h-10 bg-gray-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-2.5">
              <WalletCards className="w-5 h-5 text-gray-400 dark:text-zinc-400" />
            </div>
            <h4 className="text-gray-900 dark:text-zinc-100 font-semibold mb-1 text-sm md:text-base">感谢你的支持</h4>
            <p className="text-xs md:text-sm text-gray-500 dark:text-zinc-400 leading-relaxed">
              {activeMethod === 'other'
                ? '请通过其他方式联系站长进行投喂，每一份心意都值得被铭记。'
                : '选择支付方式，开启投喂之旅。'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
