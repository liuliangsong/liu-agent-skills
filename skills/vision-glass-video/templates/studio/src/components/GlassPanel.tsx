import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { VISION_GLASS } from '../theme/visionGlass';

interface GlassPanelProps {
  children: React.ReactNode;
  delayFrames?: number;
  animate?: boolean;
  strong?: boolean;
  tiltDeg?: { x?: number; y?: number };
  borderRadius?: number;
  style?: React.CSSProperties;
  highlighted?: boolean;
}

export const GlassPanel: React.FC<GlassPanelProps> = ({
  children,
  delayFrames = 0,
  animate = true,
  strong = false,
  tiltDeg,
  borderRadius = VISION_GLASS.radii.panel,
  style,
  highlighted = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = animate
    ? spring({
        frame: Math.max(0, frame - delayFrames),
        fps,
        config: VISION_GLASS.spring.smooth,
      })
    : 1;

  const translateY = interpolate(enter, [0, 1], [28, 0]);
  const scale = interpolate(enter, [0, 1], [0.96, 1]);
  const opacity = interpolate(enter, [0, 1], [0, 1]);

  const rx = tiltDeg?.x ?? 0;
  const ry = tiltDeg?.y ?? 0;
  const transform = `perspective(1400px) translateY(${translateY}px) scale(${scale}) rotateX(${rx}deg) rotateY(${ry}deg)`;

  return (
    <div
      style={{
        background: strong ? VISION_GLASS.colors.glassFillStrong : VISION_GLASS.colors.glassFill,
        backdropFilter: 'blur(28px) saturate(165%)',
        WebkitBackdropFilter: 'blur(28px) saturate(165%)',
        border: highlighted
          ? `1.5px solid ${VISION_GLASS.colors.accentBorder}`
          : VISION_GLASS.colors.specularRim,
        boxShadow: highlighted
          ? `0 24px 56px ${VISION_GLASS.colors.accentGlow}, ${VISION_GLASS.colors.shadowFloating}`
          : VISION_GLASS.colors.shadowSpatial,
        borderRadius,
        transform,
        opacity,
        position: 'relative',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
