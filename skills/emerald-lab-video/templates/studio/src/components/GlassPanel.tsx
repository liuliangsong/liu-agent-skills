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
  const showBeam =
    (beam ?? highlighted) &&
    animate &&
    (theme.styleProfile.chrome === 'spatial-glass' || theme.styleProfile.chrome === 'linear-nebula');
  const beamAngle = (frame * 3.2) % 360;
  const chrome = theme.styleProfile.chrome;
  const allowSheen =
    showSheen &&
    (chrome === 'spatial-glass' || chrome === 'linear-nebula' || chrome === 'ceramic-clean');

  const resolvedBorder =
    chrome === 'swiss-brutalist'
      ? highlighted
        ? `2px solid ${theme.inkPrimary}`
        : theme.border
      : chrome === 'ceramic-clean'
        ? highlighted
          ? `1px solid ${theme.accentBorder}`
          : theme.border
        : highlighted
          ? `1.5px solid ${theme.accentBorder}`
          : theme.border;

  return (
    <div
      style={{
        background: strong ? theme.cardFillStrong : theme.cardFill,
        backdropFilter: chrome === 'swiss-brutalist' ? undefined : backdrop,
        WebkitBackdropFilter: chrome === 'swiss-brutalist' ? undefined : backdrop,
        border: resolvedBorder,
        borderTop:
          chrome === 'swiss-brutalist' && highlighted
            ? `6px solid ${theme.accent}`
            : chrome === 'editorial-frame' && highlighted
              ? `2.5px solid ${theme.accent}`
              : undefined,
        boxShadow: highlighted ? theme.shadowFloating : theme.shadowSpatial,
        borderRadius: resolvedRadius,
        transform,
        opacity,
        position: 'relative',
        overflow: style?.overflow ?? 'hidden',
        ...style,
      }}
    >
      {/* Spatial / Porcelain top crisp inner highlight edge */}
      {(chrome === 'spatial-glass' || chrome === 'ceramic-clean') && !theme.isDark && (
        <div
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            top: 0,
            height: 1.5,
            background:
              chrome === 'spatial-glass'
                ? 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.92) 50%, rgba(255,255,255,0) 100%)'
                : 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.75) 50%, rgba(255,255,255,0) 100%)',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        />
      )}

      {/* Linear Nebula top cyan/indigo edge glow */}
      {chrome === 'linear-nebula' && (
        <div
          style={{
            position: 'absolute',
            left: 24,
            right: 24,
            top: 0,
            height: 1.5,
            background: `linear-gradient(90deg, transparent 0%, ${theme.accent} 45%, ${theme.accentSecondary} 70%, transparent 100%)`,
            opacity: highlighted ? 0.92 : 0.45,
            pointerEvents: 'none',
            zIndex: 2,
          }}
        />
      )}

      {/* Warm Graphite Editorial gold inset hairline */}
      {chrome === 'editorial-frame' && (
        <div
          style={{
            position: 'absolute',
            inset: 8,
            borderRadius: Math.max(4, resolvedRadius - 6),
            border: '1px solid rgba(245,158,11,0.18)',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        />
      )}

      {/* Vercel HUD sharp L-corner brackets */}
      {chrome === 'vercel-hud' && (
        <>
          {[
            { top: 8, left: 8, borderTop: true, borderLeft: true },
            { top: 8, right: 8, borderTop: true, borderRight: true },
            { bottom: 8, left: 8, borderBottom: true, borderLeft: true },
            { bottom: 8, right: 8, borderBottom: true, borderRight: true },
          ].map((c, idx) => {
            const tickColor = highlighted ? theme.accent : 'rgba(255,255,255,0.52)';
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  width: 12,
                  height: 12,
                  top: c.top,
                  bottom: c.bottom,
                  left: c.left,
                  right: c.right,
                  borderTop: c.borderTop ? `2px solid ${tickColor}` : undefined,
                  borderBottom: c.borderBottom ? `2px solid ${tickColor}` : undefined,
                  borderLeft: c.borderLeft ? `2px solid ${tickColor}` : undefined,
                  borderRight: c.borderRight ? `2px solid ${tickColor}` : undefined,
                  pointerEvents: 'none',
                  zIndex: 3,
                }}
              />
            );
          })}
        </>
      )}

      {/* Emerald Terminal matrix scanlines & compact top-right status pulse */}
      {chrome === 'emerald-terminal' && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'repeating-linear-gradient(180deg, rgba(52,211,153,0.03) 0px, rgba(52,211,153,0.03) 1px, transparent 1px, transparent 6px)',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          />
          {strong && (
            <div
              style={{
                position: 'absolute',
                bottom: 10,
                right: 16,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontFamily: '"JetBrains Mono", Consolas, monospace',
                fontSize: 11,
                fontWeight: 700,
                color: theme.accent,
                opacity: 0.78,
                letterSpacing: '0.06em',
                pointerEvents: 'none',
                zIndex: 3,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: theme.accent,
                  boxShadow: `0 0 8px ${theme.accent}`,
                }}
              />
              SYS.LIVE
            </div>
          )}
        </>
      )}

      {/* Animated Conic Border Beam on highlighted spatial / linear cards */}
      {showBeam && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: resolvedRadius,
            padding: 2,
            background: `conic-gradient(from ${beamAngle}deg at 50% 50%, transparent 0deg, ${theme.accent} 48deg, ${theme.accentSecondary} 78deg, transparent 120deg)`,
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
      {allowSheen && (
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
              : chrome === 'ceramic-clean'
                ? 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.14) 50%, rgba(255,255,255,0) 100%)'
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
