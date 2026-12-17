export type ThemeId =
  | 'linear-dark'
  | 'apple-light'
  | 'warm-graphite'
  | 'ivory-editorial'
  | 'monochrome-vercel'
  | 'vision-glass'
  | 'emerald-lab';

export type BgTextureType =
  | 'linear-dots'
  | 'clean-studio'
  | 'warm-vignette'
  | 'paper-grid'
  | 'vercel-grid'
  | 'spatial-orbs'
  | 'emerald-blueprint';

export type CardChrome =
  | 'spatial-glass'
  | 'linear-nebula'
  | 'ceramic-clean'
  | 'editorial-frame'
  | 'swiss-brutalist'
  | 'vercel-hud'
  | 'emerald-terminal';

export type HeadlineFont = 'sans' | 'serif' | 'mono';

export type SubtitleChrome =
  | 'floating-pill'
  | 'editorial-ribbon'
  | 'terminal-bar'
  | 'brutalist-box'
  | 'minimal-caption';

export type DefaultTransition = 'flip' | 'slide-up' | 'wipe-right' | 'fade';

export interface ThemeStyleProfile {
  chrome: CardChrome;
  align: 'center' | 'left';
  headlineFont: HeadlineFont;
  badgeRadius: number;
  useSilkShader: boolean;
  useParticles: boolean;
  useFloorGrid: boolean;
  subtitleChrome: SubtitleChrome;
  defaultTransition: DefaultTransition;
}

export const HEADLINE_FONT_STACKS: Record<HeadlineFont, string> = {
  sans: '"SF Pro Display", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
  serif: '"Songti SC", "Noto Serif SC", "Source Han Serif SC", "STSong", Georgia, serif',
  mono: '"JetBrains Mono", "Fira Code", "Cascadia Mono", "SFMono-Regular", Consolas, monospace',
};

