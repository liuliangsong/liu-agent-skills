import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CheckCircle2, Sparkles, AlertTriangle } from 'lucide-react';
import { VisualStoryProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { ThemeId } from '../../theme/themes';

const SCRIM_RGB: Record<ThemeId, string> = {
  'linear-dark': '10,11,15',
  'apple-light': '245,245,247',
  'warm-graphite': '20,20,19',
  'ivory-editorial': '250,248,243',
  'monochrome-vercel': '0,0,0',
  'vision-glass': '242,246,253',
  'emerald-lab': '8,13,11',
};
import { cueSecToFrame, useSceneTiming } from '../SceneTimingContext';
import { SfxAudio } from '../SfxAudio';
import { SplitTextReveal } from '../SplitTextReveal';
import { DepthParallaxPlate } from '../DepthParallaxPlate';

export const VisualStoryScene: React.FC<VisualStoryProps> = ({
  imageSrc,
  mediaType = 'image',
  depthMapSrc,
  videoSrc,
  parallaxStrength = 0.032,
  kicker,
  headline,
  highlight,
  subcopy,
  chips = [],
  kenBurns = 'zoom-in',
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const theme = useTheme();
  const { startSec } = useSceneTiming();
  const isPortrait = height > width;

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

  const chipFrames = chips.map((c, idx) =>
    cueSecToFrame(c.triggerSec, startSec, fps, Math.round(14 + idx * 24)),
  );

  const inkMain = theme.inkPrimary;
  const inkSub = theme.inkSecondary;
  const accentPrimary = theme.accent;
  const scrimRgb = SCRIM_RGB[theme.id] ?? (theme.isDark ? '10,11,15' : '242,246,253');

  const renderVisualBackdrop = () => {
    if (mediaType === 'video' && videoSrc) {
      const resolvedVideo = videoSrc.startsWith('http') ? videoSrc : staticFile(videoSrc);
      return (
        <OffthreadVideo
          muted
          src={resolvedVideo}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      );
    }
    if (mediaType === 'depth-2.5d' && depthMapSrc) {
      return (
        <DepthParallaxPlate
          imageSrc={imageSrc}
          depthMapSrc={depthMapSrc}
          parallaxStrength={parallaxStrength}
          kenBurns={kenBurns}
        />
      );
    }
    return (
      <Img
        src={imageSrc.startsWith('http') ? imageSrc : staticFile(imageSrc)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${imgScale.toFixed(4)}) translateY(${imgY.toFixed(1)}px)`,
        }}
      />
    );
  };

  return (
    <AbsoluteFill style={{ overflow: 'hidden', fontFamily: VISION_GLASS.fonts.sans }}>
      {chipFrames.map((cf, i) => (
        <SfxAudio key={i} name="pop.wav" fromFrame={cf} durationFrames={10} volume={0.22} />
      ))}

      {/* Visual Backing Layer (2.5D RTX Depth Parallax / AI Video B-Roll / Ken Burns Plate) */}
      <AbsoluteFill>{renderVisualBackdrop()}</AbsoluteFill>

      {/* Clear-Center Theme-Matched Directional Scrim (keeps center 3D sculpt 100% vivid) */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(${scrimRgb},0.92) 0%, rgba(${scrimRgb},0.48) 24%, rgba(${scrimRgb},0.0) 36%, rgba(${scrimRgb},0.0) 68%, rgba(${scrimRgb},0.78) 82%, rgba(${scrimRgb},0.96) 100%)`,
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
            transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px)`,
            opacity: Math.max(0.2, enter),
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
                background: theme.cardFillStrong,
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
              fontSize: isPortrait ? 66 : 74,
              fontWeight: 900,
              lineHeight: 1.2,
              color: inkMain,
              letterSpacing: '-0.01em',
            }}
          >
            <SplitTextReveal
              text={headline}
              highlight={highlight}
              highlightColor={accentPrimary}
              baseColor={inkMain}
              delayFrames={2}
              staggerFrames={2}
              style={{ justifyContent: isPortrait ? 'center' : 'flex-start' }}
            />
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

        {/* Bottom Glass Chips — Always visible, illuminating cleanly on exact triggerSec */}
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
              const chipAccent = isAlertChip ? '#E11D48' : accentPrimary;

              return (
                <div
                  key={idx}
                  style={{
                    flex: isPortrait ? undefined : 1,
                    padding: isPortrait ? '22px 28px' : '22px 26px',
                    borderRadius: 24,
                    background: isLit ? theme.cardFillStrong : theme.cardFill,
                    border: isLit ? `2px solid ${chipAccent}` : theme.border,
                    boxShadow: isLit
                      ? `0 16px 36px ${isAlertChip ? 'rgba(225,29,72,0.2)' : theme.accentGlow}`
                      : theme.shadowSpatial,
                    backdropFilter: theme.blurPx > 0 ? 'blur(20px)' : undefined,
                    WebkitBackdropFilter: theme.blurPx > 0 ? 'blur(20px)' : undefined,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    opacity: isLit ? 1 : 0.68,
                    transform: `scale(${isLit ? interpolate(pop, [0, 1], [0.96, 1.02]) : 0.98})`,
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
                    <div style={{ fontSize: isPortrait ? 28 : 24, fontWeight: 800, color: inkMain, lineHeight: 1.3 }}>
                      {chip.label}
                    </div>
                    {chip.sublabel && (
                      <div style={{ fontSize: isPortrait ? 21 : 18, fontWeight: 600, color: inkSub, marginTop: 4 }}>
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
