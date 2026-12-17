import React, { useMemo } from 'react';
import { Lottie } from '@remotion/lottie';
import { LOTTIE_ASSETS, LottieIconName, recolorLottie } from '../utils/lottie';

export const LottieBadge: React.FC<{
  name: LottieIconName;
  size?: number;
  color?: string;
  loop?: boolean;
  playbackRate?: number;
  from?: number;
  style?: React.CSSProperties;
}> = ({
  name,
  size = 44,
  color,
  loop = true,
  playbackRate = 1,
  from,
  style,
}) => {
  const animationData = useMemo(() => {
    const base = LOTTIE_ASSETS[name] ?? LOTTIE_ASSETS.star;
    return recolorLottie(base, color);
  }, [name, color]);

  return (
    <div
      style={{
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        ...style,
      }}
    >
      <Lottie
        animationData={animationData}
        loop={loop}
        playbackRate={playbackRate}
        from={from}
        renderer="svg"
        style={{ width: size, height: size }}
      />
    </div>
  );
};
