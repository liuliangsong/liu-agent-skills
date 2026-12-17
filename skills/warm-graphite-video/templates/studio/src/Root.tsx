import React from 'react';
import { Composition, Still } from 'remotion';
import demoStoryboard from './data/demo-storyboard.json';
import { StoryboardData } from './types/storyboard';
import { Master16x9 } from './compositions/Master16x9';
import { Vertical9x16 } from './compositions/Vertical9x16';
import { Cover3x4 } from './compositions/Cover3x4';

const data = demoStoryboard as StoryboardData;
const fps = data.meta.fps || 30;
const maxEndSec = Math.max(
  ...data.scenes.map((s) => s.endSec),
  ...data.captions.map((c) => c.endSec),
  15,
);
const durationInFrames = Math.ceil(maxEndSec * fps);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Master16x9"
        component={Master16x9}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1920}
        height={1080}
        defaultProps={{ data }}
        calculateMetadata={({ props }) => {
          const d = props.data;
          const epFps = d.meta.fps || 30;
          const endSec = Math.max(
            ...d.scenes.map((s) => s.endSec),
            ...d.captions.map((c) => c.endSec),
            15,
          );
          return { durationInFrames: Math.ceil(endSec * epFps), fps: epFps };
        }}
      />
      <Composition
        id="Vertical9x16"
        component={Vertical9x16}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1080}
        height={1920}
        defaultProps={{ data }}
        calculateMetadata={({ props }) => {
          const d = props.data;
          const epFps = d.meta.fps || 30;
          const endSec = Math.max(
            ...d.scenes.map((s) => s.endSec),
            ...d.captions.map((c) => c.endSec),
            15,
          );
          return { durationInFrames: Math.ceil(endSec * epFps), fps: epFps };
        }}
      />
      <Still
        id="Cover3x4"
        component={Cover3x4}
        width={1080}
        height={1440}
        defaultProps={{ data }}
      />
    </>
  );
};
