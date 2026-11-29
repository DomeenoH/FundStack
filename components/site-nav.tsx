'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useEffect, useRef, useState } from 'react';
import { SiteConfig } from '@/lib/config-shared';
import { getCreatorAvatarUrl } from '@/lib/avatar-utils';

const NAV_LINKS = [
  { href: '/', label: '投喂首页' },
  { href: '/list', label: '投喂墙' },
  { href: '/analytics', label: '投喂数据' },
  { href: '/admin', label: '管理面板' },
];

interface SiteNavProps {
  config?: SiteConfig;
}

export function SiteNav({ config }: SiteNavProps) {
  const pathname = usePathname();
  const activeIndex = NAV_LINKS.findIndex((link) => link.href === pathname);
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [activeTabStyle, setActiveTabStyle] = useState({ x: 0, width: 0 });

  useEffect(() => {
    if (activeIndex === -1 || !navRef.current || !linkRefs.current[activeIndex]) return;

    const updateTabPosition = () => {
      const navRect = navRef.current?.getBoundingClientRect();
      const activeTabRect = linkRefs.current[activeIndex]?.getBoundingClientRect();

      if (navRect && activeTabRect) {
        setActiveTabStyle({
          x: activeTabRect.left - navRect.left,
          width: activeTabRect.width,
        });
      }
    };

    updateTabPosition();
    window.addEventListener('resize', updateTabPosition);
    return () => window.removeEventListener('resize', updateTabPosition);
  }, [activeIndex]);

  const siteTitle = config?.site_title || '投喂小站';
  const showAvatar = config?.site_nav_show_avatar || false;

  // 使用统一的头像逻辑：自定义 URL → QQ 头像 → 缺省值
  const avatarUrl = getCreatorAvatarUrl(
    config?.creator_avatar || '/placeholder-user.jpg',
    config?.creator_qq_number || config?.payment_qq_number
  );

  return (
    <header className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur-lg shadow-sm">
      <div className="container mx-auto flex min-w-0 items-center justify-between gap-2 px-3 py-3 md:px-4">
        <Link
          href="/"
          className="min-w-0 shrink truncate font-bold text-lg tracking-tight text-slate-800 transition-colors duration-300 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 md:text-xl"
        >
          {showAvatar && (
            <img
              src={avatarUrl}
              alt="Logo"
              className="w-8 h-8 rounded-full border border-slate-200 object-cover"
            />
          )}
          {siteTitle}
        </Link>
        <nav ref={navRef} aria-label="主导航" className="relative flex shrink-0 items-center gap-0.5 text-[11px] font-medium md:gap-1 md:text-sm">
          {NAV_LINKS.map((link, index) => (
            <Link
              key={link.href}
              ref={(el) => { linkRefs.current[index] = el; }}
              href={link.href}
              className={cn(
                'relative z-10 rounded-lg px-1.5 py-2 transition-colors duration-300 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 md:px-4',
                index >= 2 && 'hidden md:inline-flex',
                pathname === link.href
                  ? 'text-slate-900'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              <span className={cn(
                'hidden md:inline',
                index < 2 && 'inline'
              )}>{link.label}</span>
            </Link>
          ))}
          {activeIndex !== -1 && activeTabStyle.width > 0 && (
            <motion.div
              className="absolute h-[36px] rounded-lg bg-slate-200/80 shadow-sm"
              initial={false}
              animate={{
                x: activeTabStyle.x,
                width: activeTabStyle.width,
              }}
              transition={{
                type: 'spring',
                stiffness: 300,
                damping: 30,
              }}
              style={{
                left: 0,
                top: '50%',
                translateY: '-50%',
              }}
            />
          )}
        </nav>
      </div>
    </header>
  );
}
