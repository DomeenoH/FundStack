'use client';

import DonationList, { DonationListRef } from '@/components/donation-list';
import { Loader2, RefreshCcw } from 'lucide-react';
import { DonationSection } from '@/components/donation-section';
import { useEffect, useState, useRef, useMemo } from 'react';
import { DEFAULT_CONFIG, type SiteConfig } from '@/lib/config';
import { fetchJson } from '@/lib/api';
import { SiteFooter } from '@/components/site-footer';
import { DonationHighlights } from '@/components/donation-highlights';
import { extractFirstEmoji } from '@/lib/emoji-utils';

export default function DonationPage() {
  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [subtitle, setSubtitle] = useState('');
  const [configError, setConfigError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const donationListRef = useRef<DonationListRef>(null);

  useEffect(() => {
    fetchJson<{ success: boolean; data: SiteConfig }>('/api/config')
      .then(response => {
        const data = response.data;
        setConfigError(false);
        setConfig(data);

        // Randomly select a subtitle
        if (data.site_subtitles && data.site_subtitles.length > 0) {
          const randomIndex = Math.floor(Math.random() * data.site_subtitles.length);
          setSubtitle(data.site_subtitles[randomIndex]);
        } else {
          setSubtitle(data.site_subheading || '');
        }

        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load config:', err);
        setConfig(DEFAULT_CONFIG);
        setSubtitle(DEFAULT_CONFIG.site_subtitles[0] || DEFAULT_CONFIG.site_subheading);
        setConfigError(true);
        setLoading(false);
      });
  }, []);

  // Extract emoji from subtitle and determine display values
  const { displaySubtitle, heroEmoji } = useMemo(() => {
    if (!subtitle || !config?.site_hero_emoji_visible) {
      return {
        displaySubtitle: subtitle,
        heroEmoji: config?.site_hero_content || config?.site_hero_emoji || '❤️'
      };
    }

    const { emoji, textWithoutEmoji } = extractFirstEmoji(subtitle);

    if (emoji) {
      // If subtitle contains emoji and decorative element is visible,
      // use emoji from subtitle as hero emoji and hide it in subtitle
      return {
        displaySubtitle: textWithoutEmoji,
        heroEmoji: emoji
      };
    }

    return {
      displaySubtitle: subtitle,
      heroEmoji: config?.site_hero_content || config?.site_hero_emoji || '❤️'
    };
  }, [subtitle, config]);

  const handleSubmitSuccess = () => {
    // Refresh the donation list and highlights after successful submission
    setRefreshKey((prev) => prev + 1);
    if (donationListRef.current) {
      donationListRef.current.refresh();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50/50 dark:bg-zinc-950 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!config) {
    return null;
  }

  return (
    <div className="min-h-screen bg-stone-50/50 dark:bg-zinc-950">
      <main className="container mx-auto px-4 py-5 md:py-12">
        {/* Hero Section */}
        <section className="text-center space-y-2 md:space-y-6 mb-5 md:mb-10">
          {config.site_hero_emoji_visible !== false && (
            <div className="inline-block animate-bounce-slow">
              {config.site_hero_content_type === 'image' && config.site_hero_content ? (
                <img
                  src={config.site_hero_content}
                  alt="Hero Decoration"
                  className="w-11 h-11 md:w-16 md:h-16 object-contain"
                />
              ) : (
                <span className="text-4xl md:text-6xl filter drop-shadow-lg">
                  {heroEmoji}
                </span>
              )}
            </div>
          )}
          <div className="space-y-1.5 md:space-y-4">
            <h1 className="text-2xl md:text-5xl font-bold mb-1 md:mb-4 text-gray-900 dark:text-zinc-100">{config.site_heading}</h1>
            <p className="text-sm md:text-lg text-gray-600 dark:text-zinc-400 max-w-2xl mx-auto">
              {displaySubtitle}
            </p>
          </div>
        </section>

        {configError && (
          <div className="mx-auto mb-6 flex max-w-6xl items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 dark:border-amber-900/70 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
            <span>当前使用默认配置，部分站点内容暂未同步。</span>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-amber-300 bg-white dark:bg-zinc-900 dark:border-amber-800 px-3 font-medium transition-colors hover:bg-amber-100 dark:hover:bg-amber-900/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <RefreshCcw className="h-4 w-4" aria-hidden="true" />
              重试
            </button>
          </div>
        )}

        <DonationHighlights config={config} refreshKey={refreshKey} />

        <DonationSection config={config} onSubmitSuccess={handleSubmitSuccess} />

        <div className="max-w-6xl mx-auto bg-white/60 dark:bg-zinc-900/70 backdrop-blur-xl rounded-3xl p-4 sm:p-6 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/20 dark:border-zinc-800/80">
          <div className="mb-4 md:mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-zinc-100 tracking-tight">{config.list_home_title}</h2>
            {config.list_home_subtitle && (
              <p className="text-gray-500 dark:text-zinc-400 mt-1">{config.list_home_subtitle}</p>
            )}
          </div>
          <DonationList ref={donationListRef} limit={config.list_home_limit} merge={false} creatorName={config.creator_name} />
        </div>
      </main>
      <SiteFooter config={config} />
    </div>
  );
}
