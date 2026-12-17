import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { evolvePath } from '@remotion/paths';
import { VoiceCallout } from '../types/storyboard';
import { useTheme } from '../theme/ThemeContext';
import { VISION_GLASS } from '../theme/visionGlass';
import { SfxAudio } from './SfxAudio';
import { LottieBadge } from './LottieBadge';
import { RoughAnnotation } from './RoughAnnotation';
import { SparkBurst } from './SparkBurst';

export const VoiceCalloutOverlay: React.FC<{
  callouts?: VoiceCallout[];
  sceneStartSec: number;
}> = ({ callouts, sceneStartSec }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();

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
        const fg = isAlert ? '#EF4444' : theme.accent;
        const bg = isAlert
          ? theme.isDark
            ? 'rgba(239, 68, 68, 0.22)'
            : 'rgba(254, 242, 242, 0.94)'
          : theme.cardFillStrong;
        const border = isAlert ? '2px solid rgba(239, 68, 68, 0.7)' : `2px solid ${theme.accentBorder}`;
        const xPct = c.xPct ?? 78;
        const yPct = c.yPct ?? 18;
        const rotDeg = c.kind === 'stamp' ? -5 : 0;

        const ovalPath = 'M 18 42 C 18 14, 342 14, 342 42 C 342 72, 18 72, 18 42 Z';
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
                  transform: `translate(-50%, -50%) rotate(${rotDeg}deg) scale(${interpolate(enter, [0, 1], [0.72, 1])})`,
                  opacity: Math.min(enter, exitOpacity),
                  padding: c.kind === 'circle' ? '18px 40px' : '14px 28px',
                  borderRadius: c.kind === 'stamp' ? 18 : VISION_GLASS.radii.pill,
                  background: bg,
                  border: c.kind === 'circle' ? 'none' : border,
                  boxShadow:
                    c.kind === 'circle'
                      ? 'none'
                      : isAlert
                        ? '0 16px 38px rgba(239, 68, 68, 0.24)'
                        : theme.shadowFloating,
                  backdropFilter: 'blur(18px)',
                  WebkitBackdropFilter: 'blur(18px)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  color: fg,
                  fontSize: c.kind === 'stamp' ? 32 : 27,
                  fontWeight: 800,
                  letterSpacing: '0.01em',
                  whiteSpace: 'nowrap',
                }}
              >
                {c.kind === 'circle' &&
                  (c.rough ? (
                    <RoughAnnotation
                      kind="ellipse"
                      width={370}
                      height={92}
                      color={fg}
                      progress={Math.min(1, localFrame / 15)}
                      strokeWidth={4.5}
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
                      width="360"
                      height="84"
                      viewBox="0 0 360 84"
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
                        fill={bg}
                        stroke={fg}
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        strokeDasharray={evolved.strokeDasharray}
                        strokeDashoffset={evolved.strokeDashoffset}
                      />
                    </svg>
                  ))}

                {c.lottie && (
                  <LottieBadge
                    name={c.lottie}
                    size={36}
                    color={fg}
                    from={atFrame}
                    loop
                    style={{ position: 'relative', zIndex: 2 }}
                  />
                )}
                <span style={{ position: 'relative', zIndex: 2 }}>{c.text}</span>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
