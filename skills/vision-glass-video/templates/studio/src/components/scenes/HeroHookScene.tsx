import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { HeroHookProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { HEADLINE_FONT_STACKS } from '../../theme/themes';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';
import { ThreeHeroAccent } from '../ThreeHeroAccent';
import { SplitTextReveal } from '../SplitTextReveal';
import { RiveBadge } from '../RiveBadge';

export const HeroHookScene: React.FC<HeroHookProps> = ({
  badge,
  title,
  highlight,
  subtitle,
  pills = [],
  show3D = true,
  riveSrc,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const theme = useTheme();
  const isPortrait = height > width;
  const { align, headlineFont, badgeRadius, chrome } = theme.styleProfile;
  const isLeft = align === 'left';
  const headlineFamily = HEADLINE_FONT_STACKS[headlineFont];
  const allowThreeAccent =
    show3D && (chrome === 'spatial-glass' || chrome === 'linear-nebula' || chrome === 'emerald-terminal');

  const ringScale = spring({
    frame,
    fps,
    config: VISION_GLASS.spring.smooth,
  });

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

      {allowThreeAccent && <ThreeHeroAccent />}

      {(chrome === 'spatial-glass' || chrome === 'linear-nebula') && (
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
      )}

      <GlassPanel
        strong
        highlighted
        tiltDeg={isPortrait || chrome === 'swiss-brutalist' ? undefined : { x: 1.5, y: -1.5 }}
        borderRadius={chrome === 'swiss-brutalist' || chrome === 'vercel-hud' ? theme.panelRadius : theme.panelRadius + 8}
        style={{
          width: isPortrait ? '100%' : 1240,
          maxWidth: isPortrait ? 960 : 1240,
          padding: isPortrait ? '64px 48px' : '64px 76px',
          textAlign: isLeft ? 'left' : 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: isLeft ? 'flex-start' : 'center',
          gap: isPortrait ? 28 : 24,
          zIndex: 5,
        }}
      >
        {riveSrc && <RiveBadge src={riveSrc} size={86} />}

        {chrome === 'swiss-brutalist' && (
          <div style={{ width: 96, height: 6, background: theme.accent }} />
        )}

        {badge && (
          <div
            style={{
              padding: '10px 24px',
              borderRadius: badgeRadius,
              background: theme.accentSoft,
              border: `1.5px solid ${theme.accentBorder}`,
              color: theme.accent,
              fontFamily: headlineFamily,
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
            fontFamily: headlineFamily,
            fontSize: isPortrait ? 64 : 76,
            fontWeight: 900,
            lineHeight: 1.22,
            color: theme.inkPrimary,
            letterSpacing: chrome === 'vercel-hud' || chrome === 'emerald-terminal' ? '-0.02em' : '-0.01em',
          }}
        >
          <SplitTextReveal
            text={title}
            highlight={highlight}
            highlightColor={theme.accent}
            baseColor={theme.inkPrimary}
            delayFrames={2}
            staggerFrames={2}
          />
        </div>

        <div
          style={{
            fontSize: isPortrait ? 31 : 32,
            fontWeight: 500,
            color: theme.inkSecondary,
            maxWidth: isPortrait ? 840 : 960,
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
              justifyContent: isLeft ? 'flex-start' : 'center',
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
                    borderRadius: badgeRadius,
                    background: theme.cardSubtleSurface,
                    border: theme.border,
                    fontFamily: headlineFont === 'mono' ? headlineFamily : undefined,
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
