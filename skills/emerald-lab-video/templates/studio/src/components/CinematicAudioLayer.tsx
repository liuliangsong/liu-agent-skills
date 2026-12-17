import React, { useMemo } from 'react';
import { Audio, interpolate, staticFile, useVideoConfig } from 'remotion';
import { AudioBeatCue, SceneItem } from '../types/storyboard';
import { SfxAudio } from './SfxAudio';

/**
 * VisionGlass 8.0 Cinema Audio Emotion Engine:
 * - Auto-ducks ambient BGM into dramatic 0.40s silence pockets ahead of punchlines
 * - Pairs each drop with a pre-hit tension riser and impact sub_drop
 * - Fires VisionOS crystalline shimmer accents on signature 3D / InfiniteStage entries
 */
export const CinematicAudioLayer: React.FC<{
  scenes: SceneItem[];
  bgmVolume: number;
  audioBeats?: AudioBeatCue[];
}> = ({ scenes, bgmVolume, audioBeats = [] }) => {
  const { fps, durationInFrames } = useVideoConfig();

  const { dropSecs, riserSecs, shimmerSecs } = useMemo(() => {
    const drops = new Set<number>();
    const risers = new Set<number>();
    const shimmers = new Set<number>();

    for (const sc of scenes) {
      if (sc.dramaticDrop || (sc.type === 'kinetic-typo' && sc.startSec >= 1.1)) {
        const t = Number(sc.startSec.toFixed(2));
        drops.add(t);
        if (t >= 0.85) {
          risers.add(Number((t - 0.82).toFixed(2)));
        }
      }
      if (sc.type === 'hero-hook' || sc.type === 'infinite-stage' || sc.props && 'videoSrc' in sc.props && sc.props.videoSrc) {
        shimmers.add(Number((sc.startSec + 0.06).toFixed(2)));
      }
    }

    for (const beat of audioBeats) {
      const t = Number(beat.atSec.toFixed(2));
      if (beat.kind === 'drop') {
        drops.add(t);
        if (t >= 0.85) risers.add(Number((t - 0.82).toFixed(2)));
      } else if (beat.kind === 'riser') {
        risers.add(t);
      } else if (beat.kind === 'shimmer') {
        shimmers.add(t);
      }
    }

    return {
      dropSecs: Array.from(drops).sort((a, b) => a - b),
      riserSecs: Array.from(risers).sort((a, b) => a - b),
      shimmerSecs: Array.from(shimmers).sort((a, b) => a - b),
    };
  }, [scenes, audioBeats]);

  const computeBgmVolume = (frame: number): number => {
    if (bgmVolume <= 0) return 0;
    const tSec = frame / Math.max(fps, 1);
    const totalSec = durationInFrames / Math.max(fps, 1);

    const fadeIn = interpolate(tSec, [0, 0.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const fadeOut = interpolate(tSec, [Math.max(0, totalSec - 0.8), totalSec], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    let duckFactor = 1.0;
    for (const d of dropSecs) {
      // Drop into cinema silence pocket [d - 0.38s .. d + 0.04s], then swell back over 0.45s
      if (tSec >= d - 0.44 && tSec <= d + 0.52) {
        const localGain = interpolate(
          tSec,
          [d - 0.44, d - 0.32, d + 0.04, d + 0.48],
          [1.0, 0.04, 0.04, 1.0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
        );
        duckFactor = Math.min(duckFactor, localGain);
      }
    }

    return bgmVolume * fadeIn * fadeOut * duckFactor;
  };

  return (
    <>
      {bgmVolume > 0 && (
        <Audio src={staticFile('sfx/bgm_ambient.mp3')} loop volume={computeBgmVolume} />
      )}
      {riserSecs.map((sec, idx) => (
        <SfxAudio
          key={`riser-${idx}`}
          name="riser.wav"
          fromFrame={Math.max(0, Math.round(sec * fps))}
          durationFrames={Math.round(0.95 * fps)}
          volume={0.23}
        />
      ))}
      {dropSecs.map((sec, idx) => (
        <SfxAudio
          key={`drop-${idx}`}
          name="sub_drop.wav"
          fromFrame={Math.max(0, Math.round(sec * fps))}
          durationFrames={Math.round(0.65 * fps)}
          volume={0.34}
        />
      ))}
      {shimmerSecs.map((sec, idx) => (
        <SfxAudio
          key={`shimmer-${idx}`}
          name="shimmer_glass.wav"
          fromFrame={Math.max(0, Math.round(sec * fps))}
          durationFrames={Math.round(0.75 * fps)}
          volume={0.2}
        />
      ))}
    </>
  );
};
