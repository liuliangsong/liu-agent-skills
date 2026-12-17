import React from 'react';
import { AbsoluteFill } from 'remotion';
import { MetricCompareProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { GlassPanel } from '../GlassPanel';

export const MetricCompareScene: React.FC<MetricCompareProps> = ({
  heading,
  left,
  right,
  bottomBadge,
}) => {
  const renderCard = (item: MetricCompareProps['left'], delay: number, tiltY: number) => (
    <GlassPanel
      delayFrames={delay}
      strong={Boolean(item.accent)}
      highlighted={Boolean(item.accent)}
      tiltDeg={{ x: 1.5, y: tiltY }}
      borderRadius={30}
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
          color: item.accent ? VISION_GLASS.colors.accentSapphire : VISION_GLASS.colors.inkSecondary,
        }}
      >
        {item.label}
      </div>

      <div
        style={{
          fontSize: 92,
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: '-0.02em',
          color: item.accent ? VISION_GLASS.colors.accentSapphire : VISION_GLASS.colors.inkPrimary,
        }}
      >
        {item.value}
      </div>

      {item.note && (
        <div
          style={{
            fontSize: 24,
            fontWeight: 500,
            color: VISION_GLASS.colors.inkSecondary,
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
      <div
        style={{
          fontSize: 48,
          fontWeight: 800,
          color: VISION_GLASS.colors.inkPrimary,
          textAlign: 'center',
        }}
      >
        {heading}
      </div>

      <div style={{ display: 'flex', gap: 36, width: '100%', maxWidth: 1420 }}>
        {renderCard(left, 0, 3)}
        {renderCard(right, 8, -3)}
      </div>

      {bottomBadge && (
        <div
          style={{
            padding: '10px 26px',
            borderRadius: VISION_GLASS.radii.pill,
            background: 'rgba(37, 99, 235, 0.10)',
            border: '1px solid rgba(37, 99, 235, 0.25)',
            color: VISION_GLASS.colors.accentSapphire,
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
