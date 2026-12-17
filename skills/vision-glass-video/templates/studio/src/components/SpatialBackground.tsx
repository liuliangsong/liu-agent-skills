import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { useTheme } from '../theme/ThemeContext';

export const SpatialBackground: React.FC<{ subtle?: boolean }> = ({ subtle = false }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const theme = useTheme();

  const progress = (frame / Math.max(durationInFrames, 1)) * Math.PI * 2;
  const driftX = Math.sin(progress) * 45;
  const driftY = Math.cos(progress) * 32;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.backdropBase,
        backgroundImage: `linear-gradient(160deg, ${theme.backdropBase} 0%, ${theme.backdropSecondary} 100%)`,
        overflow: 'hidden',
      }}
    >
      {theme.bgType === 'linear-dots' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            opacity: 0.45,
          }}
        />
      )}

      {theme.bgType === 'paper-grid' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(to right, rgba(20,20,20,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,20,20,0.045) 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />
      )}

      {theme.bgType === 'vercel-grid' && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
              backgroundSize: '120px 120px',
            }}
          />
          <svg
            width="100%"
            height="100%"
            style={{ position: 'absolute', inset: 0, opacity: 0.35 }}
          >
            <defs>
              <pattern id="crosshairs" width="240" height="240" patternUnits="userSpaceOnUse">
                <path d="M114 120 H126 M120 114 V126" stroke="#FFFFFF" strokeWidth="1.2" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#crosshairs)" />
          </svg>
        </>
      )}

      {theme.bgType === 'emerald-blueprint' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(to right, rgba(52,211,153,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(52,211,153,0.07) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />
      )}

      <div
        style={{
          position: 'absolute',
          top: -180 + driftY,
          left: -140 + driftX,
          width: 980,
          height: 980,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${theme.orbColors[0]} 0%, rgba(0,0,0,0) 70%)`,
          filter: 'blur(44px)',
          opacity: subtle ? 0.72 : 0.95,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: -120 - driftY * 0.6,
          right: -180 - driftX * 0.5,
          width: 1050,
          height: 1050,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${theme.orbColors[1]} 0%, rgba(0,0,0,0) 70%)`,
          filter: 'blur(48px)',
          opacity: subtle ? 0.68 : 0.9,
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: -260 + driftY * 0.5,
          left: '28%',
          width: 1120,
          height: 840,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${theme.orbColors[2]} 0%, rgba(0,0,0,0) 72%)`,
          filter: 'blur(52px)',
          opacity: subtle ? 0.65 : 0.85,
        }}
      />

      {theme.bgType === 'warm-vignette' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.02) 0%, rgba(0,0,0,0.45) 100%)',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
