import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionItem, WordTiming } from '../types/storyboard';
import { VISION_GLASS } from '../theme/visionGlass';
import { useTheme } from '../theme/ThemeContext';

interface SubtitleBarProps {
  captions: CaptionItem[];
  variant?: 'master' | 'vertical';
}

function renderPhraseHighlights(
  text: string,
  highlights: string[] = [],
  accentColor: string,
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
    return (
      <span
        key={idx}
        style={{
          color: accentColor,
          fontWeight: 800,
        }}
      >
        {part}
      </span>
    );
  });
}

function renderKaraokeWords(
  words: WordTiming[],
  currentSec: number,
  highlights: string[] = [],
  inkColor: string,
  accentColor: string,
): React.ReactNode {
  return words.map((w, idx) => {
    const token = w.word;
    const isCurrent = currentSec >= w.startSec && currentSec <= w.endSec + 0.04;
    const isSpoken = currentSec > w.endSec + 0.04;
    const inHighlight = highlights.some((h) => h.includes(token.trim()) && token.trim().length > 0);

    const color = isCurrent || inHighlight ? accentColor : inkColor;
    const opacity = isCurrent ? 1 : isSpoken ? 0.94 : 0.48;
    const scale = isCurrent ? 1.07 : 1.0;

    return (
      <span
        key={idx}
        style={{
          display: 'inline-block',
          color,
          opacity,
          fontWeight: isCurrent || inHighlight ? 800 : 700,
          transform: `scale(${scale})`,
          transformOrigin: 'center bottom',
          whiteSpace: 'pre-wrap',
        }}
      >
        {token}
      </span>
    );
  });
}

export const SubtitleBar: React.FC<SubtitleBarProps> = ({ captions, variant = 'master' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const currentSec = frame / fps;

  const active = captions.find((c) => currentSec >= c.startSec && currentSec <= c.endSec);
  if (!active) return null;

  const localFrame = Math.max(0, frame - active.startSec * fps);
  const pop = spring({
    frame: localFrame,
    fps,
    config: VISION_GLASS.spring.snappy,
  });

  const isVertical = variant === 'vertical';
  const backdrop = theme.blurPx > 0 ? `blur(${Math.min(theme.blurPx, 26)}px) saturate(165%)` : undefined;
  const radius = theme.id === 'monochrome-vercel' ? 10 : VISION_GLASS.radii.pill;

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
          padding: isVertical ? '16px 34px' : '16px 40px',
          borderRadius: radius,
          background: theme.subtitleBg,
          backdropFilter: backdrop,
          WebkitBackdropFilter: backdrop,
          border: theme.subtitleBorder,
          boxShadow: theme.shadowFloating,
          fontFamily: VISION_GLASS.fonts.sans,
          fontSize: isVertical ? 34 : 36,
          fontWeight: 700,
          lineHeight: 1.35,
          letterSpacing: '0.02em',
          color: theme.subtitleInk,
          textAlign: 'center',
          transform: `translateY(${interpolate(pop, [0, 1], [8, 0])}px) scale(${interpolate(pop, [0, 1], [0.97, 1])})`,
          opacity: interpolate(pop, [0, 1], [0.4, 1]),
        }}
      >
        {active.words && active.words.length > 0
          ? renderKaraokeWords(
              active.words,
              currentSec,
              active.highlight,
              theme.subtitleInk,
              theme.subtitleAccent,
            )
          : renderPhraseHighlights(active.text, active.highlight, theme.subtitleAccent)}
      </div>
    </div>
  );
};
