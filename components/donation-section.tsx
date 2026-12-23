'use client';

import { useState } from 'react';
import DonationForm from './donation-form';
import { CreatorCard } from './creator-card';
import { PaymentQrPanel } from './payment-qr-panel';
import type { SiteConfig } from '@/lib/config-shared';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { getCreatorAvatarUrl } from '@/lib/avatar-utils';

interface DonationSectionProps {
    config: SiteConfig;
    onSubmitSuccess?: () => void;
}

export function DonationSection({ config, onSubmitSuccess }: DonationSectionProps) {
    const [paymentMethod, setPaymentMethod] = useState('wechat');
    const [mobileCreatorOpen, setMobileCreatorOpen] = useState(false);
    const [mobileReasonsOpen, setMobileReasonsOpen] = useState(false);

    const creatorAvatarUrl = getCreatorAvatarUrl(
        config.creator_avatar,
        config.creator_qq_number || config.payment_qq_number
    );

    return (
        <div className="grid md:grid-cols-2 gap-6 md:gap-8 max-w-6xl mx-auto mb-8 md:mb-12 items-stretch">
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
                className="h-full"
            >
                <DonationForm
                    config={config}
                    onPaymentMethodChange={setPaymentMethod}
                    onSubmitSuccess={onSubmitSuccess}
                    mobilePaymentSlot={
                        <PaymentQrPanel
                            config={config}
                            selectedPaymentMethod={paymentMethod}
                            compact
                        />
                    }
                />
            </motion.div>

            {/* Mobile: Collapsible Creator Info & Reasons */}
            <div className="flex flex-col gap-3 md:hidden max-w-md mx-auto w-full">
                <div className="rounded-2xl bg-white/75 dark:bg-zinc-900/75 backdrop-blur-xl border border-white/40 dark:border-zinc-800/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] overflow-hidden">
                    <button
                        type="button"
                        onClick={() => setMobileCreatorOpen((prev) => !prev)}
                        aria-expanded={mobileCreatorOpen}
                        className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left"
                    >
                        <div className="flex items-center gap-3 min-w-0">
                            <img
                                src={creatorAvatarUrl}
                                alt={config.creator_name}
                                className="w-9 h-9 rounded-full object-cover border border-white shadow-sm shrink-0"
                            />
                            <div className="min-w-0">
                                <div className="text-sm font-semibold text-gray-900 dark:text-zinc-100 truncate">
                                    关于 {config.creator_name}
                                </div>
                                {config.creator_role && (
                                    <div className="text-xs text-gray-500 dark:text-zinc-400 truncate">
                                        {config.creator_role}
                                    </div>
                                )}
                            </div>
                        </div>
                        <ChevronDown
                            className={`w-4 h-4 text-gray-400 dark:text-zinc-500 shrink-0 transition-transform duration-200 ${mobileCreatorOpen ? 'rotate-180' : ''}`}
                        />
                    </button>
                    {mobileCreatorOpen && (
                        <div className="px-4 pb-4 pt-1 border-t border-gray-100/80 dark:border-zinc-800">
                            <p className="text-sm text-gray-600 dark:text-zinc-300 leading-relaxed">
                                {config.creator_description}
                            </p>
                        </div>
                    )}
                </div>

                {config.reasons_items.length > 0 && (
                    <div className="rounded-2xl bg-white/75 dark:bg-zinc-900/75 backdrop-blur-xl border border-white/40 dark:border-zinc-800/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] overflow-hidden">
                        <button
                            type="button"
                            onClick={() => setMobileReasonsOpen((prev) => !prev)}
                            aria-expanded={mobileReasonsOpen}
                            className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left"
                        >
                            <span className="text-sm font-semibold text-gray-900 dark:text-zinc-100">
                                {config.reasons_title}
                            </span>
                            <ChevronDown
                                className={`w-4 h-4 text-gray-400 dark:text-zinc-500 shrink-0 transition-transform duration-200 ${mobileReasonsOpen ? 'rotate-180' : ''}`}
                            />
                        </button>
                        {mobileReasonsOpen && (
                            <div className="px-4 pb-4 pt-1 border-t border-gray-100/80 dark:border-zinc-800">
                                <ul className="space-y-2.5 text-sm text-gray-600 dark:text-zinc-300">
                                    {config.reasons_items.map((reason: string, index: number) => (
                                        <li key={index} className="flex gap-2.5 items-start">
                                            <span className="text-green-500 bg-green-50 dark:bg-emerald-500/15 dark:text-emerald-400 rounded-full p-1 mt-0.5 shrink-0">
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                </svg>
                                            </span>
                                            <span className="leading-relaxed">{reason}</span>
                                        </li>
                                    ))}
                                </ul>
                                {config.security_visible && (
                                    <div className="mt-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 p-3 border border-blue-100/60 dark:border-blue-900/60">
                                        <div className="text-xs font-semibold text-blue-900 dark:text-blue-200 mb-1">
                                            {config.security_title}
                                        </div>
                                        <p className="text-xs text-blue-800/80 dark:text-blue-300/80 leading-relaxed">
                                            {config.security_description}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Desktop: Full Creator Card + Reasons + Security */}
            <div className="hidden md:flex flex-col gap-6 h-full">
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
                    className="flex-1"
                >
                    <CreatorCard
                        config={config}
                        selectedPaymentMethod={paymentMethod}
                    />
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.3 }}
                    className="bg-white/60 dark:bg-zinc-900/75 backdrop-blur-xl rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/20 dark:border-zinc-800/80"
                >
                    <h3 className="font-bold text-lg mb-4 text-gray-900 dark:text-zinc-100 tracking-tight">{config.reasons_title}</h3>
                    <ul className="space-y-3 text-sm text-gray-600 dark:text-zinc-300">
                        {config.reasons_items.map((reason: string, index: number) => (
                            <li key={index} className="flex gap-3 items-start">
                                <span className="text-green-500 bg-green-50 dark:bg-emerald-500/15 dark:text-emerald-400 rounded-full p-1 mt-0.5 shrink-0">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                </span>
                                <span className="leading-relaxed">{reason}</span>
                            </li>
                        ))}
                    </ul>
                </motion.div>

                {config.security_visible && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.4 }}
                        className="bg-blue-50/50 dark:bg-blue-950/35 backdrop-blur-xl rounded-3xl p-8 border border-blue-100/50 dark:border-blue-900/50"
                    >
                        <h3 className="font-bold text-lg mb-3 text-blue-900 dark:text-blue-200 tracking-tight">{config.security_title}</h3>
                        <p className="text-sm text-blue-800/80 dark:text-blue-300/80 leading-relaxed">
                            {config.security_description}
                        </p>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
