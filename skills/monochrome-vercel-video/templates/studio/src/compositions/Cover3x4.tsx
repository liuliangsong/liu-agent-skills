import React from 'react';
import { AbsoluteFill } from 'remotion';
import { StoryboardData } from '../types/storyboard';
import { ThemeProvider, useTheme } from '../theme/ThemeContext';
import { SpatialBackground } from '../components/SpatialBackground';
import { GlassPanel } from '../components/GlassPanel';
import { VISION_GLASS } from '../theme/visionGlass';
import { HEADLINE_FONT_STACKS } from '../theme/themes';

const Cover3x4Inner: React.FC<{ data: StoryboardData }> = ({ data }) => {
  const theme = useTheme();
  const { headlineFont, badgeRadius } = theme.styleProfile;
  const headlineFamily = HEADLINE_FONT_STACKS[headlineFont];

  return (
    <AbsoluteFill
      style={{
        fontFamily: VISION_GLASS.fonts.sans,
        padding: '110px 76px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <SpatialBackground />

      <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div
          style={{
            alignSelf: 'flex-start',
            padding: '12px 26px',
            borderRadius: badgeRadius,
            background: theme.cardFillStrong,
            border: theme.border,
            boxShadow: theme.shadowFloating,
            fontFamily: headlineFamily,
            fontSize: 28,
            fontWeight: 700,
            color: theme.accent,
          }}
        >
          {data.meta.episodeTag}
        </div>

        <div
          style={{
            fontFamily: headlineFamily,
            fontSize: 86,
            fontWeight: 800,
            lineHeight: 1.15,
            color: theme.inkPrimary,
          }}
        >
          {data.meta.verticalHookLine1}
        </div>

        <div
          style={{
            fontFamily: headlineFamily,
            fontSize: 70,
            fontWeight: 800,
            lineHeight: 1.2,
            color: theme.accent,
          }}
        >
          {data.meta.verticalHookLine2}
        </div>
      </div>

      <GlassPanel
        animate={false}
        strong
        highlighted
        tiltDeg={theme.styleProfile.chrome === 'swiss-brutalist' ? undefined : { x: 2, y: -2 }}
        borderRadius={theme.panelRadius + 6}
        style={{
          padding: '48px 52px',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
          zIndex: 10,
        }}
      >
        <div style={{ fontFamily: headlineFamily, fontSize: 32, fontWeight: 800, color: theme.inkPrimary }}>
          本期核心拆解
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {data.chapters.slice(0, 3).map((ch) => (
            <div
              key={ch.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                padding: '18px 24px',
                borderRadius: theme.cardRadius,
                background: theme.cardSubtleSurface,
                border: theme.border,
              }}
            >
              <span
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: badgeRadius > 12 ? '50%' : Math.max(4, badgeRadius),
                  background: theme.accentSoft,
                  color: theme.accent,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  fontWeight: 800,
                }}
              >
                {ch.number}
              </span>
              <span style={{ fontSize: 30, fontWeight: 700, color: theme.inkPrimary }}>
                {ch.title}
              </span>
            </div>
          ))}
        </div>
      </GlassPanel>
    </AbsoluteFill>
  );
};

export const Cover3x4: React.FC<{ data: StoryboardData }> = ({ data }) => (
  <ThemeProvider themeId={data.meta.theme} enableSfx={false}>
    <Cover3x4Inner data={data} />
  </ThemeProvider>
);
