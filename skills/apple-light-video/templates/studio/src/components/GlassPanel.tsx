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
  sheen?: boolean;
  beam?: boolean;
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
  sheen = true,
  beam,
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
  const resolvedRadius = borderRadius ?? theme.panelRadius;

  // Periodic glass sheen sweep
  const sheenAge = Math.max(0, (frame - delayFrames) % 150);
  const sheenX = interpolate(sheenAge, [4, 40], [-45, 145], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const showSheen = sheen && animate && sheenAge >= 4 && sheenAge <= 42;
  const showBeam = (beam ?? highlighted) && animate;
  const beamAngle = (frame * 3.2) % 360;

  return (
    <div
      style={{
        background: strong ? theme.cardFillStrong : theme.cardFill,
        backdropFilter: backdrop,
        WebkitBackdropFilter: backdrop,
        border: highlighted ? `1.5px solid ${theme.accentBorder}` : theme.border,
        boxShadow: highlighted ? theme.shadowFloating : theme.shadowSpatial,
        borderRadius: resolvedRadius,
        transform,
        opacity,
        position: 'relative',
        overflow: style?.overflow ?? 'hidden',
        ...style,
      }}
    >
      {/* Top crisp glass inner highlight edge */}
      {!theme.isDark && (
        <div
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            top: 0,
            height: 1.5,
            background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.9) 50%, rgba(255,255,255,0) 100%)',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        />
      )}

      {/* Animated Conic Border Beam on highlighted / flagship cards */}
      {showBeam && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: resolvedRadius,
            padding: 2,
            background: `conic-gradient(from ${beamAngle}deg at 50% 50%, transparent 0deg, ${theme.accent} 48deg, #60A5FA 78deg, transparent 120deg)`,
            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
            opacity: 0.78,
            pointerEvents: 'none',
            zIndex: 3,
          }}
        />
      )}

      {/* Diagonal translucent specular sweep */}
      {showSheen && (
        <div
          style={{
            position: 'absolute',
            top: '-30%',
            bottom: '-30%',
            left: `${sheenX}%`,
            width: '28%',
            transform: 'rotate(20deg)',
            background: theme.isDark
              ? 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0) 100%)'
              : 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.22) 50%, rgba(255,255,255,0) 100%)',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        />
      )}

      {children}
    </div>
  );
};
