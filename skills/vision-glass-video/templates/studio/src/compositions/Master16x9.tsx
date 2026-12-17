import React from 'react';
import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { StoryboardData } from '../types/storyboard';
import { ThemeProvider } from '../theme/ThemeContext';
import { SpatialBackground } from '../components/SpatialBackground';
import { ChapterPill } from '../components/ChapterPill';
import { SceneRenderer } from '../components/SceneRenderer';
import { SubtitleBar } from '../components/SubtitleBar';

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
  return (
    <ThemeProvider themeId={data.meta.theme}>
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
        <ChapterPill chapters={data.chapters} compact={compactChrome} />
        <SceneRenderer scenes={data.scenes} />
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
            <SubtitleBar captions={data.captions} variant="master" />
          </div>
        )}
      </AbsoluteFill>
    </ThemeProvider>
  );
};
