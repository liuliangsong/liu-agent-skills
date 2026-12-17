import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const CameraRig: React.FC<{
  seed?: number;
  children: React.ReactNode;
}> = ({ seed = 0, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const t = frame / Math.max(durationInFrames, 1);
  const zoomIn = seed % 2 === 0;
  const scale = zoomIn
    ? interpolate(t, [0, 1], [1.0, 1.036])
    : interpolate(t, [0, 1], [1.034, 1.0]);

  const panX = Math.sin(t * Math.PI * 2 + seed * 1.3) * 6;
  const panY = Math.cos(t * Math.PI * 1.5 + seed * 0.7) * 4;

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale}) translate(${panX}px, ${panY}px)`,
        transformOrigin: 'center center',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
