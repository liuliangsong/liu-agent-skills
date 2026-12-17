import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { HeroHookProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';
import { ThreeHeroAccent } from '../ThreeHeroAccent';
import { RoughAnnotation } from '../RoughAnnotation';

export const HeroHookScene: React.FC<HeroHookProps> = ({
  badge,
  title,
  highlight,
  subtitle,
  pills = [],
  show3D = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const theme = useTheme();
  const isPortrait = height > width;

  const ringScale = spring({
    frame,
    fps,
    config: VISION_GLASS.spring.smooth,
  });

  const highlightProg = interpolate(frame, [10, 28], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const renderTitle = () => {
    if (!highlight || !title.includes(highlight)) return title;
    const parts = title.split(highlight);
    return (
      <>
        {parts[0]}
        <span style={{ color: theme.accent, position: 'relative', display: 'inline-block' }}>
          <span style={{ position: 'relative', zIndex: 2 }}>{highlight}</span>
          <RoughAnnotation
            kind="highlight"
            width={Math.max(160, highlight.length * (isPortrait ? 48 : 56))}
            height={32}
            color={theme.accent}
            progress={highlightProg}
            seed={9}
            style={{
              position: 'absolute',
              left: -6,
              bottom: 2,
              zIndex: 1,
            }}
          />
        </span>
        {parts.slice(1).join(highlight)}
      </>
    );
  };

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: isPortrait ? '210px 52px 530px' : '90px 120px 130px',
        fontFamily: VISION_GLASS.fonts.sans,
      }}
    >
      <SfxAudio name="chime.wav" fromFrame={2} durationFrames={26} volume={0.25} />
      {pills.map((_, i) => (
        <SfxAudio key={i} name="pop.wav" fromFrame={14 + i * 5} durationFrames={8} volume={0.18} />
      ))}

      {show3D && <ThreeHeroAccent />}

      <div
        style={{
          position: 'absolute',
          width: isPortrait ? 820 : 700,
          height: isPortrait ? 820 : 700,
          borderRadius: '50%',
          border: `2px solid ${theme.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.72)'}`,
          boxShadow: `0 0 80px ${theme.accentGlow}`,
          transform: `scale(${interpolate(ringScale, [0, 1], [0.82, 1])}) rotate(${frame * 0.2}deg)`,
          opacity: interpolate(ringScale, [0, 1], [0, 0.65]),
        }}
      />

      <GlassPanel
        strong
        highlighted
        tiltDeg={isPortrait ? undefined : { x: 1.5, y: -1.5 }}
        borderRadius={theme.panelRadius + 8}
        style={{
          width: isPortrait ? '100%' : 1240,
          maxWidth: isPortrait ? 960 : 1240,
          padding: isPortrait ? '64px 48px' : '64px 76px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: isPortrait ? 28 : 24,
          zIndex: 5,
        }}
      >
        {badge && (
          <div
            style={{
              padding: '10px 24px',
              borderRadius: VISION_GLASS.radii.pill,
              background: theme.accentSoft,
              border: `1.5px solid ${theme.accentBorder}`,
              color: theme.accent,
              fontSize: isPortrait ? 25 : 22,
              fontWeight: 800,
              letterSpacing: '0.04em',
            }}
          >
            {badge}
          </div>
        )}

        <div
          style={{
            fontSize: isPortrait ? 68 : 80,
            fontWeight: 900,
            lineHeight: 1.2,
            color: theme.inkPrimary,
            letterSpacing: '-0.01em',
          }}
        >
          {renderTitle()}
        </div>

        <div
          style={{
            fontSize: isPortrait ? 31 : 32,
            fontWeight: 500,
            color: theme.inkSecondary,
            maxWidth: isPortrait ? 840 : 920,
            lineHeight: 1.48,
          }}
        >
          {subtitle}
        </div>

        {pills.length > 0 && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 14,
              marginTop: 8,
            }}
          >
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
                    padding: isPortrait ? '12px 26px' : '10px 22px',
                    borderRadius: VISION_GLASS.radii.pill,
                    background: theme.cardSubtleSurface,
                    border: theme.border,
                    color: theme.inkPrimary,
                    fontSize: isPortrait ? 24 : 22,
                    fontWeight: 700,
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
