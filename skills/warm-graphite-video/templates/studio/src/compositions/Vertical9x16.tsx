import React from 'react';
import { AbsoluteFill } from 'remotion';
import { StoryboardData } from '../types/storyboard';
import { ThemeProvider, useTheme } from '../theme/ThemeContext';
import { SpatialBackground } from '../components/SpatialBackground';
import { SubtitleBar } from '../components/SubtitleBar';
import { FilmOverlay } from '../components/FilmOverlay';
import { VoiceVisualizer } from '../components/VoiceVisualizer';
import { VISION_GLASS } from '../theme/visionGlass';
import { Master16x9 } from './Master16x9';

const Vertical9x16Inner: React.FC<{ data: StoryboardData }> = ({ data }) => {
  const theme = useTheme();
  const stageWidth = 976;
  const stageHeight = 549;
  const scale = stageWidth / 1920;
  const vizAudioSrc = data.meta.voiceAudioSrc ?? data.meta.audioSrc;

  return (
    <AbsoluteFill style={{ fontFamily: VISION_GLASS.fonts.sans }}>
      <SpatialBackground />

      <div
        style={{
          position: 'absolute',
          top: 235,
          left: 52,
          right: 72,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 14,
          zIndex: 20,
        }}
      >
        <div
          style={{
            padding: '7px 20px',
            borderRadius: VISION_GLASS.radii.pill,
            background: theme.cardFillStrong,
            border: theme.border,
            boxShadow: theme.shadowFloating,
            fontSize: 22,
            fontWeight: 700,
            color: theme.accent,
            letterSpacing: '0.04em',
          }}
        >
          {data.meta.episodeTag}
        </div>

        <div
          style={{
            fontSize: 64,
            fontWeight: 800,
            lineHeight: 1.18,
            color: theme.inkPrimary,
            letterSpacing: '-0.01em',
          }}
        >
          {data.meta.verticalHookLine1}
        </div>

        <div
          style={{
            fontSize: 54,
            fontWeight: 800,
            lineHeight: 1.2,
            color: theme.accent,
          }}
        >
          {data.meta.verticalHookLine2}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 595,
          left: (1080 - stageWidth) / 2,
          width: stageWidth,
          height: stageHeight,
          borderRadius: theme.panelRadius + 6,
          overflow: 'hidden',
          border: theme.border,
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
      </div>

      {vizAudioSrc && (
        <div
          style={{
            position: 'absolute',
            top: 1154,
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

      <FilmOverlay />

      <div
        style={{
          position: 'absolute',
          top: 1218,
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
    </AbsoluteFill>
  );
};

export const Vertical9x16: React.FC<{ data: StoryboardData }> = ({ data }) => (
  <ThemeProvider themeId={data.meta.theme} enableSfx={false}>
    <Vertical9x16Inner data={data} />
  </ThemeProvider>
);
