import React, { useMemo } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface SplitToken {
  text: string;
  isHighlight: boolean;
}

function tokenizeWithHighlight(text: string, highlight?: string): SplitToken[] {
  const rawSegments: Array<{ chunk: string; isHighlight: boolean }> = [];
  if (highlight && text.includes(highlight)) {
    const parts = text.split(highlight);
    parts.forEach((p, idx) => {
      if (p) rawSegments.push({ chunk: p, isHighlight: false });
      if (idx < parts.length - 1) rawSegments.push({ chunk: highlight, isHighlight: true });
    });
  } else {
    rawSegments.push({ chunk: text, isHighlight: false });
  }

  const tokens: SplitToken[] = [];
  const regex = /[A-Za-z0-9_+.-]+|[\u4e00-\u9fa5]{1,2}|[^\s]/g;
  for (const seg of rawSegments) {
    if (seg.isHighlight) {
      // Keep the highlighted keyword intact or in clean 2-char chunks so emphasis stays cohesive
      const matches = seg.chunk.match(regex) ?? [seg.chunk];
      for (const m of matches) tokens.push({ text: m, isHighlight: true });
    } else {
      const matches = seg.chunk.match(regex) ?? [seg.chunk];
      for (const m of matches) tokens.push({ text: m, isHighlight: false });
    }
  }
  return tokens;
}

export const SplitTextReveal: React.FC<{
  text: string;
  highlight?: string;
  highlightColor?: string;
  baseColor?: string;
  delayFrames?: number;
  staggerFrames?: number;
  style?: React.CSSProperties;
}> = ({
  text,
  highlight,
  highlightColor = '#2563EB',
  baseColor,
  delayFrames = 0,
  staggerFrames = 2,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tokens = useMemo(() => tokenizeWithHighlight(text, highlight), [text, highlight]);

  return (
    <span
      style={{
        display: 'inline-flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'baseline',
        gap: '0 0.08em',
        ...style,
      }}
    >
      {tokens.map((tok, idx) => {
        const localF = Math.max(0, frame - (delayFrames + idx * staggerFrames));
        const p = spring({
          frame: localF,
          fps,
          config: { damping: 14, stiffness: 180, mass: 0.72 },
        });
        const y = interpolate(p, [0, 1], [44, 0]);
        const blur = interpolate(p, [0, 0.75, 1], [5, 1, 0]);
        const opacity = interpolate(p, [0, 0.4, 1], [0, 0.85, 1]);

        return (
          <span
            key={idx}
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              verticalAlign: 'bottom',
              paddingBottom: '0.06em',
              marginBottom: '-0.06em',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                color: tok.isHighlight ? highlightColor : baseColor,
                transform: `translateY(${y.toFixed(1)}px)`,
                filter: blur > 0.15 ? `blur(${blur.toFixed(1)}px)` : 'none',
                opacity,
              }}
            >
              {tok.text}
            </span>
          </span>
        );
      })}
    </span>
  );
};
