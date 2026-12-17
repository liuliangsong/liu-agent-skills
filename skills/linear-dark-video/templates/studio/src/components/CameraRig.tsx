import React, { useId } from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { noise2D } from '@remotion/noise';
import { CameraCue } from '../types/storyboard';

const TRANSITION_FRAMES = 14;

function evalCameraState(
  evalFrame: number,
  durationInFrames: number,
  fps: number,
  width: number,
  height: number,
  seed: number,
  impact: boolean,
  cameraCues?: CameraCue[],
  sceneStartSec = 0,
) {
  const safeF = Math.max(0, evalFrame);
  const t = safeF / Math.max(durationInFrames, 1);

  const entrySettle = interpolate(safeF, [0, 16], [impact ? 1.065 : 1.045, 1.0], {
    easing: Easing.out(Easing.exp),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const slowDriftScale = seed % 2 === 0
    ? interpolate(t, [0, 1], [1.0, 1.022])
    : interpolate(t, [0, 1], [1.02, 1.0]);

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
      if (safeF >= targetFrame) {
        const easing = cue.anticipation
          ? Easing.bezier(0.32, -0.18, 0.22, 1.04)
          : Easing.inOut(Easing.cubic);
        const prog = interpolate(
          safeF,
          [targetFrame, targetFrame + TRANSITION_FRAMES],
          [0, 1],
          {
            easing,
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
    const maxPanX = Math.max(0, ((cueScale - 1) * width) / 2);
    const maxPanY = Math.max(0, ((cueScale - 1) * height) / 2);
    const rawX = ((50 - curXPct) / 50) * width * 0.42;
    const rawY = ((50 - curYPct) / 50) * height * 0.42;
    cueX = Math.max(-maxPanX, Math.min(maxPanX, rawX));
    cueY = Math.max(-maxPanY, Math.min(maxPanY, rawY));
  }

  const driftX = noise2D(`cam-x-${seed}`, safeF * 0.008, seed) * 6;
  const driftY = noise2D(`cam-y-${seed}`, safeF * 0.008, seed + 10) * 4;

  const shakeEnv = impact
    ? interpolate(safeF, [0, 10], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 0;
  const shakeX = shakeEnv * noise2D('shake-x', safeF * 0.8, seed) * 10;
  const shakeY = shakeEnv * noise2D('shake-y', safeF * 0.8, seed + 5) * 8;

  return {
    x: cueX + driftX + shakeX,
    y: cueY + driftY + shakeY,
    scale: entrySettle * slowDriftScale * cueScale,
  };
}

export const CameraRig: React.FC<{
  seed?: number;
  impact?: boolean;
  cameraCues?: CameraCue[];
  sceneStartSec?: number;
  children: React.ReactNode;
}> = ({ seed = 0, impact = false, cameraCues, sceneStartSec = 0, children }) => {
  const rawId = useId().replace(/:/g, '');
  const filterId = `cam-mblur-${rawId}`;
  const frame = useCurrentFrame();
  const { durationInFrames, fps, width, height } = useVideoConfig();

  const cur = evalCameraState(frame, durationInFrames, fps, width, height, seed, impact, cameraCues, sceneStartSec);
  const prev = evalCameraState(frame - 1, durationInFrames, fps, width, height, seed, impact, cameraCues, sceneStartSec);

  const velX = cur.x - prev.x;
  const velY = cur.y - prev.y;
  const speed = Math.hypot(velX, velY);
  const useMotionBlur = frame > 0 && speed > 8;

  const blurX = useMotionBlur ? Math.min(14, Math.abs(velX) * 0.35) : 0;
  const blurY = useMotionBlur ? Math.min(14, Math.abs(velY) * 0.35) : 0;
  const tiltY = Math.max(-2.2, Math.min(2.2, velX * 0.04));
  const tiltX = Math.max(-1.6, Math.min(1.6, -velY * 0.04));

  return (
    <AbsoluteFill>
      {useMotionBlur && (blurX > 0.3 || blurY > 0.3) && (
        <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }}>
          <defs>
            <filter id={filterId} x="-8%" y="-8%" width="116%" height="116%">
              <feGaussianBlur in="SourceGraphic" stdDeviation={`${blurX.toFixed(2)} ${blurY.toFixed(2)}`} />
            </filter>
          </defs>
        </svg>
      )}
      <AbsoluteFill
        style={{
          transform: `perspective(1800px) translate(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px) rotateY(${tiltY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg) scale(${cur.scale.toFixed(4)})`,
          transformOrigin: 'center center',
          filter: useMotionBlur && (blurX > 0.3 || blurY > 0.3) ? `url(#${filterId})` : 'none',
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
