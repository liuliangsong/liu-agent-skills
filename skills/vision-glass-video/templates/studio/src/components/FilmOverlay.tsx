import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { LightLeak } from '@remotion/light-leaks';
import { useTheme } from '../theme/ThemeContext';

export const FilmOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const theme = useTheme();

  // Periodic specular glass light sweep every ~135 frames (4.5s)
  const cycle = frame % 135;
  const sweepX = interpolate(cycle, [0, 42], [-45, 145], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sweepOpacity = cycle <= 42 ? (theme.isDark ? 0.06 : 0.14) : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 45, overflow: 'hidden' }}>
      {/* Subtle breathing @remotion/light-leaks atmospheric overlay */}
      <AbsoluteFill
        style={{
          opacity: theme.isDark ? 0.16 : 0.11,
          mixBlendMode: 'screen',
          pointerEvents: 'none',
        }}
      >
        <LightLeak seed={Math.floor(frame / 180) + 1} hueShift={theme.isDark ? 195 : 215} />
      </AbsoluteFill>

      {/* Diagonal luminous specular light sheen */}
      {sweepOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            top: '-25%',
            bottom: '-25%',
            left: `${sweepX}%`,
            width: '24%',
            transform: 'rotate(22deg)',
            background:
              'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.85) 50%, rgba(255,255,255,0) 100%)',
            opacity: sweepOpacity,
          }}
        />
      )}

      {/* Subtle 2.2% film grain texture */}
      <svg
        width="100%"
        height="100%"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: theme.isDark ? 0.032 : 0.022,
          mixBlendMode: theme.isDark ? 'screen' : 'multiply',
        }}
      >
        <filter id={`grain-${frame % 4}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.78"
            numOctaves="2"
            seed={(frame % 12) + 1}
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${frame % 4})`} />
      </svg>
    </AbsoluteFill>
  );
};
