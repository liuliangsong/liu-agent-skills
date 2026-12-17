import React from 'react';
import { Sequence, useVideoConfig } from 'remotion';
import { SceneItem } from '../types/storyboard';
import { HeroHookScene } from './scenes/HeroHookScene';
import { WorkflowFlowScene } from './scenes/WorkflowFlowScene';
import { AssetShowcaseScene } from './scenes/AssetShowcaseScene';
import { MetricCompareScene } from './scenes/MetricCompareScene';
import { ChapterCardScene } from './scenes/ChapterCardScene';

export const SceneRenderer: React.FC<{ scenes: SceneItem[] }> = ({ scenes }) => {
  const { fps } = useVideoConfig();

  return (
    <>
      {scenes.map((scene) => {
        const from = Math.round(scene.startSec * fps);
        const durationInFrames = Math.max(1, Math.round((scene.endSec - scene.startSec) * fps));

        return (
          <Sequence key={scene.id} from={from} durationInFrames={durationInFrames}>
            {scene.type === 'hero-hook' && <HeroHookScene {...scene.props} />}
            {scene.type === 'workflow-flow' && <WorkflowFlowScene {...scene.props} />}
            {scene.type === 'asset-showcase' && <AssetShowcaseScene {...scene.props} />}
            {scene.type === 'metric-compare' && <MetricCompareScene {...scene.props} />}
            {scene.type === 'chapter-card' && <ChapterCardScene {...scene.props} />}
          </Sequence>
        );
      })}
    </>
  );
};
