import React from 'react';
import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { StoryboardData } from '../types/storyboard';
import { ThemeProvider } from '../theme/ThemeContext';
import { SpatialBackground } from '../components/SpatialBackground';
import { ChapterPill } from '../components/ChapterPill';
import { SceneRenderer } from '../components/SceneRenderer';
import { SubtitleBar } from '../components/SubtitleBar';
import { FilmOverlay } from '../components/FilmOverlay';
import { VoiceVisualizer } from '../components/VoiceVisualizer';
import { CinematicAudioLayer } from '../components/CinematicAudioLayer';

export type CompositionProps = {
  data: StoryboardData;
  showSubtitle?: boolean;
  compactChrome?: boolean;
};

export const Master16x9: React.FC<CompositionProps> = ({
  data,
  showSubtitle = true,
  compactChrome = false,
}) => {
  const enableSfx = data.meta.enableSfx ?? true;
  const bgmVolume = data.meta.bgmVolume ?? 0.12;
  const vizAudioSrc = data.meta.voiceAudioSrc ?? data.meta.audioSrc;

  return (
    <ThemeProvider themeId={data.meta.theme} enableSfx={enableSfx}>
      <AbsoluteFill>
        <SpatialBackground />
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
        <ChapterPill chapters={data.chapters} compact={compactChrome} />
        {showSubtitle && vizAudioSrc && (
          <div style={{ position: 'absolute', top: 42, right: 48, zIndex: 45 }}>
            <VoiceVisualizer audioSrc={vizAudioSrc} variant="master-pill" />
          </div>
        )}
        <SceneRenderer scenes={data.scenes} />
        {showSubtitle && <FilmOverlay />}
        {showSubtitle && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 40,
              zIndex: 50,
            }}
          >
            <SubtitleBar
              captions={data.captions}
              variant="master"
              styleMode={data.meta.subtitleStyle ?? 'dark-pill'}
            />
          </div>
        )}
      </AbsoluteFill>
    </ThemeProvider>
  );
};
