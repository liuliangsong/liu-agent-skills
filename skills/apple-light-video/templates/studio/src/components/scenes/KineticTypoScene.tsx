import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Trail } from '@remotion/motion-blur';
import { KineticTypoProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';
import { AnimatedPathAccent } from '../AnimatedPathAccent';

export const KineticTypoScene: React.FC<KineticTypoProps> = ({
  kicker,
  lines,
  emphasisWord,
  subnote,
  mood = 'accent',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();

  const accentColor = mood === 'alert' ? '#E11D48' : theme.accent;
  const accentSoft = mood === 'alert' ? 'rgba(225, 29, 72, 0.14)' : theme.accentSoft;
  const accentGlow = mood === 'alert' ? 'rgba(225, 29, 72, 0.28)' : theme.accentGlow;

  const shock = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 110, mass: 0.9 },
  });

  const renderLine = (line: string, lineIdx: number) => {
    const enter = spring({
      frame: Math.max(0, frame - lineIdx * 6),
      fps,
      config: { damping: 15, stiffness: 180, mass: 0.8 },
    });
    const y = interpolate(enter, [0, 1], [48, 0]);
    const scale = interpolate(enter, [0, 1], [1.14, 1]);
    const opacity = interpolate(enter, [0, 1], [0, 1]);

    let content: React.ReactNode = line;
    if (emphasisWord && line.includes(emphasisWord)) {
      const parts = line.split(emphasisWord);
      const pillProg = spring({
        frame: Math.max(0, frame - lineIdx * 6 - 4),
        fps,
        config: VISION_GLASS.spring.snappy,
      });
      content = (
        <>
          {parts[0]}
          <span
            style={{
              display: 'inline-block',
              padding: '4px 24px',
              margin: '0 6px',
              borderRadius: 20,
              background: accentColor,
              color: '#FFFFFF',
              boxShadow: `0 14px 36px ${accentGlow}`,
              transform: `scale(${interpolate(pillProg, [0, 1], [0.88, 1.03])})`,
            }}
          >
            {emphasisWord}
          </span>
          {parts.slice(1).join(emphasisWord)}
        </>
      );
    }

    return (
      <div
        key={lineIdx}
        style={{
          fontSize: lines.length <= 2 ? 88 : 74,
          fontWeight: 900,
          lineHeight: 1.24,
          letterSpacing: '-0.02em',
          color: theme.inkPrimary,
          transform: `translateY(${y}px) scale(${scale})`,
          opacity,
          textAlign: 'center',
        }}
      >
        {content}
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: '90px 100px 135px',
        fontFamily: VISION_GLASS.fonts.sans,
      }}
    >
      <SfxAudio name="hit.wav" fromFrame={0} durationFrames={22} volume={0.28} />
      {subnote && <SfxAudio name="pop.wav" fromFrame={18} durationFrames={12} volume={0.22} />}

      <div
        style={{
          position: 'absolute',
          width: 780,
          height: 780,
          borderRadius: '50%',
          border: `3px solid ${accentColor}`,
          transform: `scale(${interpolate(shock, [0, 1], [0.55, 1.25])})`,
          opacity: interpolate(shock, [0, 0.3, 1], [0.6, 0.35, 0]),
          pointerEvents: 'none',
        }}
      />

      <Trail layers={3} lagInFrames={0.4} trailOpacity={0.24}>
        <AbsoluteFill
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            padding: '90px 100px 135px',
          }}
        >
          <GlassPanel
            strong
            highlighted
            borderRadius={36}
            style={{
              width: 1380,
              padding: '60px 72px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 24,
              border: `2px solid ${accentColor}`,
              boxShadow: `0 28px 68px ${accentGlow}, ${theme.shadowSpatial}`,
            }}
          >
            {kicker && (
              <div
                style={{
                  padding: '9px 26px',
                  borderRadius: VISION_GLASS.radii.pill,
                  background: accentSoft,
                  border: `1.5px solid ${accentColor}`,
                  color: accentColor,
                  fontSize: 24,
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                }}
              >
                {kicker}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
              {lines.map((l, i) => renderLine(l, i))}
            </div>

            <AnimatedPathAccent width={280} height={18} pathD="M 8 13 Q 140 2 272 11" color={accentColor} delayFrames={10} />

            {subnote && (
              <div
                style={{
                  fontSize: 30,
                  fontWeight: 600,
                  color: theme.inkSecondary,
                  textAlign: 'center',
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
