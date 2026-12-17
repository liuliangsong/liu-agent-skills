import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { noise2D } from '@remotion/noise';
import { CameraCue } from '../types/storyboard';

const TRANSITION_FRAMES = 14;

export const CameraRig: React.FC<{
  seed?: number;
  impact?: boolean;
  cameraCues?: CameraCue[];
  sceneStartSec?: number;
  children: React.ReactNode;
}> = ({ seed = 0, impact = false, cameraCues, sceneStartSec = 0, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps, width, height } = useVideoConfig();

  const t = frame / Math.max(durationInFrames, 1);

  // Nonlinear ease-out settle on scene entry + gentle drift
  const entrySettle = interpolate(frame, [0, 16], [impact ? 1.065 : 1.045, 1.0], {
    easing: Easing.out(Easing.exp),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const slowDriftScale = seed % 2 === 0
    ? interpolate(t, [0, 1], [1.0, 1.022])
    : interpolate(t, [0, 1], [1.02, 1.0]);

  // Keyframe camera cues (pan/zoom locked to spoken beats)
  let cueScale = 1.0;
  let cueX = 0;
  let cueY = 0;
  if (cameraCues && cameraCues.length > 0) {
    const sorted = [...cameraCues].sort((a, b) => a.atSec - b.atSec);
    let curScale = 1.0;
    let curXPct = 50;
    let curYPct = 50;

    for (const cue of sorted) {
      const targetFrame = Math.max(0, Math.round((cue.atSec - sceneStartSec) * fps));
      if (frame >= targetFrame) {
        const prog = interpolate(
          frame,
          [targetFrame, targetFrame + TRANSITION_FRAMES],
          [0, 1],
          {
            easing: Easing.inOut(Easing.cubic),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          },
        );
        curScale = interpolate(prog, [0, 1], [curScale, cue.scale]);
        curXPct = interpolate(prog, [0, 1], [curXPct, cue.xPct ?? 50]);
        curYPct = interpolate(prog, [0, 1], [curYPct, cue.yPct ?? 50]);
      }
    }
    cueScale = curScale;
    const maxPanX = ((cueScale - 1) * width) / 2;
    const maxPanY = ((cueScale - 1) * height) / 2;
    const rawX = ((50 - curXPct) / 50) * width * 0.42;
    const rawY = ((50 - curYPct) / 50) * height * 0.42;
    cueX = Math.max(-maxPanX, Math.min(maxPanX, rawX));
    cueY = Math.max(-maxPanY, Math.min(maxPanY, rawY));
  }

  // Organic handheld Perlin/Simplex micro-motion via @remotion/noise
  const driftX = noise2D(`cam-x-${seed}`, frame * 0.008, seed) * 6;
  const driftY = noise2D(`cam-y-${seed}`, frame * 0.008, seed + 10) * 4;

  // Brief damped impact micro-shake for kinetic emphasis scenes
  const shakeEnv = impact
    ? interpolate(frame, [0, 10], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 0;
  const shakeX = shakeEnv * noise2D('shake-x', frame * 0.8, seed) * 10;
  const shakeY = shakeEnv * noise2D('shake-y', frame * 0.8, seed + 5) * 8;

  const scale = entrySettle * slowDriftScale * cueScale;

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${cueX + driftX + shakeX}px, ${cueY + driftY + shakeY}px) scale(${scale})`,
        transformOrigin: 'center center',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
