import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { useTheme } from '../theme/ThemeContext';

/**
 * Subtle 1.8% analog film grain texture without washing out foreground typography.
 * Glass sheen and atmospheric light glow live inside GlassPanel & SpatialBackground.
 */
export const FilmOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const theme = useTheme();

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 45, overflow: 'hidden' }}>
      <svg
        width="100%"
        height="100%"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: theme.isDark ? 0.028 : 0.018,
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
