import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { HeroHookProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';

export const HeroHookScene: React.FC<HeroHookProps> = ({
  badge,
  title,
  highlight,
  subtitle,
  pills = [],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();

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
        <span style={{ color: theme.accent }}>{highlight}</span>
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
      <SfxAudio name="chime.wav" fromFrame={2} durationFrames={26} volume={0.25} />
      {pills.map((_, i) => (
        <SfxAudio key={i} name="pop.wav" fromFrame={14 + i * 5} durationFrames={8} volume={0.18} />
      ))}

      <div
        style={{
          position: 'absolute',
          width: 680,
          height: 680,
          borderRadius: '50%',
          border: `2px solid ${theme.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.72)'}`,
          boxShadow: `0 0 80px ${theme.accentGlow}`,
          transform: `scale(${interpolate(ringScale, [0, 1], [0.82, 1])}) rotate(${frame * 0.2}deg)`,
          opacity: interpolate(ringScale, [0, 1], [0, 0.65]),
        }}
      />

      <GlassPanel
        strong
        tiltDeg={{ x: 1.5, y: -1.5 }}
        borderRadius={theme.panelRadius + 8}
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
              background: theme.accentSoft,
              border: `1px solid ${theme.accentBorder}`,
              color: theme.accent,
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
            color: theme.inkPrimary,
            letterSpacing: '-0.01em',
          }}
        >
          {renderTitle()}
        </div>

        <div
          style={{
            fontSize: 32,
            fontWeight: 500,
            color: theme.inkSecondary,
            maxWidth: 920,
            lineHeight: 1.45,
          }}
        >
          {subtitle}
        </div>

        {pills.length > 0 && (
          <div style={{ display: 'flex', gap: 16, marginTop: 10 }}>
            {pills.map((pill, i) => {
              const pSpring = spring({
                frame: Math.max(0, frame - (14 + i * 5)),
                fps,
                config: VISION_GLASS.spring.snappy,
              });
              return (
                <div
                  key={i}
                  style={{
                    padding: '10px 22px',
                    borderRadius: VISION_GLASS.radii.pill,
                    background: theme.cardSubtleSurface,
                    border: theme.border,
                    color: theme.inkPrimary,
                    fontSize: 22,
                    fontWeight: 600,
                    transform: `translateY(${interpolate(pSpring, [0, 1], [16, 0])}px) scale(${interpolate(pSpring, [0, 1], [0.9, 1])})`,
                    opacity: pSpring,
                  }}
                >
                  {pill}
                </div>
              );
            })}
          </div>
        )}
      </GlassPanel>
    </AbsoluteFill>
  );
};
