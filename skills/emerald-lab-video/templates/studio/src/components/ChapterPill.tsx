import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ChapterItem } from '../types/storyboard';
import { VISION_GLASS } from '../theme/visionGlass';
import { useTheme } from '../theme/ThemeContext';
import { HEADLINE_FONT_STACKS } from '../theme/themes';

interface ChapterPillProps {
  chapters: ChapterItem[];
  compact?: boolean;
}

export const ChapterPill: React.FC<ChapterPillProps> = ({ chapters, compact = false }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const currentSec = frame / fps;

  const activeChapter =
    chapters.find((c) => currentSec >= c.startSec && currentSec < c.endSec) ??
    chapters[chapters.length - 1];

  const overallProgress = Math.min(1, Math.max(0, frame / Math.max(durationInFrames - 1, 1)));

  const localFrame = activeChapter ? Math.max(0, frame - activeChapter.startSec * fps) : frame;
  const pop = spring({
    frame: localFrame,
    fps,
    config: VISION_GLASS.spring.snappy,
  });

  if (!activeChapter) return null;

  const backdrop = theme.blurPx > 0 ? `blur(${Math.min(theme.blurPx, 24)}px) saturate(160%)` : undefined;
  const { badgeRadius, chrome, headlineFont } = theme.styleProfile;
  const isSharp = badgeRadius <= 10;
  const headlineFamily = HEADLINE_FONT_STACKS[headlineFont];

  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: compact ? 3 : 4,
          backgroundColor: theme.progressTrack,
          zIndex: 40,
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${overallProgress * 100}%`,
            background: `linear-gradient(90deg, ${theme.accent} 0%, ${theme.accentSecondary} 100%)`,
            boxShadow: `0 0 12px ${theme.accentGlow}`,
            borderRadius: '0 4px 4px 0',
          }}
        />
      </div>

      <div
        style={{
          position: 'absolute',
          top: compact ? 22 : 34,
          left: compact ? 26 : 44,
          zIndex: 35,
          display: 'inline-flex',
          alignItems: 'center',
          gap: compact ? 10 : 12,
          padding: compact ? '8px 18px 8px 10px' : '10px 22px 10px 12px',
          borderRadius: badgeRadius,
          background: theme.cardFillStrong,
          backdropFilter: backdrop,
          WebkitBackdropFilter: backdrop,
          border: theme.border,
          boxShadow: theme.shadowFloating,
          fontFamily: headlineFamily,
          borderLeft: chrome === 'editorial-frame' ? `3.5px solid ${theme.accent}` : undefined,
          transform: `translateY(${interpolate(pop, [0, 1], [-10, 0])}px) scale(${interpolate(pop, [0, 1], [0.95, 1])})`,
          opacity: interpolate(pop, [0, 1], [0.5, 1]),
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: compact ? 28 : 34,
            height: compact ? 28 : 34,
            borderRadius: isSharp ? Math.max(2, badgeRadius) : '50%',
            background: theme.accentSoft,
            color: theme.accent,
            fontWeight: 700,
            fontSize: compact ? 14 : 16,
            letterSpacing: '0.02em',
          }}
        >
          {activeChapter.number}
        </span>
        <span
          style={{
            color: theme.inkPrimary,
            fontWeight: 700,
            fontSize: compact ? 18 : 22,
            letterSpacing: '0.02em',
          }}
        >
          {activeChapter.title}
        </span>
      </div>
    </>
  );
};
