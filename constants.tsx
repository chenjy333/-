
import React from 'react';
import { ChannelType } from './types.ts';

// 预设配色方案
export const PRESET_COLORS = [
  'bg-indigo-500',
  'bg-sky-500',
  'bg-emerald-500',
  'bg-rose-500',
  'bg-amber-500',
  'bg-violet-500',
  'bg-pink-500',
  'bg-cyan-500',
  'bg-orange-500',
  'bg-slate-500'
];

export const CHANNEL_UI_CONFIG: Record<ChannelType, { color: string; dot: string; icon: React.ReactNode; label: string }> = {
  [ChannelType.ALIPAY]: {
    label: '支付宝',
    color: 'bg-[#1677FF]',
    dot: 'bg-[#1677FF]',
    icon: (
      <svg className="w-full h-full p-1.5" viewBox="0 0 1024 1024" fill="none" stroke="currentColor" strokeWidth="64" strokeLinecap="round" strokeLinejoin="round">
        <path d="M848.2 463.5c-48.4-5.2-96.6-8.9-144.5-11.2 58-132.8 122.9-223.1 146.4-253.9m-117.7-65.5s-47 52.8-124.6 244.5l-63.1-2.9v-201M415.4 190v205.1c-143.7 34.6-267.3 151.7-270.8 296.8-1.5 61.3 14.1 113.8 44.1 156.4 34.1 48.4 86.8 77.5 148.2 82.2 60.1 4.6 156.4-31.5 196.3-48.9v100.2H662v-112.9c138.2-12.8 190.5-84.4 207-107.5M435.5 730c-77.9-2.9-145.4-85.7-142.1-185 3.3-99.3 72.8-177.3 150.7-174.4l4.1 0.1v344.4"/>
      </svg>
    )
  },
  [ChannelType.WECHAT]: {
    label: '微信支付',
    color: 'bg-[#07C160]',
    dot: 'bg-[#07C160]',
    icon: (
      <svg className="w-full h-full p-2" viewBox="0 0 1024 1024" fill="none" stroke="currentColor" strokeWidth="64" strokeLinecap="round" strokeLinejoin="round">
        <path d="M595.6 158.5c-157.6 0-285.4 115.1-285.4 257.1 0 77.2 38.3 146.7 98.7 197.6-5.7 16.3-22.3 58-22.3 58s43.6-22.6 83.5-44.4c39.1 10 80.9 15.6 125.4 15.6 157.6 0 285.4-115.1 285.4-257.1 0-142-127.8-256.8-285.3-256.8z"/>
        <circle cx="502" cy="335" r="25"/>
        <circle cx="689" cy="335" r="25"/>
        <path d="M880.3 552.1c0-120.4-108.3-218-241.9-218-12.3 0-24.3 0.9-36.1 2.5 13.9 25.1 21.7 53.6 21.7 83.9 0 95.8-78.7 173.4-175.7 173.4-19 0-37.1-3.1-54-8.8-26.6 44.6-43.1 97.4-43.1 154 0 77.5 31.4 147.2 81.3 198.8-4.7 16.4-18.3 58.2-18.3 58.2s35.9-22.6 68.7-44.5c32.2 10.1 66.5 15.7 103 15.7 159.2 0 288.4-124.9 288.4-277.8"/>
      </svg>
    )
  },
  [ChannelType.BANK]: {
    label: '银行卡',
    color: 'bg-rose-500',
    dot: 'bg-rose-500',
    icon: (
      <svg className="w-full h-full p-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <path d="M7 15h.01M11 15h2" />
      </svg>
    )
  },
  [ChannelType.INVESTMENT]: {
    label: '证券投资',
    color: 'bg-violet-500',
    dot: 'bg-violet-500',
    icon: (
      <svg className="w-full h-full p-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    )
  },
  [ChannelType.CASH]: {
    label: '现钞余额',
    color: 'bg-emerald-500',
    dot: 'bg-emerald-500',
    icon: (
      <svg className="w-full h-full p-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="6" width="20" height="12" rx="2" />
        <circle cx="12" cy="12" r="2" />
        <path d="M6 12h.01M18 12h.01" />
      </svg>
    )
  },
  [ChannelType.OTHER]: {
    label: '其他渠道',
    color: 'bg-slate-500',
    dot: 'bg-slate-500',
    icon: (
      <svg className="w-full h-full p-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
    )
  }
};

export const getChannelUI = (type: ChannelType) => {
  const config = CHANNEL_UI_CONFIG[type];
  if (!config) return CHANNEL_UI_CONFIG[ChannelType.OTHER];
  return config;
};
