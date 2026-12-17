import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ChapterCardProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';

export const ChapterCardScene: React.FC<ChapterCardProps> = ({ number, title, subtitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();

  const ring = spring({
    frame,
    fps,
    config: VISION_GLASS.spring.smooth,
  });

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: VISION_GLASS.fonts.sans,
      }}
    >
      <SfxAudio name="chime.wav" fromFrame={0} durationFrames={26} volume={0.28} />

      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Rotating segmented progress arc */}
        <svg
          width="560"
          height="560"
          viewBox="0 0 560 560"
          style={{
            position: 'absolute',
            transform: `scale(${interpolate(ring, [0, 1], [0.75, 1.05])}) rotate(${frame * 1.4}deg)`,
            opacity: interpolate(ring, [0, 1], [0, 0.65]),
            pointerEvents: 'none',
          }}
        >
          <circle
            cx="280"
            cy="280"
            r="260"
            fill="none"
            stroke={theme.accent}
            strokeWidth="3"
            strokeDasharray="180 90 60 90"
            strokeLinecap="round"
          />
        </svg>

        <GlassPanel
          strong
          highlighted
          borderRadius={theme.panelRadius + 8}
          style={{
            padding: '58px 92px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: 88,
              fontWeight: 800,
              color: theme.accent,
              lineHeight: 1,
            }}
          >
            {number}
          </div>
          <div
            style={{
              fontSize: 52,
              fontWeight: 800,
              color: theme.inkPrimary,
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div
              style={{
                fontSize: 26,
                fontWeight: 500,
                color: theme.inkSecondary,
              }}
            >
              {subtitle}
            </div>
          )}
        </GlassPanel>
      </div>
    </AbsoluteFill>
  );
};
