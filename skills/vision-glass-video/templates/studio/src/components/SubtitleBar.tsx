import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionItem } from '../types/storyboard';
import { VISION_GLASS } from '../theme/visionGlass';

interface SubtitleBarProps {
  captions: CaptionItem[];
  variant?: 'master' | 'vertical';
}

function renderHighlightedText(text: string, highlights: string[] = []): React.ReactNode {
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
          color: VISION_GLASS.colors.accentSapphire,
          fontWeight: 800,
        }}
      >
        {part}
      </span>
    );
  });
}

export const SubtitleBar: React.FC<SubtitleBarProps> = ({ captions, variant = 'master' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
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
          borderRadius: VISION_GLASS.radii.pill,
          background: VISION_GLASS.colors.glassSubtitleFill,
          backdropFilter: 'blur(26px) saturate(165%)',
          WebkitBackdropFilter: 'blur(26px) saturate(165%)',
          border: VISION_GLASS.colors.specularRim,
          boxShadow: VISION_GLASS.colors.shadowFloating,
          fontFamily: VISION_GLASS.fonts.sans,
          fontSize: isVertical ? 34 : 36,
          fontWeight: 700,
          lineHeight: 1.35,
          letterSpacing: '0.02em',
          color: VISION_GLASS.colors.inkPrimary,
          textAlign: 'center',
          transform: `translateY(${interpolate(pop, [0, 1], [8, 0])}px) scale(${interpolate(pop, [0, 1], [0.97, 1])})`,
          opacity: interpolate(pop, [0, 1], [0.4, 1]),
        }}
      >
        {renderHighlightedText(active.text, active.highlight)}
      </div>
    </div>
  );
};
