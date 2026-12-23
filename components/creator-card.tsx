
'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { SiteConfig } from '@/lib/config-shared';
import { motion } from 'framer-motion';
import { getCreatorAvatarUrl } from '@/lib/avatar-utils';
import { PaymentQrPanel } from './payment-qr-panel';

interface CreatorCardProps {
  config: SiteConfig;
  selectedPaymentMethod?: string;
  showPaymentPanel?: boolean;
}

export function CreatorCard({
  config,
  selectedPaymentMethod,
  showPaymentPanel = true,
}: CreatorCardProps) {
  const [avatarError, setAvatarError] = useState(false);

  // Get creator avatar with QQ fallback
  const creatorAvatarUrl = avatarError
    ? '/placeholder-user.jpg'
    : getCreatorAvatarUrl(
      config.creator_avatar,
      config.creator_qq_number || config.payment_qq_number
    );

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="relative overflow-hidden rounded-3xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/20 dark:border-zinc-800/80 h-full flex flex-col"
    >
      {/* Header / Profile Section */}
      <div className="p-6 md:p-8 pb-6 flex flex-col items-center text-center z-10 relative">
        <motion.div
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="relative mb-5 md:mb-6"
        >
          <div className="absolute inset-0 rounded-full bg-gray-100/50 dark:bg-zinc-800/50 blur-2xl opacity-50" />
          <Image
            src={creatorAvatarUrl}
            alt="Avatar"
            width={120}
            height={120}
            className="relative h-24 w-24 md:h-28 md:w-28 rounded-full object-cover shadow-lg border-4 border-white dark:border-zinc-800"
            priority
            onError={() => setAvatarError(true)}
          />
          {/* Avatar Badge */}
          {(config.creator_avatar_badge || config.creator_avatar_badge_content) && (
            <div
              className="absolute -bottom-1 -right-1 w-8 h-8 flex items-center justify-center rounded-full border-2 border-white shadow-sm z-10 overflow-hidden"
              style={{
                backgroundColor: config.creator_avatar_badge_bg_visible !== false
                  ? (config.creator_avatar_badge_bg_color || '#3b82f6')
                  : 'transparent',
              }}
            >
              {config.creator_avatar_badge_type === 'image' && config.creator_avatar_badge_content ? (
                <img
                  src={config.creator_avatar_badge_content}
                  alt="Badge"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-sm leading-none select-none">
                  {config.creator_avatar_badge_content || config.creator_avatar_badge}
                </span>
              )}
            </div>
          )}
        </motion.div>

        <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-zinc-100 tracking-tight mb-1.5 md:mb-2">{config.creator_name}</h3>
        <p className="text-xs md:text-sm text-gray-500 dark:text-zinc-400 font-medium tracking-wide uppercase opacity-80 mb-3 md:mb-4">
          {config.creator_role}
        </p>
        <p className="text-sm md:text-base text-gray-600 dark:text-zinc-300 leading-relaxed max-w-xs mx-auto">
          {config.creator_description}
        </p>
      </div>

      {/* Dynamic Content Section */}
      {showPaymentPanel && (
        <PaymentQrPanel
          config={config}
          selectedPaymentMethod={selectedPaymentMethod}
        />
      )}
    </motion.div>
  );
}
