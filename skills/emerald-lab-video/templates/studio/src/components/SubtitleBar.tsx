import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionItem, SubtitleStyleMode } from '../types/storyboard';
import { VISION_GLASS } from '../theme/visionGlass';
import { useTheme } from '../theme/ThemeContext';

interface SubtitleBarProps {
  captions: CaptionItem[];
  variant?: 'master' | 'vertical';
  styleMode?: SubtitleStyleMode;
}

function getHighContrastHighlightColor(themeId: string, styleMode: SubtitleStyleMode, fallback: string): string {
  if (styleMode === 'dark-pill') {
    switch (themeId) {
      case 'warm-graphite':
        return '#FBBF24';
      case 'ivory-editorial':
        return '#FB714B';
      case 'monochrome-vercel':
        return '#F87171';
      case 'emerald-lab':
        return '#34D399';
      default:
        return '#60A5FA';
    }
  }
  return fallback;
}

function renderCleanHighlights(
  text: string,
  highlights: string[] = [],
  accentColor: string,
  underlineProgress: number,
  minimalMode: boolean,
  popScale = 1,
): React.ReactNode {
  if (!highlights.length) return text;
  const escaped = highlights.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'g');
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const isMatch = highlights.includes(part);
    if (!isMatch) {
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    }
    if (minimalMode) {
      return (
        <span
          key={idx}
          style={{
            display: 'inline-block',
            padding: '2px 12px',
            margin: '0 3px',
            borderRadius: 10,
            background: accentColor,
            color: '#FFFFFF',
            fontWeight: 800,
          }}
        >
          {part}
        </span>
      );
    }
    return (
      <span
        key={idx}
        style={{
          position: 'relative',
          display: 'inline-block',
          color: accentColor,
          fontWeight: 800,
          transform: `scale(${popScale.toFixed(4)})`,
          transformOrigin: 'center bottom',
        }}
      >
        {part}
        <span
          style={{
            position: 'absolute',
            left: 0,
            bottom: -2,
            height: 3,
            width: `${underlineProgress * 100}%`,
            borderRadius: 99,
            background: accentColor,
            opacity: 0.72,
          }}
        />
      </span>
    );
  });
}

export const SubtitleBar: React.FC<SubtitleBarProps> = ({
  captions,
  variant = 'master',
  styleMode = 'dark-pill',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const currentSec = frame / fps;

  const active = captions.find((c) => currentSec >= c.startSec && currentSec <= c.endSec);
  if (!active) return null;

  const localFrame = Math.max(0, frame - active.startSec * fps);
  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 24, stiffness: 220, mass: 0.7 },
  });
  const underlineProgress = interpolate(localFrame, [1, 9], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const kwPopScale = localFrame <= 10
    ? interpolate(localFrame, [0, 4, 10], [1, 1.06, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 1;

  const isVertical = variant === 'vertical';
  const radius = theme.id === 'monochrome-vercel' ? 10 : VISION_GLASS.radii.pill;
  const highlightColor = getHighContrastHighlightColor(theme.id, styleMode, theme.accent);

  if (styleMode === 'minimal') {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          width: '100%',
          padding: isVertical ? '0 36px' : '0 80px',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            maxWidth: isVertical ? 960 : 1480,
            fontFamily: VISION_GLASS.fonts.sans,
            fontSize: isVertical ? 38 : 40,
            fontWeight: 800,
            lineHeight: 1.38,
            letterSpacing: '0.02em',
            color: theme.inkPrimary,
            textAlign: 'center',
            textShadow: theme.isDark
              ? '0 4px 18px rgba(0,0,0,0.85)'
              : '0 2px 14px rgba(255,255,255,0.95)',
            transform: `translateY(${interpolate(enter, [0, 1], [7, 0])}px)`,
            opacity: interpolate(enter, [0, 1], [0, 1]),
          }}
        >
          {renderCleanHighlights(active.text, active.highlight, highlightColor, underlineProgress, true)}
        </div>
      </div>
    );
  }

  const isDarkPill = styleMode === 'dark-pill';
  const boxBg = isDarkPill ? 'rgba(15, 20, 32, 0.90)' : theme.subtitleBg;
  const boxInk = isDarkPill ? '#FFFFFF' : theme.inkPrimary;
  const boxBorder = isDarkPill ? '1px solid rgba(255, 255, 255, 0.16)' : theme.subtitleBorder;
  const boxShadow = isDarkPill
    ? '0 18px 42px rgba(10, 15, 28, 0.28), inset 0 1px 0 rgba(255,255,255,0.12)'
    : theme.shadowFloating;

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        width: '100%',
        padding: isVertical ? '0 36px' : '0 80px',
        pointerEvents: 'none',
      }}
    >
        <div
          style={{
            position: 'relative',
            maxWidth: isVertical ? 960 : 1480,
            padding: isVertical ? '16px 36px' : '16px 42px',
            borderRadius: radius,
            background: boxBg,
            backdropFilter: 'blur(22px) saturate(160%)',
            WebkitBackdropFilter: 'blur(22px) saturate(160%)',
            border: boxBorder,
            boxShadow,
            fontFamily: VISION_GLASS.fonts.sans,
            fontSize: isVertical ? 34 : 36,
            fontWeight: 700,
            lineHeight: 1.38,
            letterSpacing: '0.02em',
            color: boxInk,
            textAlign: 'center',
            transform: `translateY(${interpolate(enter, [0, 1], [7, 0])}px)`,
            opacity: interpolate(enter, [0, 1], [0, 1]),
            overflow: 'hidden',
          }}
        >
          {isDarkPill && (
            <div
              style={{
                position: 'absolute',
                left: 28,
                right: 28,
                top: 0,
                height: 1.5,
                background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.45) 50%, transparent 100%)',
                pointerEvents: 'none',
              }}
            />
          )}
          {renderCleanHighlights(active.text, active.highlight, highlightColor, underlineProgress, false, kwPopScale)}
        </div>
    </div>
  );
};
