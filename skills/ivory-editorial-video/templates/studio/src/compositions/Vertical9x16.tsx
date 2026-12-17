import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { StoryboardData } from '../types/storyboard';
import { ThemeProvider, useTheme } from '../theme/ThemeContext';
import { SpatialBackground } from '../components/SpatialBackground';
import { SceneRenderer } from '../components/SceneRenderer';
import { SubtitleBar } from '../components/SubtitleBar';
import { FilmOverlay } from '../components/FilmOverlay';
import { VoiceVisualizer } from '../components/VoiceVisualizer';
import { CinematicAudioLayer } from '../components/CinematicAudioLayer';
import { VISION_GLASS } from '../theme/visionGlass';

const Vertical9x16Inner: React.FC<{ data: StoryboardData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();

  const bgmVolume = data.meta.bgmVolume ?? 0.12;
  const vizAudioSrc = data.meta.voiceAudioSrc ?? data.meta.audioSrc;
  const tSec = frame / Math.max(fps, 1);

  const activeChapter =
    data.chapters.find((c) => tSec >= c.startSec && tSec <= c.endSec) ?? data.chapters[0];
  const isDarkChrome = theme.isDark;

  return (
    <AbsoluteFill style={{ fontFamily: VISION_GLASS.fonts.sans }}>
      <SpatialBackground />

      {/* Single-track audio directly inside native 9:16 composition */}
      {data.meta.audioSrc && (
        <Audio
          src={
            data.meta.audioSrc.startsWith('http')
              ? data.meta.audioSrc
              : staticFile(data.meta.audioSrc)
          }
        />
      )}
      <CinematicAudioLayer
        scenes={data.scenes}
        bgmVolume={bgmVolume}
        audioBeats={data.meta.audioBeats}
      />

      {/* NATIVE FULL-BLEED 1080x1920 Scene Stage */}
      <SceneRenderer scenes={data.scenes} />

      {/* Compact Floating Top Chapter Progress Header (top: 96px, clears phone notch & Douyin/XHS top icons) */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 44,
          right: 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          zIndex: 44,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            padding: '10px 22px',
            borderRadius: theme.styleProfile.badgeRadius,
            background: isDarkChrome ? 'rgba(15, 23, 42, 0.72)' : theme.cardFillStrong,
            border: isDarkChrome ? '1px solid rgba(255,255,255,0.2)' : theme.border,
            borderLeft:
              theme.styleProfile.chrome === 'editorial-frame'
                ? `4px solid ${theme.accent}`
                : undefined,
            backdropFilter: theme.styleProfile.chrome === 'swiss-brutalist' ? undefined : 'blur(18px)',
            WebkitBackdropFilter: theme.styleProfile.chrome === 'swiss-brutalist' ? undefined : 'blur(18px)',
            boxShadow: theme.shadowFloating,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <span
            style={{
              fontSize: 22,
              fontWeight: 900,
              color: isDarkChrome ? '#60A5FA' : theme.accent,
            }}
          >
            {activeChapter?.number ?? '01'}
          </span>
          <span
            style={{
              fontSize: 23,
              fontWeight: 800,
              color: isDarkChrome ? '#F8FAFC' : theme.inkPrimary,
            }}
          >
            {activeChapter?.title ?? data.meta.title}
          </span>
        </div>

        {/* Sleek 4-Segment Chapter Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, width: 220 }}>
          {data.chapters.map((ch) => {
            const isActive = ch.id === activeChapter?.id;
            const isDone = tSec > ch.endSec;
            const segProgress = isDone
              ? 100
              : isActive
                ? Math.min(100, Math.max(8, ((tSec - ch.startSec) / Math.max(ch.endSec - ch.startSec, 0.1)) * 100))
                : 0;
            const segRadius = theme.styleProfile.badgeRadius > 12 ? 99 : 2;
            return (
              <div
                key={ch.id}
                style={{
                  flex: 1,
                  height: 7,
                  borderRadius: segRadius,
                  background: isDarkChrome ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.12)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${segProgress}%`,
                    height: '100%',
                    borderRadius: segRadius,
                    background: isDarkChrome ? '#60A5FA' : theme.accent,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      <FilmOverlay />

      {/* High-Contrast Pill Subtitles (top: 1385px, safe from Douyin/XHS bottom controls at 1580+) */}
      <div
        style={{
          position: 'absolute',
          top: 1385,
          left: 0,
          right: 0,
          zIndex: 50,
        }}
      >
        <SubtitleBar
          captions={data.captions}
          variant="vertical"
          styleMode={data.meta.subtitleStyle ?? 'dark-pill'}
        />
      </div>

      {/* Slim Speech-Driven Audio Waveform (top: 1500px) */}
      {vizAudioSrc && (
        <div
          style={{
            position: 'absolute',
            top: 1500,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 45,
          }}
        >
          <VoiceVisualizer audioSrc={vizAudioSrc} variant="vertical-bar" />
        </div>
      )}
    </AbsoluteFill>
  );
};

export const Vertical9x16: React.FC<{ data: StoryboardData }> = ({ data }) => (
  <ThemeProvider themeId={data.meta.theme} enableSfx={data.meta.enableSfx ?? true}>
    <Vertical9x16Inner data={data} />
  </ThemeProvider>
);