export interface ThemeConfig {
  id: ThemeId;
  label: string;
  isDark: boolean;
  bgType: BgTextureType;
  backdropBase: string;
  backdropSecondary: string;
  orbColors: [string, string, string];
  cardFill: string;
  cardFillStrong: string;
  cardSubtleSurface: string;
  border: string;
  accent: string;
  accentSecondary: string;
  accentSoft: string;
  accentBorder: string;
  accentGlow: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  subtitleBg: string;
  subtitleInk: string;
  subtitleAccent: string;
  subtitleBorder: string;
  progressTrack: string;
  dimMask: string;
  panelRadius: number;
  cardRadius: number;
  shadowSpatial: string;
  shadowFloating: string;
  blurPx: number;
  styleProfile: ThemeStyleProfile;
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  'linear-dark': {
    id: 'linear-dark',
    label: '方案 1 · Linear 深空微光',
    isDark: true,
    bgType: 'linear-dots',
    backdropBase: '#0A0B0F',
    backdropSecondary: '#12141C',
    orbColors: ['rgba(94, 106, 210, 0.24)', 'rgba(56, 189, 248, 0.16)', 'rgba(94, 106, 210, 0.12)'],
    cardFill: 'linear-gradient(135deg, rgba(22,26,38,0.86) 0%, rgba(15,18,28,0.72) 100%)',
    cardFillStrong: 'linear-gradient(135deg, rgba(26,31,46,0.94) 0%, rgba(17,21,32,0.85) 100%)',
    cardSubtleSurface: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.13)',
    accent: '#38BDF8',
    accentSecondary: '#5E6AD2',
    accentSoft: 'rgba(56,189,248,0.14)',
    accentBorder: 'rgba(56,189,248,0.58)',
    accentGlow: 'rgba(56,189,248,0.22)',
    inkPrimary: '#F8FAFC',
    inkSecondary: '#94A3B8',
    inkMuted: '#64748B',
    subtitleBg: 'rgba(14,17,26,0.88)',
    subtitleInk: '#F8FAFC',
    subtitleAccent: '#38BDF8',
    subtitleBorder: '1px solid rgba(255,255,255,0.16)',
    progressTrack: 'rgba(255,255,255,0.09)',
    dimMask: 'rgba(5, 7, 12, 0.55)',
    panelRadius: 24,
    cardRadius: 18,
    shadowSpatial: '0 24px 60px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.10)',
    shadowFloating: '0 18px 42px rgba(0,0,0,0.48), 0 0 28px rgba(56,189,248,0.14), inset 0 1px 0 rgba(255,255,255,0.12)',
    blurPx: 22,
    styleProfile: {
      chrome: 'linear-nebula',
      align: 'left',
      headlineFont: 'sans',
      badgeRadius: 8,
      useSilkShader: true,
      useParticles: true,
      useFloorGrid: true,
      subtitleChrome: 'floating-pill',
      defaultTransition: 'fade',
    },
  },
  'apple-light': {
    id: 'apple-light',
    label: '方案 2 · Apple 暖瓷极简',
    isDark: false,
    bgType: 'clean-studio',
    backdropBase: '#F5F5F7',
    backdropSecondary: '#ECEEF2',
    orbColors: ['rgba(0,102,204,0.06)', 'rgba(255,255,255,0.85)', 'rgba(56,189,248,0.06)'],
    cardFill: '#FFFFFF',
    cardFillStrong: '#FFFFFF',
    cardSubtleSurface: '#F5F5F7',
    border: '1px solid rgba(15,23,42,0.06)',
    accent: '#0066CC',
    accentSecondary: '#38BDF8',
    accentSoft: 'rgba(0,102,204,0.10)',
    accentBorder: 'rgba(0,102,204,0.45)',
    accentGlow: 'rgba(0,102,204,0.16)',
    inkPrimary: '#1D1D1F',
    inkSecondary: '#515154',
    inkMuted: '#86868B',
    subtitleBg: 'rgba(28,30,36,0.90)',
    subtitleInk: '#FFFFFF',
    subtitleAccent: '#60A5FA',
    subtitleBorder: '1px solid rgba(255,255,255,0.14)',
    progressTrack: 'rgba(29,29,31,0.08)',
    dimMask: 'rgba(18, 24, 38, 0.44)',
    panelRadius: 28,
    cardRadius: 20,
    shadowSpatial: '0 24px 56px rgba(15,23,42,0.08), 0 6px 18px rgba(15,23,42,0.04)',
    shadowFloating: '0 20px 44px rgba(15,23,42,0.10), 0 4px 16px rgba(0,102,204,0.10)',
    blurPx: 18,
    styleProfile: {
      chrome: 'ceramic-clean',
      align: 'center',
      headlineFont: 'sans',
      badgeRadius: 999,
      useSilkShader: false,
      useParticles: false,
      useFloorGrid: false,
      subtitleChrome: 'minimal-caption',
      defaultTransition: 'slide-up',
    },
  },
  'warm-graphite': {
    id: 'warm-graphite',
    label: '方案 3 · 暖炭编辑部琥珀',
    isDark: true,
    bgType: 'warm-vignette',
    backdropBase: '#141413',
    backdropSecondary: '#1D1C1A',
    orbColors: ['rgba(245,158,11,0.14)', 'rgba(217,119,6,0.09)', 'rgba(255,255,255,0.03)'],
    cardFill: 'linear-gradient(145deg, rgba(34,33,30,0.88) 0%, rgba(24,23,21,0.78) 100%)',
    cardFillStrong: 'linear-gradient(145deg, rgba(42,40,36,0.95) 0%, rgba(28,27,24,0.88) 100%)',
    cardSubtleSurface: 'rgba(245,244,240,0.05)',
    border: '1px solid rgba(245,244,240,0.12)',
    accent: '#F59E0B',
    accentSecondary: '#FBBF24',
    accentSoft: 'rgba(245,158,11,0.14)',
    accentBorder: 'rgba(245,158,11,0.62)',
    accentGlow: 'rgba(245,158,11,0.22)',
    inkPrimary: '#F5F4F0',
    inkSecondary: '#A8A29E',
    inkMuted: '#78716C',
    subtitleBg: 'rgba(22,21,19,0.90)',
    subtitleInk: '#F5F4F0',
    subtitleAccent: '#F59E0B',
    subtitleBorder: '1px solid rgba(245,244,240,0.16)',
    progressTrack: 'rgba(245,244,240,0.10)',
    dimMask: 'rgba(10, 10, 9, 0.54)',
    panelRadius: 22,
    cardRadius: 16,
    shadowSpatial: '0 24px 58px rgba(0,0,0,0.52), inset 0 1px 0 rgba(245,244,240,0.08)',
    shadowFloating: '0 18px 42px rgba(0,0,0,0.45), 0 0 26px rgba(245,158,11,0.14)',
    blurPx: 20,
    styleProfile: {
      chrome: 'editorial-frame',
      align: 'left',
      headlineFont: 'serif',
      badgeRadius: 6,
      useSilkShader: true,
      useParticles: true,
      useFloorGrid: false,
      subtitleChrome: 'editorial-ribbon',
      defaultTransition: 'fade',
    },
  },
  'ivory-editorial': {
    id: 'ivory-editorial',
    label: '方案 5 · 瑞士纸感杂志风',
    isDark: false,
    bgType: 'paper-grid',
    backdropBase: '#FAF8F3',
    backdropSecondary: '#F3EFE6',
    orbColors: ['rgba(225,77,42,0.05)', 'rgba(255,255,255,0.4)', 'rgba(20,20,20,0.02)'],
    cardFill: '#FFFFFF',
    cardFillStrong: '#FFFFFF',
    cardSubtleSurface: '#FAF8F3',
    border: '1.5px solid #1C1C1C',
    accent: '#E14D2A',
    accentSecondary: '#EA580C',
    accentSoft: 'rgba(225,77,42,0.10)',
    accentBorder: '#E14D2A',
    accentGlow: 'rgba(225,77,42,0.18)',
    inkPrimary: '#141414',
    inkSecondary: '#4B4B4B',
    inkMuted: '#737373',
    subtitleBg: '#141414',
    subtitleInk: '#FAF8F3',
    subtitleAccent: '#FB714B',
    subtitleBorder: '1.5px solid #141414',
    progressTrack: 'rgba(20,20,20,0.10)',
    dimMask: 'rgba(20, 20, 20, 0.45)',
    panelRadius: 16,
    cardRadius: 12,
    shadowSpatial: '6px 8px 0 rgba(20,20,20,0.08)',
    shadowFloating: '8px 10px 0 rgba(225,77,42,0.14)',
    blurPx: 0,
    styleProfile: {
      chrome: 'swiss-brutalist',
      align: 'left',
      headlineFont: 'serif',
      badgeRadius: 2,
      useSilkShader: false,
      useParticles: false,
      useFloorGrid: false,
      subtitleChrome: 'brutalist-box',
      defaultTransition: 'wipe-right',
    },
  },
  'monochrome-vercel': {
    id: 'monochrome-vercel',
    label: '方案 6 · Vercel / Nothing 极致黑白',
    isDark: true,
    bgType: 'vercel-grid',
    backdropBase: '#000000',
    backdropSecondary: '#080809',
    orbColors: ['rgba(255,255,255,0.04)', 'rgba(239,68,68,0.08)', 'rgba(255,255,255,0.02)'],
    cardFill: '#0D0D0F',
    cardFillStrong: '#121215',
    cardSubtleSurface: '#18181B',
    border: '1px solid rgba(255,255,255,0.22)',
    accent: '#EF4444',
    accentSecondary: '#F87171',
    accentSoft: 'rgba(239,68,68,0.14)',
    accentBorder: 'rgba(239,68,68,0.72)',
    accentGlow: 'rgba(239,68,68,0.24)',
    inkPrimary: '#FFFFFF',
    inkSecondary: '#A1A1AA',
    inkMuted: '#71717A',
    subtitleBg: '#09090B',
    subtitleInk: '#FFFFFF',
    subtitleAccent: '#EF4444',
    subtitleBorder: '1px solid rgba(255,255,255,0.24)',
    progressTrack: 'rgba(255,255,255,0.12)',
    dimMask: 'rgba(0, 0, 0, 0.62)',
    panelRadius: 12,
    cardRadius: 10,
    shadowSpatial: '0 18px 48px rgba(0,0,0,0.75)',
    shadowFloating: '0 18px 48px rgba(0,0,0,0.8), 0 0 24px rgba(239,68,68,0.18)',
    blurPx: 8,
    styleProfile: {
      chrome: 'vercel-hud',
      align: 'left',
      headlineFont: 'mono',
      badgeRadius: 4,
      useSilkShader: false,
      useParticles: false,
      useFloorGrid: true,
      subtitleChrome: 'terminal-bar',
      defaultTransition: 'wipe-right',
    },
  },
  'vision-glass': {
    id: 'vision-glass',
    label: '方案 7 · Apple VisionOS 空间液态玻璃',
    isDark: false,
    bgType: 'spatial-orbs',
    backdropBase: '#EEF2F9',
    backdropSecondary: '#E4EAF6',
    orbColors: ['#D6E4FA', '#E6E1FA', '#DCF2F4'],
    cardFill: 'linear-gradient(135deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.44) 100%)',
    cardFillStrong: 'linear-gradient(135deg, rgba(255,255,255,0.84) 0%, rgba(255,255,255,0.58) 100%)',
    cardSubtleSurface: 'rgba(255,255,255,0.68)',
    border: '1.5px solid rgba(255,255,255,0.92)',
    accent: '#2563EB',
    accentSecondary: '#3B82F6',
    accentSoft: 'rgba(37, 99, 235, 0.12)',
    accentBorder: 'rgba(37, 99, 235, 0.55)',
    accentGlow: 'rgba(37, 99, 235, 0.18)',
    inkPrimary: '#1A1D26',
    inkSecondary: '#525B70',
    inkMuted: '#7B849B',
    subtitleBg: 'linear-gradient(135deg, rgba(255,255,255,0.88) 0%, rgba(246,249,255,0.74) 100%)',
    subtitleInk: '#1A1D26',
    subtitleAccent: '#2563EB',
    subtitleBorder: '1.5px solid rgba(255,255,255,0.92)',
    progressTrack: 'rgba(26, 29, 38, 0.08)',
    dimMask: 'rgba(18, 24, 38, 0.42)',
    panelRadius: 26,
    cardRadius: 20,
    shadowSpatial:
      '0 28px 64px rgba(31, 45, 76, 0.11), 0 10px 24px rgba(31, 45, 76, 0.06), inset 0 1.5px 0 rgba(255,255,255,0.95)',
    shadowFloating:
      '0 20px 44px rgba(31, 45, 76, 0.12), 0 4px 14px rgba(37, 99, 235, 0.08), inset 0 1.5px 0 rgba(255,255,255,0.95)',
    blurPx: 28,
    styleProfile: {
      chrome: 'spatial-glass',
      align: 'center',
      headlineFont: 'sans',
      badgeRadius: 999,
      useSilkShader: true,
      useParticles: true,
      useFloorGrid: false,
      subtitleChrome: 'floating-pill',
      defaultTransition: 'flip',
    },
  },
  'emerald-lab': {
    id: 'emerald-lab',
    label: '方案 8 · 现代翡翠极客实验室',
    isDark: true,
    bgType: 'emerald-blueprint',
    backdropBase: '#080D0B',
    backdropSecondary: '#0E1714',
    orbColors: ['rgba(16,185,129,0.18)', 'rgba(52,211,153,0.10)', 'rgba(6,78,59,0.18)'],
    cardFill: 'linear-gradient(145deg, rgba(16,28,23,0.88) 0%, rgba(10,19,15,0.78) 100%)',
    cardFillStrong: 'linear-gradient(145deg, rgba(20,36,29,0.94) 0%, rgba(12,24,19,0.86) 100%)',
    cardSubtleSurface: 'rgba(52,211,153,0.06)',
    border: '1px solid rgba(52,211,153,0.24)',
    accent: '#34D399',
    accentSecondary: '#10B981',
    accentSoft: 'rgba(52,211,153,0.14)',
    accentBorder: 'rgba(52,211,153,0.68)',
    accentGlow: 'rgba(16,185,129,0.24)',
    inkPrimary: '#ECFDF5',
    inkSecondary: '#94B8A8',
    inkMuted: '#648577',
    subtitleBg: 'rgba(9,17,14,0.90)',
    subtitleInk: '#ECFDF5',
    subtitleAccent: '#34D399',
    subtitleBorder: '1px solid rgba(52,211,153,0.28)',
    progressTrack: 'rgba(52,211,153,0.12)',
    dimMask: 'rgba(4, 10, 7, 0.56)',
    panelRadius: 20,
    cardRadius: 16,
    shadowSpatial: '0 24px 60px rgba(0,0,0,0.58), inset 0 1px 0 rgba(52,211,153,0.12)',
    shadowFloating: '0 18px 44px rgba(0,0,0,0.52), 0 0 30px rgba(16,185,129,0.18)',
    blurPx: 20,
    styleProfile: {
      chrome: 'emerald-terminal',
      align: 'left',
      headlineFont: 'mono',
      badgeRadius: 6,
      useSilkShader: false,
      useParticles: true,
      useFloorGrid: true,
      subtitleChrome: 'terminal-bar',
      defaultTransition: 'slide-up',
    },
  },
};

export function getTheme(id?: ThemeId): ThemeConfig {
  if (id && id in THEMES) {
    return THEMES[id];
  }
  return THEMES['vision-glass'];
}
