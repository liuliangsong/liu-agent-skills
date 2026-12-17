import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { SurfaceTone } from '../types/storyboard';

/**
 * Full-bleed dramatic contrast surface rendered behind dark/midnight or crimson alert scenes
 * to break white-on-white monotony and create editorial Keynote light-dark rhythm.
 */
export const SceneSurfaceBackdrop: React.FC<{ surface?: SurfaceTone }> = ({ surface }) => {
  const frame = useCurrentFrame();
  if (!surface || surface === 'light') return null;

  const isCrimson = surface === 'crimson';
  const gridShift = (frame * 1.4) % 68;
  const glowColor = isCrimson ? 'rgba(244, 63, 94, 0.28)' : 'rgba(56, 189, 248, 0.28)';
  const secondaryGlow = isCrimson ? 'rgba(225, 29, 72, 0.16)' : 'rgba(37, 99, 235, 0.24)';

  return (
    <AbsoluteFill
      style={{
        background: isCrimson
          ? 'linear-gradient(165deg, #270A16 0%, #11050B 55%, #070306 100%)'
          : 'linear-gradient(165deg, #0D1936 0%, #070D1D 55%, #040711 100%)',
        overflow: 'hidden',
        zIndex: 0,
      }}
    >
      {/* Top atmospheric spotlight */}
      <div
        style={{
          position: 'absolute',
          top: '-14%',
          left: '10%',
          width: '80%',
          height: '55%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${glowColor} 0%, rgba(0,0,0,0) 72%)`,
          filter: 'blur(42px)',
        }}
      />

      {/* Lower ambient glow */}
      <div
        style={{
          position: 'absolute',
          bottom: '-18%',
          right: '-10%',
          width: '90%',
          height: '55%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${secondaryGlow} 0%, rgba(0,0,0,0) 70%)`,
          filter: 'blur(48px)',
        }}
      />

      {/* 3D Perspective floor grid */}
      <div
        style={{
          position: 'absolute',
          left: '-30%',
          right: '-30%',
          bottom: '-14%',
          height: '54%',
          perspective: '560px',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '150%',
            transform: 'rotateX(68deg)',
            transformOrigin: '50% 100%',
            backgroundImage: isCrimson
              ? 'linear-gradient(to right, rgba(244,63,94,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,63,94,0.16) 1px, transparent 1px)'
              : 'linear-gradient(to right, rgba(96,165,250,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(96,165,250,0.16) 1px, transparent 1px)',
            backgroundSize: '68px 68px',
            backgroundPosition: `0px ${gridShift}px`,
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.85) 12%, rgba(0,0,0,0) 90%)',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.85) 12%, rgba(0,0,0,0) 90%)',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
