import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { evolvePath } from '@remotion/paths';

export const AnimatedPathAccent: React.FC<{
  width?: number;
  height?: number;
  color: string;
  delayFrames?: number;
  durationFrames?: number;
  strokeWidth?: number;
  pathD?: string;
}> = ({
  width = 240,
  height = 20,
  color,
  delayFrames = 6,
  durationFrames = 14,
  strokeWidth = 5,
  pathD = 'M 6 14 Q 120 3 234 12',
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [delayFrames, delayFrames + durationFrames], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const { strokeDasharray, strokeDashoffset } = evolvePath(progress, pathD);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ display: 'block', overflow: 'visible' }}
    >
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={strokeDasharray}
        strokeDashoffset={strokeDashoffset}
      />
    </svg>
  );
};
