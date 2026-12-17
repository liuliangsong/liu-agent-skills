import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { useTheme } from '../theme/ThemeContext';

const PARTICLE_COUNT = 20;

export const SparkBurst: React.FC<{
  fromFrame: number;
  xPct?: number;
  yPct?: number;
  color?: string;
  radius?: number;
  durationFrames?: number;
}> = ({
  fromFrame,
  xPct = 50,
  yPct = 50,
  color,
  radius = 180,
  durationFrames = 26,
}) => {
  const frame = useCurrentFrame();
  const theme = useTheme();

  if (frame < fromFrame || frame > fromFrame + durationFrames) return null;

  const local = frame - fromFrame;
  const p = interpolate(local, [0, durationFrames], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fade = interpolate(local, [durationFrames * 0.45, durationFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const baseColor = color ?? theme.accent;
  const ringScale = interpolate(p, [0, 1], [0.2, 1.35]);

  return (
    <div
      style={{
        position: 'absolute',
        left: `${xPct}%`,
        top: `${yPct}%`,
        width: 0,
        height: 0,
        pointerEvents: 'none',
        zIndex: 48,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: -radius * 0.65,
          top: -radius * 0.65,
          width: radius * 1.3,
          height: radius * 1.3,
          borderRadius: '50%',
          border: `3px solid ${baseColor}`,
          transform: `scale(${ringScale})`,
          opacity: fade * 0.55,
        }}
      />

      {Array.from({ length: PARTICLE_COUNT }).map((_, i) => {
        const angle = (i / PARTICLE_COUNT) * Math.PI * 2 + (i % 2) * 0.14;
        const speedFactor = 0.62 + ((i * 37) % 10) / 18;
        const dist = radius * speedFactor * p;
        const px = Math.cos(angle) * dist;
        const py = Math.sin(angle) * dist;
        const size = i % 3 === 0 ? 12 : i % 2 === 0 ? 9 : 6;
        const dotColor = i % 4 === 0 ? '#F59E0B' : i % 3 === 0 ? '#60A5FA' : baseColor;

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: px - size / 2,
              top: py - size / 2,
              width: size,
              height: size,
              borderRadius: i % 5 === 0 ? 3 : '50%',
              background: dotColor,
              boxShadow: `0 0 14px ${dotColor}`,
              transform: `rotate(${p * 180}deg) scale(${interpolate(p, [0, 0.3, 1], [0.4, 1.15, 0.35])})`,
              opacity: fade,
            }}
          />
        );
      })}
    </div>
  );
};
