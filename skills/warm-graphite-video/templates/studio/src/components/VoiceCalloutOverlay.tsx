import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { evolvePath } from '@remotion/paths';
import { AlertTriangle, CheckCircle2, Sparkles, Star } from 'lucide-react';
import { VoiceCallout } from '../types/storyboard';
import { useTheme } from '../theme/ThemeContext';
import { VISION_GLASS } from '../theme/visionGlass';
import { SfxAudio } from './SfxAudio';
import { RoughAnnotation } from './RoughAnnotation';
import { SparkBurst } from './SparkBurst';

function renderCalloutIcon(lottie: string | undefined, isAlert: boolean, color: string) {
  const props = { size: 28, strokeWidth: 2.5, color };
  if (isAlert || lottie === 'alert-triangle' || lottie === 'alert-circle') {
    return <AlertTriangle {...props} />;
  }
  if (lottie === 'checkmark' || lottie === 'check-circle' || lottie === 'thumb-up') {
    return <CheckCircle2 {...props} />;
  }
  if (lottie === 'star') {
    return <Star {...props} />;
  }
  return <Sparkles {...props} />;
}

export const VoiceCalloutOverlay: React.FC<{
  callouts?: VoiceCallout[];
  sceneStartSec: number;
}> = ({ callouts, sceneStartSec }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const theme = useTheme();
  const isPortrait = height > width;

  if (!callouts || callouts.length === 0) return null;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 42, fontFamily: VISION_GLASS.fonts.sans }}>
      {callouts.map((c, idx) => {
        const atFrame = Math.max(0, Math.round((c.atSec - sceneStartSec) * fps));
        const durFrames = Math.max(24, Math.round((c.durationSec ?? 2.6) * fps));
        const endFrame = atFrame + durFrames;
        const sfxName = c.sfx ?? (c.tone === 'alert' ? 'hit.wav' : 'pop.wav');

        const isVisible = frame >= atFrame && frame <= endFrame;
        const localFrame = Math.max(0, frame - atFrame);

        const enter = spring({
          frame: localFrame,
          fps,
          config: VISION_GLASS.spring.snappy,
        });
        const exitOpacity = interpolate(frame, [endFrame - 8, endFrame], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

        const isAlert = c.tone === 'alert';
        const fg = isAlert ? '#FB7185' : theme.accent;
        const bg = isAlert
          ? theme.isDark
            ? 'rgba(136, 19, 55, 0.85)'
            : 'rgba(254, 242, 242, 0.94)'
          : theme.cardFillStrong;
        const border = isAlert ? '2px solid rgba(251, 113, 133, 0.85)' : `2px solid ${theme.accentBorder}`;

        // Keep callouts cleanly in upper/lower safe bands in portrait so they never collide over center cards
        const xPct = isPortrait ? 50 : (c.xPct ?? 78);
        const yPct = isPortrait ? (c.yPct && c.yPct > 65 ? 70 : 12.5) : (c.yPct ?? 18);
        const rotDeg = c.kind === 'stamp' ? -3 : 0;

        const textWidth = Math.max(240, c.text.length * 32 + 76);
        const ovalPath = `M 14 40 C 14 12, ${textWidth - 14} 12, ${textWidth - 14} 40 C ${textWidth - 14} 68, 14 68, 14 40 Z`;
        const evolved = evolvePath(Math.min(1, localFrame / 14), ovalPath);

        return (
          <React.Fragment key={idx}>
            <SfxAudio name={sfxName} fromFrame={atFrame} durationFrames={16} volume={0.28} />
            {c.burst && (
              <SparkBurst fromFrame={atFrame} xPct={xPct} yPct={yPct} color={fg} radius={160} />
            )}
            {isVisible && (
              <div
                style={{
                  position: 'absolute',
                  left: `${xPct}%`,
                  top: `${yPct}%`,
                  transform: `translate(-50%, -50%) rotate(${rotDeg}deg) scale(${interpolate(enter, [0, 1], [0.76, 1])})`,
                  opacity: Math.min(enter, exitOpacity),
                  padding: c.kind === 'circle' ? '14px 32px' : '12px 26px',
                  borderRadius: c.kind === 'stamp' ? 18 : VISION_GLASS.radii.pill,
                  background: c.kind === 'circle' ? (theme.isDark ? 'rgba(15, 25, 52, 0.92)' : 'rgba(255,255,255,0.92)') : bg,
                  border: c.kind === 'circle' ? 'none' : border,
                  boxShadow:
                    c.kind === 'circle'
                      ? 'none'
                      : isAlert
                        ? '0 14px 32px rgba(225, 29, 72, 0.28)'
                        : theme.shadowFloating,
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  color: fg,
                  fontSize: isPortrait ? 28 : 29,
                  fontWeight: 900,
                  letterSpacing: '0.01em',
                  whiteSpace: 'nowrap',
                }}
              >
                {c.kind === 'circle' &&
                  (c.rough ? (
                    <RoughAnnotation
                      kind="ellipse"
                      width={textWidth}
                      height={80}
                      color={fg}
                      progress={Math.min(1, localFrame / 15)}
                      strokeWidth={4}
                      seed={idx + 17}
                      style={{
                        position: 'absolute',
                        left: '50%',
                        top: '50%',
                        transform: 'translate(-50%, -50%)',
                      }}
                    />
                  ) : (
                    <svg
                      width={textWidth}
                      height="80"
                      viewBox={`0 0 ${textWidth} 80`}
                      style={{
                        position: 'absolute',
                        left: '50%',
                        top: '50%',
                        transform: 'translate(-50%, -50%)',
                        overflow: 'visible',
                        pointerEvents: 'none',
                      }}
                    >
                      <path
                        d={ovalPath}
                        fill="none"
                        stroke={fg}
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeDasharray={evolved.strokeDasharray}
                        strokeDashoffset={evolved.strokeDashoffset}
                      />
                    </svg>
                  ))}

                {renderCalloutIcon(c.lottie, isAlert, fg)}
                <span style={{ position: 'relative', zIndex: 2 }}>{c.text}</span>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
