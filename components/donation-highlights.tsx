'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Share2, Check, Copy, Target } from 'lucide-react';
import { fetchJson } from '@/lib/api';
import { getMilestoneGoal } from '@/lib/donation-presets';
import type { SiteConfig } from '@/lib/config-shared';

interface LiveDonationItem {
  id: number | string;
  user_name: string;
  amount: number | string;
  user_message?: string;
  status: string;
}

interface LiveStats {
  total_donors: number;
  confirmed_amount: number | string;
}

interface DonationHighlightsProps {
  config: SiteConfig;
  refreshKey?: number;
}

export function DonationHighlights({ config, refreshKey = 0 }: DonationHighlightsProps) {
  const [items, setItems] = useState<LiveDonationItem[]>([]);
  const [stats, setStats] = useState<LiveStats | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    Promise.allSettled([
      fetchJson<{ donations: LiveDonationItem[] }>('/api/donations/list?merge=false', { signal: controller.signal }),
      fetchJson<{ stats: LiveStats }>('/api/donations', { signal: controller.signal }),
    ]).then(([listRes, statsRes]) => {
      if (listRes.status === 'fulfilled') {
        const valid = (listRes.value.donations || [])
          .filter((item) => item.status !== 'rejected')
          .slice(0, 8);
        setItems(valid);
        setActiveIndex(0);
      }
      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value.stats);
      }
    });

    return () => controller.abort();
  }, [refreshKey]);

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [items.length]);

  const confirmedAmount = Number(stats?.confirmed_amount || 0);
  const goal = getMilestoneGoal(confirmedAmount);
  const currentItem = items[activeIndex];

  const handleShare = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : 'https://donate.dominoh.com';
    const text = `来给 ${config.creator_name} 投喂一口能量：${url}`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: config.site_title, text, url });
        return;
      } catch {
        // User cancelled or native share unsupported
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (!stats && items.length === 0) {
    return null;
  }

  return (
    <section className="max-w-6xl mx-auto mb-5 md:mb-8 grid gap-3 md:grid-cols-12">
      {/* Live ticker */}
      <div className="md:col-span-6 rounded-2xl bg-white/75 dark:bg-zinc-900/75 backdrop-blur-xl border border-white/40 dark:border-zinc-800/80 px-4 py-3 shadow-[0_4px_20px_rgb(0,0,0,0.03)] flex items-center gap-3 min-h-[54px] overflow-hidden">
        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-500 dark:bg-orange-500/15 dark:text-orange-400">
          <Flame className="w-3.5 h-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <AnimatePresence mode="wait">
            {currentItem ? (
              <motion.div
                key={`${currentItem.id}-${activeIndex}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="text-xs sm:text-sm text-gray-700 dark:text-zinc-200 truncate"
              >
                <span className="font-semibold text-gray-900 dark:text-white">{currentItem.user_name}</span>
                <span className="mx-1.5 text-gray-400">投喂了</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  ¥{Number(currentItem.amount || 0).toFixed(2)}
                </span>
                {currentItem.user_message && (
                  <span className="ml-2 text-gray-500 dark:text-zinc-400">“{currentItem.user_message}”</span>
                )}
              </motion.div>
            ) : (
              <div className="text-xs sm:text-sm text-gray-500 dark:text-zinc-400">
                欢迎成为今天第一位投喂伙伴
              </div>
            )}
          </AnimatePresence>
        </div>
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-gray-200/80 dark:border-zinc-700 bg-white/90 dark:bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-gray-700 dark:text-zinc-200 hover:bg-gray-50 dark:hover:bg-zinc-700 transition-colors"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-500" />
              已复制
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5" />
              分享
            </>
          )}
        </button>
      </div>

      {/* Milestone progress bar */}
      <div className="md:col-span-6 rounded-2xl bg-white/75 dark:bg-zinc-900/75 backdrop-blur-xl border border-white/40 dark:border-zinc-800/80 px-4 py-3 shadow-[0_4px_20px_rgb(0,0,0,0.03)] flex flex-col justify-center gap-1.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-gray-700 dark:text-zinc-200">
            <Target className="w-3.5 h-3.5 text-blue-500" />
            {goal.stageLabel}
          </span>
          <span className="font-mono text-gray-500 dark:text-zinc-400">
            ¥{goal.current.toFixed(0)} / ¥{goal.target} ({goal.percent}%)
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-zinc-800 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${goal.percent}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-blue-500 via-sky-500 to-emerald-500"
          />
        </div>
      </div>
    </section>
  );
}
