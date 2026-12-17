import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CheckCircle2, Sparkles, AlertTriangle } from 'lucide-react';
import { VisualStoryProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { cueSecToFrame, useSceneTiming } from '../SceneTimingContext';
import { SfxAudio } from '../SfxAudio';
import { RoughAnnotation } from '../RoughAnnotation';

export const VisualStoryScene: React.FC<VisualStoryProps> = ({
  imageSrc,
  kicker,
  headline,
  highlight,
  subcopy,
  chips = [],
  surface = 'light',
  kenBurns = 'zoom-in',
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const theme = useTheme();
  const { startSec } = useSceneTiming();
  const isPortrait = height > width;
  const isDarkSurface = surface === 'midnight' || surface === 'crimson' || theme.isDark;

  const t = frame / Math.max(durationInFrames, 1);
  const imgScale =
    kenBurns === 'zoom-out'
      ? interpolate(t, [0, 1], [1.14, 1.02])
      : interpolate(t, [0, 1], [1.02, 1.13]);
  const imgY = kenBurns === 'pan-up' ? interpolate(t, [0, 1], [24, -24]) : 0;

  const enter = spring({
    frame,
    fps,
    config: VISION_GLASS.spring.smooth,
  });
  const hlProgress = interpolate(frame, [8, 24], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const chipFrames = chips.map((c, idx) =>
    cueSecToFrame(c.triggerSec, startSec, fps, Math.round(14 + idx * 24)),
  );

  const inkMain = isDarkSurface ? '#F8FAFC' : theme.inkPrimary;
  const inkSub = isDarkSurface ? '#CBD5E1' : theme.inkSecondary;
  const accentPrimary = surface === 'crimson' ? '#FB7185' : isDarkSurface ? '#60A5FA' : theme.accent;

  const renderHeadline = () => {
    if (!highlight || !headline.includes(highlight)) return headline;
    const parts = headline.split(highlight);
    return (
      <>
        {parts[0]}
        <span style={{ color: accentPrimary, position: 'relative', display: 'inline-block' }}>
          <span style={{ position: 'relative', zIndex: 2 }}>{highlight}</span>
          <RoughAnnotation
            kind="highlight"
            width={Math.max(140, highlight.length * (isPortrait ? 52 : 58))}
            height={28}
            color={accentPrimary}
            progress={hlProgress}
            seed={14}
            style={{ position: 'absolute', left: -4, bottom: 2, zIndex: 1 }}
          />
        </span>
        {parts.slice(1).join(highlight)}
      </>
    );
  };

  return (
    <AbsoluteFill style={{ overflow: 'hidden', fontFamily: VISION_GLASS.fonts.sans }}>
      {chipFrames.map((cf, i) => (
        <SfxAudio key={i} name="pop.wav" fromFrame={cf} durationFrames={10} volume={0.22} />
      ))}

      {/* Full-bleed high-craft 3D artwork plate with subtle Ken Burns */}
      <AbsoluteFill>
        <Img
          src={imageSrc.startsWith('http') ? imageSrc : staticFile(imageSrc)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${imgScale.toFixed(4)}) translateY(${imgY.toFixed(1)}px)`,
          }}
        />
      </AbsoluteFill>

      {/* Directional contrast scrim so typography is always razor-sharp */}
      <AbsoluteFill
        style={{
          background: isDarkSurface
            ? 'linear-gradient(180deg, rgba(6,11,25,0.78) 0%, rgba(6,11,25,0.22) 48%, rgba(6,11,25,0.88) 86%, rgba(6,11,25,0.94) 100%)'
            : 'linear-gradient(180deg, rgba(238,242,249,0.90) 0%, rgba(238,242,249,0.18) 46%, rgba(238,242,249,0.82) 78%, rgba(238,242,249,0.95) 100%)',
        }}
      />

      {/* Editorial Typography + Floating Glass Chips */}
      <AbsoluteFill
        style={{
          padding: isPortrait ? '205px 56px 560px' : '96px 120px 150px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: isPortrait ? 'center' : 'flex-start',
            textAlign: isPortrait ? 'center' : 'left',
            gap: isPortrait ? 18 : 20,
            transform: `translateY(${interpolate(enter, [0, 1], [24, 0])}px)`,
            opacity: enter,
          }}
        >
          {kicker && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 22px',
                borderRadius: VISION_GLASS.radii.pill,
                background: isDarkSurface ? 'rgba(37, 99, 235, 0.24)' : 'rgba(255, 255, 255, 0.88)',
                border: `1.5px solid ${accentPrimary}`,
                color: accentPrimary,
                fontSize: isPortrait ? 24 : 22,
                fontWeight: 800,
                boxShadow: `0 10px 28px ${theme.accentGlow}`,
              }}
            >
              <Sparkles size={20} />
              <span>{kicker}</span>
            </div>
          )}

          <div
            style={{
              fontSize: isPortrait ? 68 : 76,
              fontWeight: 900,
              lineHeight: 1.18,
              color: inkMain,
              letterSpacing: '-0.01em',
              textShadow: isDarkSurface ? '0 8px 28px rgba(0,0,0,0.45)' : 'none',
            }}
          >
            {renderHeadline()}
          </div>

          {subcopy && (
            <div
              style={{
                fontSize: isPortrait ? 30 : 28,
                fontWeight: 600,
                lineHeight: 1.45,
                color: inkSub,
                maxWidth: isPortrait ? 880 : 960,
              }}
            >
              {subcopy}
            </div>
          )}
        </div>

        {/* Bottom Glass Chips — Always visible, illuminating on exact triggerSec */}
        {chips.length > 0 && (
          <div
            style={{
              display: 'flex',
              flexDirection: isPortrait ? 'column' : 'row',
              gap: isPortrait ? 16 : 22,
              width: '100%',
              marginTop: 'auto',
            }}
          >
            {chips.map((chip, idx) => {
              const cf = chipFrames[idx];
              const isLit = frame >= cf;
              const pop = spring({
                frame: Math.max(0, frame - cf),
                fps,
                config: VISION_GLASS.spring.snappy,
              });
              const isAlertChip = chip.tone === 'alert';
              const chipAccent = isAlertChip ? '#EF4444' : accentPrimary;

              return (
                <div
                  key={idx}
                  style={{
                    flex: isPortrait ? undefined : 1,
                    padding: isPortrait ? '22px 28px' : '22px 26px',
                    borderRadius: 24,
                    background: isDarkSurface
                      ? isLit
                        ? 'rgba(15, 25, 52, 0.88)'
                        : 'rgba(15, 23, 42, 0.56)'
                      : isLit
                        ? 'rgba(255, 255, 255, 0.94)'
                        : 'rgba(255, 255, 255, 0.68)',
                    border: isLit
                      ? `2px solid ${chipAccent}`
                      : isDarkSurface
                        ? '1px solid rgba(255,255,255,0.14)'
                        : '1px solid rgba(255,255,255,0.85)',
                    boxShadow: isLit
                      ? `0 16px 36px ${isAlertChip ? 'rgba(239,68,68,0.28)' : theme.accentGlow}`
                      : '0 8px 24px rgba(15,23,42,0.08)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    opacity: isLit ? 1 : 0.62,
                    transform: `scale(${isLit ? interpolate(pop, [0, 1], [0.96, 1.02]) : 0.97})`,
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 14,
                      background: isLit ? chipAccent : 'rgba(148, 163, 184, 0.22)',
                      color: isLit ? '#FFFFFF' : inkSub,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {isAlertChip ? <AlertTriangle size={24} /> : <CheckCircle2 size={24} />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: isPortrait ? 28 : 24,
                        fontWeight: 800,
                        color: inkMain,
                        lineHeight: 1.3,
                      }}
                    >
                      {chip.label}
                    </div>
                    {chip.sublabel && (
                      <div
                        style={{
                          fontSize: isPortrait ? 21 : 18,
                          fontWeight: 600,
                          color: inkSub,
                          marginTop: 4,
                        }}
                      >
                        {chip.sublabel}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
