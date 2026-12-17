import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { noise2D } from '@remotion/noise';
import { makeCircle } from '@remotion/shapes';
import { useTheme } from '../theme/ThemeContext';
import { LiquidSilkShader } from './LiquidSilkShader';
import { LightLeak } from '@remotion/light-leaks';

const PARTICLES = [
  { x: 10, y: 18, size: 12, phase: 0.2 },
  { x: 24, y: 74, size: 18, phase: 1.4 },
  { x: 38, y: 26, size: 10, phase: 2.1 },
  { x: 54, y: 82, size: 16, phase: 0.9 },
  { x: 68, y: 16, size: 22, phase: 2.9 },
  { x: 82, y: 68, size: 11, phase: 1.8 },
  { x: 91, y: 34, size: 15, phase: 0.5 },
  { x: 16, y: 48, size: 9, phase: 2.5 },
  { x: 76, y: 46, size: 13, phase: 3.3 },
  { x: 46, y: 58, size: 10, phase: 1.1 },
  { x: 6, y: 88, size: 28, phase: 4.1 },
  { x: 88, y: 14, size: 26, phase: 3.7 },
];

export const SpatialBackground: React.FC<{ subtle?: boolean; enableShader?: boolean }> = ({
  subtle = false,
  enableShader = true,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const theme = useTheme();

  const t = frame / Math.max(durationInFrames, 1);
  const driftX = noise2D('orb-x', t * 1.4, 1) * 56;
  const driftY = noise2D('orb-y', t * 1.4, 2) * 42;
  const gridShiftY = (frame * 1.6) % 72;
  const { useSilkShader, useParticles, useFloorGrid, chrome } = theme.styleProfile;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.backdropBase,
        backgroundImage: `linear-gradient(160deg, ${theme.backdropBase} 0%, ${theme.backdropSecondary} 100%)`,
        overflow: 'hidden',
        zIndex: 0,
        isolation: 'isolate',
      }}
    >
      {/* 7.0 Frame-Deterministic GLSL Liquid Silk Background (only on atmospheric/spatial themes) */}
      {enableShader && !subtle && useSilkShader && <LiquidSilkShader />}

      {/* Subtle @remotion/light-leaks layered BEHIND foreground cards & text */}
      {!subtle && (useSilkShader || chrome === 'emerald-terminal') && (
        <AbsoluteFill
          style={{
            opacity: theme.isDark ? 0.16 : 0.14,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          <LightLeak seed={Math.floor(frame / 180) + 1} hueShift={theme.isDark ? 195 : 215} />
        </AbsoluteFill>
      )}

      {/* 3D Perspective Spatial Floor Grid (tech / HUD themes only) */}
      {useFloorGrid && (
        <div
          style={{
            position: 'absolute',
            left: '-35%',
            right: '-35%',
            bottom: '-18%',
            height: '62%',
            perspective: '580px',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          <div
            style={{
              width: '100%',
              height: '150%',
              transform: 'rotateX(68deg)',
              transformOrigin: '50% 100%',
              backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, ${theme.accentBorder} 1px, transparent 1px)`,
              backgroundSize: '72px 72px',
              backgroundPosition: `0px ${gridShiftY}px`,
              WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.8) 15%, rgba(0,0,0,0) 92%)',
              maskImage: 'linear-gradient(to top, rgba(0,0,0,0.8) 15%, rgba(0,0,0,0) 92%)',
              opacity: subtle ? 0.5 : 0.78,
            }}
          />
        </div>
      )}

      {theme.bgType === 'warm-vignette' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse at 50% 42%, rgba(245,158,11,0.06) 0%, transparent 56%, rgba(0,0,0,0.52) 100%)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />
      )}

      {theme.bgType === 'linear-dots' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            opacity: 0.45,
            zIndex: 1,
          }}
        />
      )}

      {theme.bgType === 'paper-grid' && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'linear-gradient(to right, rgba(20,20,20,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,20,20,0.055) 1px, transparent 1px)',
              backgroundSize: '42px 42px',
              zIndex: 1,
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: '5.5%',
              width: 2,
              background: 'rgba(225,77,42,0.30)',
              zIndex: 1,
            }}
          />
        </>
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
              zIndex: 1,
            }}
          />
          <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, opacity: 0.35, zIndex: 1 }}>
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
            zIndex: 1,
          }}
        />
      )}

      {chrome !== 'swiss-brutalist' && chrome !== 'vercel-hud' && (
        <>
          <div
            style={{
              position: 'absolute',
              top: -180 + driftY,
              left: -140 + driftX,
              width: 980,
              height: 980,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${theme.orbColors[0]} 0%, rgba(0,0,0,0) 70%)`,
              filter: chrome === 'ceramic-clean' ? 'blur(72px)' : 'blur(44px)',
              opacity: subtle ? 0.65 : chrome === 'ceramic-clean' ? 0.45 : 0.72,
              zIndex: 1,
            }}
          />
          {chrome !== 'ceramic-clean' && (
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
                opacity: subtle ? 0.6 : 0.68,
                zIndex: 1,
              }}
            />
          )}
        </>
      )}

      {useParticles &&
        PARTICLES.map((p, idx) => {
          const depthFactor = idx >= 10 ? 1.8 : 1.0;
          const nx = noise2D(`px-${idx}`, frame * 0.008, p.phase) * 2.8 * depthFactor;
          const ny = noise2D(`py-${idx}`, frame * 0.008, p.phase + 4) * 2.8 * depthFactor;
          const alpha = 0.28 + 0.22 * (0.5 + 0.5 * noise2D(`pa-${idx}`, frame * 0.015, p.phase));
          const circle = makeCircle({ radius: p.size / 2 });
          const isRing = idx % 3 === 0;
          if (chrome === 'emerald-terminal') {
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: `${p.x + nx}%`,
                  top: `${p.y + ny}%`,
                  width: Math.max(5, Math.round(p.size * 0.45)),
                  height: Math.max(5, Math.round(p.size * 0.45)),
                  border: `1.5px solid ${theme.accent}`,
                  background: isRing ? 'transparent' : theme.accent,
                  opacity: alpha * 0.55,
                  zIndex: 2,
                }}
              />
            );
          }
          return (
            <svg
              key={idx}
              width={p.size + 4}
              height={p.size + 4}
              viewBox={`0 0 ${p.size + 4} ${p.size + 4}`}
              style={{
                position: 'absolute',
                left: `${p.x + nx}%`,
                top: `${p.y + ny}%`,
                opacity: theme.isDark ? alpha * 0.5 : alpha * 0.72,
                filter:
                  idx >= 10
                    ? `blur(2px) drop-shadow(0 0 ${p.size}px ${theme.accentGlow})`
                    : `drop-shadow(0 0 ${p.size}px ${theme.accentGlow})`,
                zIndex: 2,
              }}
            >
              <g transform="translate(2,2)">
                <path
                  d={circle.path}
                  fill={isRing ? 'none' : theme.accent}
                  stroke={isRing ? theme.accent : 'none'}
                  strokeWidth={isRing ? 2 : 0}
                />
              </g>
            </svg>
          );
        })}
    </AbsoluteFill>
  );
};
