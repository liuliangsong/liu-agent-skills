import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { HeroHookProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { GlassPanel } from '../GlassPanel';

export const HeroHookScene: React.FC<HeroHookProps> = ({
  badge,
  title,
  highlight,
  subtitle,
  pills = [],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ringScale = spring({
    frame,
    fps,
    config: VISION_GLASS.spring.smooth,
  });

  const renderTitle = () => {
    if (!highlight || !title.includes(highlight)) return title;
    const parts = title.split(highlight);
    return (
      <>
        {parts[0]}
        <span style={{ color: VISION_GLASS.colors.accentSapphire }}>{highlight}</span>
        {parts.slice(1).join(highlight)}
      </>
    );
  };

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: '90px 120px 130px',
        fontFamily: VISION_GLASS.fonts.sans,
      }}
    >
      {/* Luminous VisionOS spatial light ring behind hero panel */}
      <div
        style={{
          position: 'absolute',
          width: 680,
          height: 680,
          borderRadius: '50%',
          border: '2px solid rgba(255,255,255,0.72)',
          boxShadow: `0 0 80px rgba(37, 99, 235, 0.14), inset 0 0 60px rgba(255,255,255,0.6)`,
          transform: `scale(${interpolate(ringScale, [0, 1], [0.82, 1])})`,
          opacity: interpolate(ringScale, [0, 1], [0, 0.65]),
        }}
      />

      <GlassPanel
        strong
        tiltDeg={{ x: 1.5, y: -1.5 }}
        borderRadius={36}
        style={{
          width: 1240,
          padding: '64px 76px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
        }}
      >
        {badge && (
          <div
            style={{
              padding: '8px 22px',
              borderRadius: VISION_GLASS.radii.pill,
              background: 'rgba(37, 99, 235, 0.10)',
              border: '1px solid rgba(37, 99, 235, 0.22)',
              color: VISION_GLASS.colors.accentSapphire,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: '0.04em',
            }}
          >
            {badge}
          </div>
        )}

        <div
          style={{
            fontSize: 80,
            fontWeight: 800,
            lineHeight: 1.18,
            color: VISION_GLASS.colors.inkPrimary,
            letterSpacing: '-0.01em',
          }}
        >
          {renderTitle()}
        </div>

        <div
          style={{
            fontSize: 32,
            fontWeight: 500,
            color: VISION_GLASS.colors.inkSecondary,
            maxWidth: 920,
            lineHeight: 1.45,
          }}
        >
          {subtitle}
        </div>

        {pills.length > 0 && (
          <div style={{ display: 'flex', gap: 16, marginTop: 10 }}>
            {pills.map((pill, i) => (
              <div
                key={i}
                style={{
                  padding: '10px 22px',
                  borderRadius: VISION_GLASS.radii.pill,
                  background: 'rgba(255,255,255,0.68)',
                  border: '1px solid rgba(255,255,255,0.9)',
                  color: VISION_GLASS.colors.inkPrimary,
                  fontSize: 22,
                  fontWeight: 600,
                  boxShadow: '0 8px 20px rgba(31,45,76,0.06)',
                }}
              >
                {pill}
              </div>
            ))}
          </div>
        )}
      </GlassPanel>
    </AbsoluteFill>
  );
};
