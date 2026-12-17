import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ChapterCardProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { GlassPanel } from '../GlassPanel';

export const ChapterCardScene: React.FC<ChapterCardProps> = ({ number, title, subtitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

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
            border: '2px solid rgba(37, 99, 235, 0.22)',
            transform: `scale(${interpolate(ring, [0, 1], [0.75, 1.05])})`,
            opacity: interpolate(ring, [0, 1], [0, 0.8]),
          }}
        />
        <GlassPanel
          strong
          highlighted
          borderRadius={36}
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
              color: VISION_GLASS.colors.accentSapphire,
              lineHeight: 1,
            }}
          >
            {number}
          </div>
          <div
            style={{
              fontSize: 52,
              fontWeight: 800,
              color: VISION_GLASS.colors.inkPrimary,
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div
              style={{
                fontSize: 26,
                fontWeight: 500,
                color: VISION_GLASS.colors.inkSecondary,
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
