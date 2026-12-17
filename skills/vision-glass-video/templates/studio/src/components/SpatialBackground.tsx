import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { VISION_GLASS } from '../theme/visionGlass';

export const SpatialBackground: React.FC<{ subtle?: boolean }> = ({ subtle = false }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = (frame / Math.max(durationInFrames, 1)) * Math.PI * 2;
  const driftX = Math.sin(progress) * 45;
  const driftY = Math.cos(progress) * 32;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: VISION_GLASS.colors.backdropBase,
        overflow: 'hidden',
      }}
    >
      {/* Top-left cool silver-blue atmospheric orb */}
      <div
        style={{
          position: 'absolute',
          top: -180 + driftY,
          left: -140 + driftX,
          width: 980,
          height: 980,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${VISION_GLASS.colors.orbSilverBlue} 0%, rgba(214,228,250,0) 70%)`,
          filter: 'blur(40px)',
          opacity: subtle ? 0.75 : 0.95,
        }}
      />
      {/* Top-right pearl lavender atmospheric orb */}
      <div
        style={{
          position: 'absolute',
          top: -120 - driftY * 0.6,
          right: -180 - driftX * 0.5,
          width: 1050,
          height: 1050,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${VISION_GLASS.colors.orbPearlLavender} 0%, rgba(230,225,250,0) 70%)`,
          filter: 'blur(48px)',
          opacity: subtle ? 0.7 : 0.9,
        }}
      />
      {/* Bottom misty aqua orb */}
      <div
        style={{
          position: 'absolute',
          bottom: -260 + driftY * 0.5,
          left: '28%',
          width: 1120,
          height: 840,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${VISION_GLASS.colors.orbMistyAqua} 0%, rgba(220,242,244,0) 72%)`,
          filter: 'blur(52px)',
          opacity: subtle ? 0.65 : 0.85,
        }}
      />
      {/* Subtle studio luminous vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(255,255,255,0.45) 0%, rgba(238,242,249,0.18) 65%, rgba(214,224,242,0.38) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
