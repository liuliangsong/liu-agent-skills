import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { AlertTriangle, CheckCircle2, Compass, ThumbsUp, Zap } from 'lucide-react';
import { MetricCompareProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { useCueFrame } from '../SceneTimingContext';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';

function renderBoldMetricIcon(name: string | undefined, color: string, size: number) {
  const props = { size, strokeWidth: 2.3, color };
  switch (name) {
    case 'alert-triangle':
    case 'alert-circle':
      return <AlertTriangle {...props} />;
    case 'check-circle':
    case 'checkmark':
      return <CheckCircle2 {...props} />;
    case 'thumb-up':
      return <ThumbsUp {...props} />;
    case 'explore':
      return <Compass {...props} />;
    default:
      return <Zap {...props} />;
  }
}

export const MetricCompareScene: React.FC<MetricCompareProps> = ({
  heading,
  left,
  right,
  bottomBadge,
  leftTriggerSec,
  rightTriggerSec,
  badgeTriggerSec,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const theme = useTheme();
  const isPortrait = height > width;

  const fLeft = useCueFrame(leftTriggerSec, 0);
  const fRight = useCueFrame(rightTriggerSec, 24);
  const fVs = Math.max(4, Math.min(fRight, fLeft + 14));
  const fBadge = useCueFrame(badgeTriggerSec, fRight + 10);

  const vsPop = spring({
    frame: Math.max(0, frame - fVs),
    fps,
    config: VISION_GLASS.spring.snappy,
  });
  const badgePop = spring({
    frame: Math.max(0, frame - fBadge),
    fps,
    config: VISION_GLASS.spring.smooth,
  });

  /**
   * Both cards enter immediately so half the screen is NEVER blank;
   * each card stays in sleek preview until its cue frame, then illuminates + scales!
   */
  const renderCard = (
    item: MetricCompareProps['left'],
    cueFrame: number,
    entryDelay: number,
    tiltY: number,
  ) => {
    const isLit = frame >= cueFrame;
    const hitPop = spring({
      frame: Math.max(0, frame - cueFrame),
      fps,
      config: VISION_GLASS.spring.snappy,
    });
    const scaleBoost = isLit ? interpolate(hitPop, [0, 1], [0.97, 1.02]) : 0.96;
    const cardOpacity = isLit ? 1 : 0.56;

    return (
      <GlassPanel
        delayFrames={entryDelay}
        strong={Boolean(item.accent) || isLit}
        highlighted={Boolean(item.accent) && isLit}
        tiltDeg={isPortrait ? undefined : { x: 1.5, y: tiltY }}
        borderRadius={theme.panelRadius + 6}
        style={{
          flex: isPortrait ? undefined : 1,
          width: isPortrait ? '100%' : undefined,
          padding: isPortrait ? '42px 44px' : '54px 48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: isPortrait ? 18 : 22,
          minHeight: isPortrait ? 290 : 380,
          opacity: cardOpacity,
          transform: `scale(${scaleBoost})`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div
            style={{
              fontSize: isPortrait ? 30 : 28,
              fontWeight: 800,
              color: item.accent ? theme.accent : theme.inkSecondary,
            }}
          >
            {item.label}
          </div>
          {item.lottie && (
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: 16,
                background: item.accent && isLit ? theme.accent : theme.cardSubtleSurface,
                border: item.accent && isLit ? 'none' : theme.border,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: item.accent && isLit ? `0 8px 24px ${theme.accentGlow}` : 'none',
              }}
            >
              {renderBoldMetricIcon(
                item.lottie,
                item.accent && isLit ? '#FFFFFF' : theme.inkSecondary,
                28,
              )}
            </div>
          )}
        </div>

        <div
          style={{
            fontSize: isPortrait ? 78 : 88,
            fontWeight: 900,
            lineHeight: 1.06,
            letterSpacing: '-0.02em',
            color: item.accent ? theme.accent : theme.inkPrimary,
          }}
        >
          {item.value}
        </div>

        {item.note && (
          <div
            style={{
              fontSize: isPortrait ? 27 : 24,
              fontWeight: 600,
              color: theme.inkSecondary,
              lineHeight: 1.45,
            }}
          >
            {item.note}
          </div>
        )}
      </GlassPanel>
    );
  };

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: isPortrait ? '210px 56px 530px' : '95px 120px 135px',
        fontFamily: VISION_GLASS.fonts.sans,
        gap: isPortrait ? 28 : 34,
      }}
    >
      <SfxAudio name="pop.wav" fromFrame={fLeft + 2} durationFrames={8} volume={0.22} />
      <SfxAudio name="pop.wav" fromFrame={fRight + 2} durationFrames={10} volume={0.28} />

      <div
        style={{
          fontSize: isPortrait ? 52 : 48,
          fontWeight: 900,
          lineHeight: 1.24,
          color: theme.inkPrimary,
          textAlign: 'center',
        }}
      >
        {heading}
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: isPortrait ? 'column' : 'row',
          alignItems: 'center',
          gap: isPortrait ? 18 : 26,
          width: '100%',
          maxWidth: isPortrait ? 960 : 1460,
        }}
      >
        {renderCard(left, fLeft, 0, 3)}
        <div
          style={{
            width: isPortrait ? 68 : 72,
            height: isPortrait ? 68 : 72,
            flexShrink: 0,
            borderRadius: '50%',
            background: theme.accentSoft,
            border: `2px solid ${theme.accentBorder}`,
            color: theme.accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 24,
            fontWeight: 900,
            transform: `scale(${0.6 + 0.4 * vsPop})`,
            opacity: Math.max(0.5, vsPop),
            boxShadow: `0 10px 26px ${theme.accentGlow}`,
            zIndex: 4,
          }}
        >
          VS
        </div>
        {renderCard(right, fRight, 6, -3)}
      </div>

      {bottomBadge && (
        <div
          style={{
            padding: '12px 30px',
            borderRadius: VISION_GLASS.radii.pill,
            background: theme.accentSoft,
            border: `1.5px solid ${theme.accentBorder}`,
            color: theme.accent,
            fontSize: isPortrait ? 25 : 22,
            fontWeight: 800,
            opacity: Math.max(0.55, badgePop),
            transform: `scale(${0.95 + 0.05 * badgePop})`,
          }}
        >
          {bottomBadge}
        </div>
      )}
    </AbsoluteFill>
  );
};
