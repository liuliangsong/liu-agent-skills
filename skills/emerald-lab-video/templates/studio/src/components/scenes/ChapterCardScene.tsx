import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ChapterCardProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';

export const ChapterCardScene: React.FC<ChapterCardProps> = ({ number, title, subtitle }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const theme = useTheme();
  const isPortrait = height > width;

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
        padding: isPortrait ? '210px 56px 530px' : 0,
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
          width: isPortrait ? '100%' : undefined,
        }}
      >
        <svg
          width={isPortrait ? 720 : 560}
          height={isPortrait ? 720 : 560}
          viewBox="0 0 560 560"
          style={{
            position: 'absolute',
            transform: `scale(${interpolate(ring, [0, 1], [0.75, 1.05])}) rotate(${frame * 1.4}deg)`,
            opacity: interpolate(ring, [0, 1], [0, 0.72]),
            pointerEvents: 'none',
          }}
        >
          <circle
            cx="280"
            cy="280"
            r="260"
            fill="none"
            stroke={theme.accent}
            strokeWidth="3.5"
            strokeDasharray="180 90 60 90"
            strokeLinecap="round"
          />
        </svg>

        <GlassPanel
          strong
          highlighted
          borderRadius={theme.panelRadius + 8}
          style={{
            width: isPortrait ? 860 : undefined,
            padding: isPortrait ? '74px 56px' : '58px 92px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: isPortrait ? 24 : 18,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: isPortrait ? 132 : 88,
              fontWeight: 900,
              color: theme.accent,
              lineHeight: 1,
            }}
          >
            {number}
          </div>
          <div
            style={{
              fontSize: isPortrait ? 56 : 52,
              fontWeight: 800,
              color: theme.inkPrimary,
              lineHeight: 1.25,
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div
              style={{
                fontSize: isPortrait ? 30 : 26,
                fontWeight: 500,
                color: theme.inkSecondary,
                lineHeight: 1.45,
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
