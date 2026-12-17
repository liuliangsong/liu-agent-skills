import React from 'react';
import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';
import { useTheme } from '../theme/ThemeContext';
import { VISION_GLASS } from '../theme/visionGlass';

const VoiceVisualizerInner: React.FC<{
  audioSrc: string;
  variant: 'vertical-bar' | 'master-pill';
}> = ({ audioSrc, variant }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const resolvedSrc = audioSrc.startsWith('http') ? audioSrc : staticFile(audioSrc);
  const audioData = useAudioData(resolvedSrc);

  const barCount = variant === 'vertical-bar' ? 28 : 14;
  const rawSamples = audioData
    ? visualizeAudio({
        fps,
        frame,
        audioData,
        numberOfSamples: 32,
        smoothing: true,
      })
    : [];

  // Map 32 FFT bins cleanly onto a symmetric center-weighted voice spectrum
  const bars = Array.from({ length: barCount }, (_, i) => {
    const centerDist = Math.abs(i - (barCount - 1) / 2) / ((barCount - 1) / 2);
    const binIdx = Math.min(18, Math.max(0, Math.round(centerDist * 9)));
    const amp = rawSamples[binIdx] ?? 0;
    const boosted = Math.min(1, Math.pow(amp * 4.6, 0.62));
    return Math.max(0.16, boosted * (1 - centerDist * 0.25));
  });

  const maxH = variant === 'vertical-bar' ? 30 : 20;

  if (variant === 'master-pill') {
    return (
      <div
        style={{
          padding: '9px 16px',
          borderRadius: VISION_GLASS.radii.pill,
          background: theme.cardFillStrong,
          border: theme.border,
          boxShadow: theme.shadowFloating,
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          height: 44,
        }}
      >
        {bars.map((v, i) => (
          <div
            key={i}
            style={{
              width: 3.5,
              height: Math.max(5, Math.round(v * maxH)),
              borderRadius: 99,
              background: theme.accent,
              opacity: 0.45 + v * 0.55,
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        padding: '8px 24px',
        borderRadius: VISION_GLASS.radii.pill,
        background: theme.cardSubtleSurface,
        border: `1px solid ${theme.accentBorder}`,
        boxShadow: `0 8px 26px ${theme.accentGlow}`,
        height: 42,
      }}
    >
      {bars.map((v, i) => (
        <div
          key={i}
          style={{
            width: 5,
            height: Math.max(6, Math.round(v * maxH)),
            borderRadius: 99,
            background: `linear-gradient(180deg, ${theme.accent} 0%, #60A5FA 100%)`,
            opacity: 0.42 + v * 0.58,
          }}
        />
      ))}
    </div>
  );
};

export const VoiceVisualizer: React.FC<{
  audioSrc?: string;
  variant?: 'vertical-bar' | 'master-pill';
}> = ({ audioSrc, variant = 'vertical-bar' }) => {
  if (!audioSrc) return null;
  return <VoiceVisualizerInner audioSrc={audioSrc} variant={variant} />;
};
