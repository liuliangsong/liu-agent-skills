import React from 'react';
import { Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import { useSfxEnabled } from '../theme/ThemeContext';

export type SfxName = 'whoosh.wav' | 'pop.wav' | 'click.wav' | 'key.wav' | 'hit.wav' | 'chime.wav';

export const SfxAudio: React.FC<{
  name: SfxName;
  fromFrame?: number;
  durationFrames?: number;
  volume?: number;
}> = ({ name, fromFrame = 0, durationFrames = 24, volume = 0.28 }) => {
  const enabled = useSfxEnabled();
  const { durationInFrames } = useVideoConfig();

  if (!enabled) return null;
  const safeFrom = Math.max(0, Math.round(fromFrame));
  if (safeFrom >= durationInFrames) return null;
  const safeDur = Math.max(2, Math.min(durationFrames, durationInFrames - safeFrom));

  return (
    <Sequence from={safeFrom} durationInFrames={safeDur}>
      <Audio src={staticFile(`sfx/${name}`)} volume={volume} />
    </Sequence>
  );
};
