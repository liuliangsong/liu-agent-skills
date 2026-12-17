import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Trail } from '@remotion/motion-blur';
import { KineticTypoProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';
import { AnimatedPathAccent } from '../AnimatedPathAccent';
import { SplitTextReveal } from '../SplitTextReveal';

/**
 * Pure-Light VisionOS KineticTypoScene:
 * Vibrant coral-rose alert accents or sapphire glow set cleanly over airy pearl-mist glass.
 */
export const KineticTypoScene: React.FC<KineticTypoProps> = ({
  kicker,
  lines,
  emphasisWord,
  subnote,
  mood = 'accent',
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const theme = useTheme();
  const isPortrait = height > width;

  const isAlert = mood === 'alert';
  const accentColor = isAlert ? '#E11D48' : theme.accent;
  const accentSoft = isAlert ? 'rgba(225, 29, 72, 0.12)' : theme.accentSoft;
  const accentGlow = isAlert ? 'rgba(244, 63, 94, 0.24)' : theme.accentGlow;

  const shock = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 110, mass: 0.9 },
  });

  const renderLine = (line: string, lineIdx: number) => {
    const enter = spring({
      frame: Math.max(0, frame - lineIdx * 7),
      fps,
      config: { damping: 15, stiffness: 180, mass: 0.8 },
    });
    const scale = interpolate(enter, [0, 1], [1.08, 1]);

    if (emphasisWord && line.includes(emphasisWord)) {
      const parts = line.split(emphasisWord);
      const pillProg = spring({
        frame: Math.max(0, frame - lineIdx * 7 - 4),
        fps,
        config: VISION_GLASS.spring.snappy,
      });
      return (
        <div
          key={lineIdx}
          style={{
            fontSize: isPortrait ? (lines.length <= 2 ? 72 : 62) : lines.length <= 2 ? 86 : 72,
            fontWeight: 900,
            lineHeight: 1.28,
            letterSpacing: '-0.02em',
            color: theme.inkPrimary,
            transform: `scale(${scale})`,
            textAlign: 'center',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <SplitTextReveal
            text={parts[0]}
            baseColor={theme.inkPrimary}
            delayFrames={lineIdx * 7}
            staggerFrames={2}
          />
          <span
            style={{
              display: 'inline-block',
              padding: isPortrait ? '4px 22px' : '4px 24px',
              margin: '0 8px',
              borderRadius: 20,
              background: accentColor,
              color: '#FFFFFF',
              boxShadow: `0 14px 36px ${accentGlow}`,
              transform: `scale(${interpolate(pillProg, [0, 1], [0.85, 1.03])})`,
              opacity: pillProg,
            }}
          >
            {emphasisWord}
          </span>
          {parts.slice(1).join(emphasisWord) && (
            <SplitTextReveal
              text={parts.slice(1).join(emphasisWord)}
              baseColor={theme.inkPrimary}
              delayFrames={lineIdx * 7 + 6}
              staggerFrames={2}
            />
          )}
        </div>
      );
    }

    return (
      <div
        key={lineIdx}
        style={{
          fontSize: isPortrait ? (lines.length <= 2 ? 72 : 62) : lines.length <= 2 ? 86 : 72,
          fontWeight: 900,
          lineHeight: 1.28,
          letterSpacing: '-0.02em',
          color: theme.inkPrimary,
          transform: `scale(${scale})`,
          textAlign: 'center',
        }}
      >
        <SplitTextReveal
          text={line}
          baseColor={theme.inkPrimary}
          delayFrames={lineIdx * 7}
          staggerFrames={2}
        />
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: isPortrait ? '210px 48px 530px' : '90px 100px 135px',
        fontFamily: VISION_GLASS.fonts.sans,
      }}
    >
      <SfxAudio name="hit.wav" fromFrame={0} durationFrames={22} volume={0.28} />
      {subnote && <SfxAudio name="pop.wav" fromFrame={18} durationFrames={12} volume={0.22} />}

      {/* Soft Pastel Spotlight Ring behind floating card */}
      <div
        style={{
          position: 'absolute',
          width: isPortrait ? 840 : 780,
          height: isPortrait ? 840 : 780,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accentSoft} 0%, rgba(255,255,255,0) 68%)`,
          border: `2.5px solid ${accentColor}`,
          transform: `scale(${interpolate(shock, [0, 1], [0.55, 1.22])})`,
          opacity: interpolate(shock, [0, 0.3, 1], [0.6, 0.35, 0]),
          pointerEvents: 'none',
        }}
      />

      <Trail layers={3} lagInFrames={0.4} trailOpacity={0.22}>
        <AbsoluteFill
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            padding: isPortrait ? '210px 48px 530px' : '90px 100px 135px',
          }}
        >
          <GlassPanel
            strong
            highlighted
            borderRadius={36}
            style={{
              width: isPortrait ? '100%' : 1380,
              maxWidth: isPortrait ? 960 : 1380,
              padding: isPortrait ? '64px 42px' : '60px 72px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: isPortrait ? 28 : 24,
              border: `2px solid ${accentColor}`,
              boxShadow: `0 28px 68px ${accentGlow}, ${theme.shadowSpatial}`,
            }}
          >
            {kicker && (
              <div
                style={{
                  padding: '10px 28px',
                  borderRadius: VISION_GLASS.radii.pill,
                  background: accentSoft,
                  border: `1.5px solid ${accentColor}`,
                  color: accentColor,
                  fontSize: isPortrait ? 26 : 24,
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                }}
              >
                {kicker}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
              {lines.map((l, i) => renderLine(l, i))}
            </div>

            <AnimatedPathAccent width={280} height={18} pathD="M 8 13 Q 140 2 272 11" color={accentColor} delayFrames={10} />

            {subnote && (
              <div
                style={{
                  fontSize: isPortrait ? 31 : 30,
                  fontWeight: 600,
                  color: theme.inkSecondary,
                  textAlign: 'center',
                  lineHeight: 1.45,
                }}
              >
                {subnote}
              </div>
            )}
          </GlassPanel>
        </AbsoluteFill>
      </Trail>
    </AbsoluteFill>
  );
};
