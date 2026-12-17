import React from 'react';
import { Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import { useSfxEnabled } from '../theme/ThemeContext';

export type SfxName =
  | 'whoosh.wav'
  | 'pop.wav'
  | 'click.wav'
  | 'key.wav'
  | 'hit.wav'
  | 'chime.wav'
  | 'riser.wav'
  | 'sub_drop.wav'
  | 'shimmer_glass.wav'
  | 'typing_mech.wav';

const PRO_SFX_MAP: Record<SfxName, string> = {
  'whoosh.wav': 'sfx/pro_whoosh.wav',
  'pop.wav': 'sfx/pro_switch.wav',
  'click.wav': 'sfx/pro_click.wav',
  'key.wav': 'sfx/key.wav',
  'hit.wav': 'sfx/pro_whip.wav',
  'chime.wav': 'sfx/pro_ding.wav',
  'riser.wav': 'sfx/riser.wav',
  'sub_drop.wav': 'sfx/sub_drop.wav',
  'shimmer_glass.wav': 'sfx/shimmer_glass.wav',
  'typing_mech.wav': 'sfx/typing_mech.wav',
};

export const SfxAudio: React.FC<{
  name: SfxName;
  fromFrame?: number;
  durationFrames?: number;
  volume?: number;
}> = ({ name, fromFrame = 0, durationFrames = 26, volume = 0.25 }) => {
  const enabled = useSfxEnabled();
  const { durationInFrames } = useVideoConfig();

  if (!enabled) return null;
  const safeFrom = Math.max(0, Math.round(fromFrame));
  if (safeFrom >= durationInFrames) return null;
  const safeDur = Math.max(2, Math.min(durationFrames, durationInFrames - safeFrom));
  const asset = PRO_SFX_MAP[name] ?? `sfx/${name}`;

  return (
    <Sequence from={safeFrom} durationInFrames={safeDur}>
      <Audio src={staticFile(asset)} volume={volume} />
    </Sequence>
  );
};
