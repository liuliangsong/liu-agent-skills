import React from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { TransitionSeries, springTiming } from '@remotion/transitions';
import { slide } from '@remotion/transitions/slide';
import { fade } from '@remotion/transitions/fade';
import { cube } from '@remotion/transitions/cube';
import { flip } from '@remotion/transitions/flip';
import { iris } from '@remotion/transitions/iris';
import { wipe } from '@remotion/transitions/wipe';
import { SceneItem, SceneTransitionKind, SurfaceTone } from '../types/storyboard';
import { SceneTimingProvider } from './SceneTimingContext';
import { SceneSurfaceBackdrop } from './SceneSurfaceBackdrop';
import { CameraRig } from './CameraRig';
import { SfxAudio } from './SfxAudio';
import { VoiceCalloutOverlay } from './VoiceCalloutOverlay';
import { zoomWhip } from '../utils/transitions';
import { ThemeProvider, useSfxEnabled, useTheme } from '../theme/ThemeContext';
import { HeroHookScene } from './scenes/HeroHookScene';
import { VisualStoryScene } from './scenes/VisualStoryScene';
import { WorkflowFlowScene } from './scenes/WorkflowFlowScene';
import { AssetShowcaseScene } from './scenes/AssetShowcaseScene';
import { MetricCompareScene } from './scenes/MetricCompareScene';
import { ChapterCardScene } from './scenes/ChapterCardScene';
import { KineticTypoScene } from './scenes/KineticTypoScene';
import { ChatTypingScene } from './scenes/ChatTypingScene';
import { DesktopTidyScene } from './scenes/DesktopTidyScene';
import { CardCarouselScene } from './scenes/CardCarouselScene';

const TRANSITION_FRAMES = 10;

function pickPresentation(
  scene: SceneItem,
  idx: number,
  width: number,
  height: number,
) {
  const kind: SceneTransitionKind =
    scene.transition ??
    (scene.type === 'kinetic-typo'
      ? 'zoom-whip'
      : scene.type === 'chapter-card'
        ? 'cube'
        : scene.type === 'card-carousel'
          ? 'flip'
          : scene.type === 'metric-compare'
            ? 'wipe'
            : idx % 3 === 0
              ? 'zoom-whip'
              : idx % 2 === 0
                ? 'slide'
                : 'fade');

  switch (kind) {
    case 'zoom-whip':
      return zoomWhip({ maxBlurPx: 8, zoomScale: 1.15 }) as any;
    case 'cube':
      return cube({ direction: 'from-right', perspective: 1500 }) as any;
    case 'flip':
      return flip({ direction: 'from-right', perspective: 1400 }) as any;
    case 'iris':
      return iris({ width, height }) as any;
    case 'wipe':
      return wipe({ direction: 'from-right' }) as any;
    case 'slide':
      return slide({ direction: 'from-right' }) as any;
    case 'fade':
    default:
      return fade() as any;
  }
}

function renderSceneBody(scene: SceneItem): React.ReactNode {
  switch (scene.type) {
    case 'hero-hook':
      return <HeroHookScene {...scene.props} />;
    case 'visual-story':
      return <VisualStoryScene {...scene.props} surface={scene.surface ?? scene.props.surface} />;
    case 'workflow-flow':
      return <WorkflowFlowScene {...scene.props} />;
    case 'asset-showcase':
      return <AssetShowcaseScene {...scene.props} />;
    case 'metric-compare':
      return <MetricCompareScene {...scene.props} />;
    case 'chapter-card':
      return <ChapterCardScene {...scene.props} />;
    case 'kinetic-typo':
      return <KineticTypoScene {...scene.props} />;
    case 'chat-typing':
      return <ChatTypingScene {...scene.props} />;
    case 'desktop-tidy':
      return <DesktopTidyScene {...scene.props} />;
    case 'card-carousel':
      return <CardCarouselScene {...scene.props} />;
  }
}

function resolveSurface(scene: SceneItem): SurfaceTone | undefined {
  if (scene.surface) return scene.surface;
  if (scene.type === 'kinetic-typo') {
    return scene.props.mood === 'alert' ? 'crimson' : 'midnight';
  }
  if (scene.type === 'chapter-card') {
    return 'midnight';
  }
  return undefined;
}

export const SceneRenderer: React.FC<{ scenes: SceneItem[] }> = ({ scenes }) => {
  const { fps, width, height } = useVideoConfig();
  const parentTheme = useTheme();
  const sfxEnabled = useSfxEnabled();

  const whooshFrames: number[] = [];
  let accumFrames = 0;
  for (let i = 0; i < scenes.length - 1; i++) {
    const baseDur = Math.max(
      1,
      Math.round(scenes[i].endSec * fps) - Math.round(scenes[i].startSec * fps),
    );
    accumFrames += baseDur;
    whooshFrames.push(Math.max(0, accumFrames - 4));
  }

  return (
    <AbsoluteFill>
      {whooshFrames.map((wf, idx) => (
        <SfxAudio key={`w-${idx}`} name="whoosh.wav" fromFrame={wf} durationFrames={14} volume={0.2} />
      ))}

      <TransitionSeries>
        {scenes.map((scene, idx) => {
          const isLast = idx === scenes.length - 1;
          const baseFrames = Math.max(
            TRANSITION_FRAMES + 5,
            Math.round(scene.endSec * fps) - Math.round(scene.startSec * fps),
          );
          const seqDuration = isLast ? baseFrames : baseFrames + TRANSITION_FRAMES;
          const timing = springTiming({
            config: { damping: 200 },
            durationInFrames: TRANSITION_FRAMES,
          });
          const presentation = pickPresentation(scene, idx, width, height);
          const surface = resolveSurface(scene);
          const useDarkTheme = (surface === 'midnight' || surface === 'crimson') && !parentTheme.isDark;

          const seqContent = (
            <SceneTimingProvider startSec={scene.startSec} endSec={scene.endSec}>
              <SceneSurfaceBackdrop surface={surface} />
              <CameraRig
                seed={idx}
                impact={scene.type === 'kinetic-typo'}
                cameraCues={scene.cameraCues}
                sceneStartSec={scene.startSec}
              >
                {renderSceneBody(scene)}
              </CameraRig>
              <VoiceCalloutOverlay
                callouts={scene.callouts}
                sceneStartSec={scene.startSec}
              />
            </SceneTimingProvider>
          );

          return (
            <React.Fragment key={scene.id}>
              <TransitionSeries.Sequence durationInFrames={seqDuration}>
                {useDarkTheme ? (
                  <ThemeProvider themeId="linear-dark" enableSfx={sfxEnabled}>
                    {seqContent}
                  </ThemeProvider>
                ) : (
                  seqContent
                )}
              </TransitionSeries.Sequence>
              {!isLast && (
                <TransitionSeries.Transition presentation={presentation} timing={timing} />
              )}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};
