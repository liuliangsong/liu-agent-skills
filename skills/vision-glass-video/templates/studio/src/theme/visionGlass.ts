export const VISION_GLASS = {
  colors: {
    backdropBase: '#EEF2F9',
    orbSilverBlue: '#D6E4FA',
    orbPearlLavender: '#E6E1FA',
    orbMistyAqua: '#DCF2F4',
    glassFill: 'linear-gradient(135deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.44) 100%)',
    glassFillStrong: 'linear-gradient(135deg, rgba(255,255,255,0.84) 0%, rgba(255,255,255,0.58) 100%)',
    glassSubtitleFill: 'linear-gradient(135deg, rgba(255,255,255,0.86) 0%, rgba(246,249,255,0.72) 100%)',
    specularRim: '1.5px solid rgba(255,255,255,0.92)',
    innerSpecular: 'inset 0 1.5px 0 rgba(255,255,255,0.96)',
    shadowSpatial:
      '0 28px 64px rgba(31, 45, 76, 0.11), 0 10px 24px rgba(31, 45, 76, 0.06), inset 0 1.5px 0 rgba(255,255,255,0.95)',
    shadowFloating:
      '0 20px 44px rgba(31, 45, 76, 0.12), 0 4px 14px rgba(37, 99, 235, 0.08), inset 0 1.5px 0 rgba(255,255,255,0.95)',
    inkPrimary: '#1A1D26',
    inkSecondary: '#525B70',
    inkMuted: '#7B849B',
    accentSapphire: '#2563EB',
    accentSapphireLight: '#3B82F6',
    accentGlow: 'rgba(37, 99, 235, 0.18)',
    accentBorder: 'rgba(37, 99, 235, 0.55)',
    dimMask: 'rgba(18, 24, 38, 0.42)',
    progressTrack: 'rgba(26, 29, 38, 0.08)',
  },
  fonts: {
    sans: "'Noto Sans SC', 'Source Han Sans CN', 'Alibaba PuHuiTi', 'PingFang SC', 'Microsoft YaHei UI', -apple-system, BlinkMacSystemFont, sans-serif",
    mono: "'JetBrains Mono', 'SFMono-Regular', Consolas, monospace",
  },
  spring: {
    smooth: { damping: 18, stiffness: 120, mass: 0.9 },
    snappy: { damping: 20, stiffness: 170, mass: 0.8 },
  },
  radii: {
    stage: 34,
    panel: 26,
    card: 20,
    pill: 999,
  },
} as const;
