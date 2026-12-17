import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ChapterCardProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { GlassPanel } from '../GlassPanel';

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
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: 520,
            height: 520,
            borderRadius: '50%',
            border: `2px solid ${theme.accentBorder}`,
            transform: `scale(${interpolate(ring, [0, 1], [0.75, 1.05])})`,
            opacity: interpolate(ring, [0, 1], [0, 0.55]),
          }}
        />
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
