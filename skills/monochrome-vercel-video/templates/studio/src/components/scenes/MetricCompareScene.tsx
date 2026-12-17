import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { MetricCompareProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';

export const MetricCompareScene: React.FC<MetricCompareProps> = ({
  heading,
  left,
  right,
  bottomBadge,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();

  const vsPop = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: VISION_GLASS.spring.snappy,
  });

  const renderCard = (item: MetricCompareProps['left'], delay: number, tiltY: number) => (
    <GlassPanel
      delayFrames={delay}
      strong={Boolean(item.accent)}
      highlighted={Boolean(item.accent)}
      tiltDeg={{ x: 1.5, y: tiltY }}
      borderRadius={theme.panelRadius + 4}
      style={{
        flex: 1,
        padding: '54px 48px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 22,
        minHeight: 380,
      }}
    >
      <div
        style={{
          fontSize: 28,
          fontWeight: 700,
          color: item.accent ? theme.accent : theme.inkSecondary,
        }}
      >
        {item.label}
      </div>

      <div
        style={{
          fontSize: 88,
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: '-0.02em',
          color: item.accent ? theme.accent : theme.inkPrimary,
        }}
      >
        {item.value}
      </div>

      {item.note && (
        <div
          style={{
            fontSize: 24,
            fontWeight: 500,
            color: theme.inkSecondary,
            lineHeight: 1.4,
          }}
        >
          {item.note}
        </div>
      )}
    </GlassPanel>
  );

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: '95px 120px 135px',
        fontFamily: VISION_GLASS.fonts.sans,
        gap: 34,
      }}
    >
      <SfxAudio name="pop.wav" fromFrame={2} durationFrames={8} volume={0.22} />
      <SfxAudio name="pop.wav" fromFrame={22} durationFrames={10} volume={0.26} />

      <div
        style={{
          fontSize: 48,
          fontWeight: 800,
          color: theme.inkPrimary,
          textAlign: 'center',
        }}
      >
        {heading}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 26, width: '100%', maxWidth: 1460 }}>
        {renderCard(left, 0, 3)}
        <div
          style={{
            width: 72,
            height: 72,
            flexShrink: 0,
            borderRadius: '50%',
            background: theme.accentSoft,
            border: `2px solid ${theme.accentBorder}`,
            color: theme.accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 26,
            fontWeight: 900,
            transform: `scale(${vsPop})`,
            opacity: vsPop,
            boxShadow: `0 10px 26px ${theme.accentGlow}`,
          }}
        >
          VS
        </div>
        {renderCard(right, 20, -3)}
      </div>

      {bottomBadge && (
        <div
          style={{
            padding: '10px 26px',
            borderRadius: VISION_GLASS.radii.pill,
            background: theme.accentSoft,
            border: `1px solid ${theme.accentBorder}`,
            color: theme.accent,
            fontSize: 22,
            fontWeight: 700,
          }}
        >
          {bottomBadge}
        </div>
      )}
    </AbsoluteFill>
  );
};
