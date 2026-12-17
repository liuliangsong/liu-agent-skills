import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { AlertCircle, AlertTriangle, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import { CardCarouselProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { useSceneTiming } from '../SceneTimingContext';
import { SfxAudio } from '../SfxAudio';

function renderBoldCarouselIcon(lottie: string | undefined, color: string) {
  const props = { size: 34, strokeWidth: 2.3, color };
  switch (lottie) {
    case 'alert-triangle':
      return <AlertTriangle {...props} />;
    case 'alert-circle':
      return <AlertCircle {...props} />;
    case 'check-circle':
    case 'checkmark':
      return <CheckCircle2 {...props} />;
    default:
      return <ShieldAlert {...props} />;
  }
}

export const CardCarouselScene: React.FC<CardCarouselProps> = ({
  heading,
  cards,
  footerNote,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const theme = useTheme();
  const { startSec } = useSceneTiming();
  const isPortrait = height > width;

  const total = Math.max(durationInFrames, 60);
  const count = Math.max(cards.length, 1);

  const focusFrames = cards.map((card, idx) => {
    if (card.focusAtSec !== undefined) {
      return Math.max(0, Math.round((card.focusAtSec - startSec) * fps));
    }
    return Math.round((total * idx) / count);
  });

  let continuousIdx = 0;
  for (let i = 1; i < focusFrames.length; i++) {
    const sf = focusFrames[i];
    if (frame >= sf) {
      const p = spring({
        frame: frame - sf,
        fps,
        config: VISION_GLASS.spring.snappy,
      });
      continuousIdx += p;
    }
  }
  const activeRounded = Math.round(continuousIdx);

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: isPortrait ? '210px 36px 530px' : '92px 80px 132px',
        fontFamily: VISION_GLASS.fonts.sans,
        gap: isPortrait ? 34 : 32,
      }}
    >
      {focusFrames.map((sf, idx) => (
        <SfxAudio
          key={`sfx-${idx}`}
          name={cards[idx]?.tone === 'alert' ? 'hit.wav' : 'pop.wav'}
          fromFrame={sf}
          durationFrames={12}
          volume={0.25}
        />
      ))}

      <div
        style={{
          fontSize: isPortrait ? 52 : 48,
          fontWeight: 900,
          color: theme.inkPrimary,
          textAlign: 'center',
          letterSpacing: '-0.01em',
          lineHeight: 1.24,
        }}
      >
        {heading}
      </div>

      {/* 3D Depth-of-Field Stage */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: isPortrait ? 1000 : 1620,
          height: isPortrait ? 560 : 520,
          perspective: '1500px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {cards.map((card, idx) => {
          const delta = idx - continuousIdx;
          const absDelta = Math.abs(delta);
          const isFocused = idx === activeRounded;
          const tx = delta * (isPortrait ? 430 : 465);
          const tz = -absDelta * 140;
          const rotY = Math.max(-20, Math.min(20, -delta * 14));
          const scale = interpolate(absDelta, [0, 1, 2], [1.04, 0.82, 0.7], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const blurPx = interpolate(absDelta, [0, 1, 2], [0, 2.8, 5], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const opacity = interpolate(absDelta, [0, 1, 2], [1, 0.56, 0.2], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          const isAlert = card.tone === 'alert';
          const accentColor = isAlert ? '#FB7185' : theme.accent;
          const badgeFill = isAlert ? '#E11D48' : theme.accent;
          const glowShadow = isAlert ? 'rgba(244, 63, 94, 0.28)' : theme.accentGlow;

          return (
            <div
              key={card.id}
              style={{
                position: 'absolute',
                width: isPortrait ? 760 : 560,
                minHeight: isPortrait ? 480 : 430,
                padding: isPortrait ? '46px 42px' : '42px 38px',
                borderRadius: theme.panelRadius + 6,
                background: isFocused ? theme.cardFillStrong : theme.cardFill,
                border: isFocused ? `2.5px solid ${accentColor}` : theme.border,
                boxShadow: isFocused ? `0 26px 64px ${glowShadow}` : theme.shadowFloating,
                backdropFilter: 'blur(26px)',
                WebkitBackdropFilter: 'blur(26px)',
                transform: `translate3d(${tx}px, 0px, ${tz}px) rotateY(${rotY}deg) scale(${scale})`,
                filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
                opacity,
                zIndex: Math.round(50 - absDelta * 10),
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 22,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
                {card.tag ? (
                  <div
                    style={{
                      padding: '8px 20px',
                      borderRadius: VISION_GLASS.radii.pill,
                      background: isAlert ? 'rgba(225, 29, 72, 0.16)' : theme.accentSoft,
                      border: isAlert ? '1px solid rgba(244, 63, 94, 0.45)' : `1px solid ${theme.accentBorder}`,
                      color: accentColor,
                      fontSize: isPortrait ? 22 : 20,
                      fontWeight: 800,
                    }}
                  >
                    {card.tag}
                  </div>
                ) : (
                  <div />
                )}

                <div
                  style={{
                    width: 66,
                    height: 66,
                    borderRadius: 18,
                    background: isFocused ? badgeFill : theme.cardSubtleSurface,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: isFocused ? `0 10px 24px ${glowShadow}` : 'none',
                  }}
                >
                  {card.lottie ? (
                    renderBoldCarouselIcon(card.lottie, isFocused ? '#FFFFFF' : accentColor)
                  ) : (
                    <Sparkles size={32} color={isFocused ? '#FFFFFF' : accentColor} />
                  )}
                </div>
              </div>

              <div
                style={{
                  fontSize: isPortrait ? 44 : 38,
                  fontWeight: 900,
                  lineHeight: 1.24,
                  color: isFocused ? (isAlert ? accentColor : theme.inkPrimary) : theme.inkPrimary,
                }}
              >
                {card.title}
              </div>

              <div
                style={{
                  fontSize: isPortrait ? 29 : 25,
                  fontWeight: 500,
                  lineHeight: 1.5,
                  color: theme.inkSecondary,
                }}
              >
                {card.body}
              </div>
            </div>
          );
        })}
      </div>

      {footerNote && (
        <div
          style={{
            padding: '12px 28px',
            borderRadius: VISION_GLASS.radii.pill,
            background: theme.cardSubtleSurface,
            border: theme.border,
            color: theme.inkSecondary,
            fontSize: isPortrait ? 24 : 22,
            fontWeight: 700,
          }}
        >
          {footerNote}
        </div>
      )}
    </AbsoluteFill>
  );
};
