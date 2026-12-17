import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { StoryboardData } from '../types/storyboard';
import { ThemeProvider, useTheme } from '../theme/ThemeContext';
import { SpatialBackground } from '../components/SpatialBackground';
import { SubtitleBar } from '../components/SubtitleBar';
import { FilmOverlay } from '../components/FilmOverlay';
import { VoiceVisualizer } from '../components/VoiceVisualizer';
import { LottieBadge } from '../components/LottieBadge';
import { VISION_GLASS } from '../theme/visionGlass';
import { Master16x9 } from './Master16x9';

const Vertical9x16Inner: React.FC<{ data: StoryboardData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();

  const stageWidth = 1024;
  const stageHeight = 576;
  const scale = stageWidth / 1920;
  const vizAudioSrc = data.meta.voiceAudioSrc ?? data.meta.audioSrc;

  const tSec = frame / Math.max(fps, 1);
  const overallPct = Math.min(100, Math.max(0, (frame / Math.max(durationInFrames - 1, 1)) * 100));
  const activeScene =
    data.scenes.find((s) => tSec >= s.startSec && tSec <= s.endSec) ?? data.scenes[0];
  const activeChapter =
    data.chapters.find((c) => tSec >= c.startSec && tSec <= c.endSec) ?? data.chapters[0];
  const takeawayText =
    activeScene?.takeaway ?? `${activeChapter?.number ?? '01'} · ${activeChapter?.title ?? data.meta.title}`;
  const takeawayTag = activeScene?.takeawayTag ?? activeChapter?.title ?? '核心要点';
  const beamAngle = (frame * 2.8) % 360;

  // Periodic card sheen sweep across bottom dock
  const dockSheenX = interpolate(frame % 150, [0, 38], [-35, 135], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ fontFamily: VISION_GLASS.fonts.sans }}>
      <SpatialBackground />

      {/* Top Hook Header (165px .. 440px, safe from Douyin/XHS top icons) */}
      <div
        style={{
          position: 'absolute',
          top: 165,
          left: 44,
          right: 64,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 12,
          zIndex: 20,
        }}
      >
        <div
          style={{
            padding: '7px 22px',
            borderRadius: VISION_GLASS.radii.pill,
            background: theme.cardFillStrong,
            border: theme.border,
            boxShadow: theme.shadowFloating,
            fontSize: 22,
            fontWeight: 700,
            color: theme.accent,
            letterSpacing: '0.04em',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <LottieBadge name="star" size={24} color={theme.accent} loop />
          <span>{data.meta.episodeTag}</span>
        </div>

        <div
          style={{
            fontSize: 64,
            fontWeight: 800,
            lineHeight: 1.15,
            color: theme.inkPrimary,
            letterSpacing: '-0.01em',
          }}
        >
          {data.meta.verticalHookLine1}
        </div>

        <div
          style={{
            fontSize: 52,
            fontWeight: 800,
            lineHeight: 1.18,
            color: theme.accent,
          }}
        >
          {data.meta.verticalHookLine2}
        </div>
      </div>

      {/* Center 16:9 Stage with Animated Sapphire Border Beam (1024x576 at top: 465) */}
      <div
        style={{
          position: 'absolute',
          top: 465,
          left: (1080 - stageWidth) / 2,
          width: stageWidth,
          height: stageHeight,
          borderRadius: theme.panelRadius + 8,
          overflow: 'hidden',
          border: `1.5px solid ${theme.accentBorder}`,
          boxShadow: theme.shadowSpatial,
          zIndex: 15,
        }}
      >
        <div
          style={{
            width: 1920,
            height: 1080,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {/* Single-track audio (voiceover + BGM + SFX) lives inside Master16x9 */}
          <Master16x9 data={data} showSubtitle={false} compactChrome />
        </div>

        {/* Conic Border Beam framing the 16:9 stage */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: theme.panelRadius + 8,
            padding: 2.5,
            background: `conic-gradient(from ${beamAngle}deg at 50% 50%, transparent 0deg, ${theme.accent} 44deg, #60A5FA 82deg, transparent 130deg)`,
            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
            opacity: 0.82,
            pointerEvents: 'none',
            zIndex: 40,
          }}
        />
      </div>

      {/* Live Speech-Driven Voice Waveform (top: 1054) */}
      {vizAudioSrc && (
        <div
          style={{
            position: 'absolute',
            top: 1054,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 35,
          }}
        >
          <VoiceVisualizer audioSrc={vizAudioSrc} variant="vertical-bar" />
        </div>
      )}

      {/* High-Contrast Pill Subtitles (top: 1114) */}
      <div
        style={{
          position: 'absolute',
          top: 1114,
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

      {/* 5.0 Bottom Editorial Dock: Chapter Progress Stepper + Dynamic Takeaway Glass Card (1260..1535, above Douyin/XHS bottom UI) */}
      <div
        style={{
          position: 'absolute',
          top: 1265,
          left: 44,
          right: 76,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          zIndex: 25,
        }}
      >
        {/* 4-Chapter Progress Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          {data.chapters.map((ch) => {
            const isActive = ch.id === activeChapter?.id;
            const isDone = tSec > ch.endSec;
            return (
              <div
                key={ch.id}
                style={{
                  flex: 1,
                  padding: '10px 12px',
                  borderRadius: 16,
                  background: isActive ? theme.cardFillStrong : theme.cardSubtleSurface,
                  border: isActive ? `2px solid ${theme.accent}` : theme.border,
                  boxShadow: isActive ? `0 8px 24px ${theme.accentGlow}` : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  opacity: isActive ? 1 : isDone ? 0.85 : 0.58,
                }}
              >
                <span
                  style={{
                    fontSize: 16,
                    fontWeight: 900,
                    color: isActive || isDone ? theme.accent : theme.inkMuted,
                  }}
                >
                  {ch.number}
                </span>
                <span
                  style={{
                    fontSize: 18,
                    fontWeight: isActive ? 800 : 600,
                    color: isActive ? theme.inkPrimary : theme.inkSecondary,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {ch.title}
                </span>
              </div>
            );
          })}
        </div>

        {/* Dynamic Frosted Takeaway Card */}
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            padding: '24px 30px',
            borderRadius: theme.panelRadius,
            background: theme.cardFillStrong,
            border: `1.5px solid ${theme.accentBorder}`,
            boxShadow: theme.shadowFloating,
            backdropFilter: theme.blurPx > 0 ? `blur(${theme.blurPx}px)` : undefined,
            WebkitBackdropFilter: theme.blurPx > 0 ? `blur(${theme.blurPx}px)` : undefined,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          {frame % 150 <= 38 && (
            <div
              style={{
                position: 'absolute',
                top: '-30%',
                bottom: '-30%',
                left: `${dockSheenX}%`,
                width: '24%',
                transform: 'rotate(20deg)',
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%)',
                pointerEvents: 'none',
              }}
            />
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div
              style={{
                padding: '6px 16px',
                borderRadius: VISION_GLASS.radii.pill,
                background: theme.accentSoft,
                color: theme.accent,
                fontSize: 19,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <LottieBadge name="activity" size={22} color={theme.accent} loop />
              <span>{takeawayTag}</span>
            </div>
            <div
              style={{
                fontFamily: VISION_GLASS.fonts.mono,
                fontSize: 18,
                fontWeight: 700,
                color: theme.inkMuted,
              }}
            >
              {Math.round(overallPct)}%
            </div>
          </div>

          <div
            style={{
              fontSize: 30,
              fontWeight: 800,
              lineHeight: 1.35,
              color: theme.inkPrimary,
            }}
          >
            {takeawayText}
          </div>

          {/* Slim Bottom Track Progress Bar */}
          <div
            style={{
              width: '100%',
              height: 6,
              borderRadius: 99,
              background: theme.cardSubtleSurface,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${overallPct}%`,
                height: '100%',
                borderRadius: 99,
                background: `linear-gradient(90deg, ${theme.accent} 0%, #60A5FA 100%)`,
              }}
            />
          </div>
        </div>
      </div>

      <FilmOverlay />
    </AbsoluteFill>
  );
};

export const Vertical9x16: React.FC<{ data: StoryboardData }> = ({ data }) => (
  <ThemeProvider themeId={data.meta.theme} enableSfx={false}>
    <Vertical9x16Inner data={data} />
  </ThemeProvider>
);
