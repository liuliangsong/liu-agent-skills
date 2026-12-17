import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { noise2D } from '@remotion/noise';

export const CameraRig: React.FC<{
  seed?: number;
  impact?: boolean;
  children: React.ReactNode;
}> = ({ seed = 0, impact = false, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const t = frame / Math.max(durationInFrames, 1);

  // Nonlinear ease-out settle on scene entry + gentle drift
  const entrySettle = interpolate(frame, [0, 16], [impact ? 1.065 : 1.045, 1.0], {
    easing: Easing.out(Easing.exp),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const slowDriftScale = seed % 2 === 0
    ? interpolate(t, [0, 1], [1.0, 1.028])
    : interpolate(t, [0, 1], [1.026, 1.0]);

  // Organic handheld Perlin/Simplex micro-motion via @remotion/noise
  const driftX = noise2D(`cam-x-${seed}`, frame * 0.008, seed) * 7;
  const driftY = noise2D(`cam-y-${seed}`, frame * 0.008, seed + 10) * 5;

  // Brief damped impact micro-shake for kinetic emphasis scenes
  const shakeEnv = impact
    ? interpolate(frame, [0, 10], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 0;
  const shakeX = shakeEnv * noise2D('shake-x', frame * 0.8, seed) * 10;
  const shakeY = shakeEnv * noise2D('shake-y', frame * 0.8, seed + 5) * 8;

  const scale = entrySettle * slowDriftScale;

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale}) translate(${driftX + shakeX}px, ${driftY + shakeY}px)`,
        transformOrigin: 'center center',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
