import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { VISION_GLASS } from '../theme/visionGlass';
import { useTheme } from '../theme/ThemeContext';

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
  borderRadius,
  style,
  highlighted = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();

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

  const backdrop = theme.blurPx > 0 ? `blur(${theme.blurPx}px) saturate(165%)` : undefined;

  return (
    <div
      style={{
        background: strong ? theme.cardFillStrong : theme.cardFill,
        backdropFilter: backdrop,
        WebkitBackdropFilter: backdrop,
        border: highlighted ? `1.5px solid ${theme.accentBorder}` : theme.border,
        boxShadow: highlighted ? theme.shadowFloating : theme.shadowSpatial,
        borderRadius: borderRadius ?? theme.panelRadius,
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
