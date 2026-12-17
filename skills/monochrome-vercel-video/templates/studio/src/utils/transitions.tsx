import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';

type ZoomWhipProps = {
  maxBlurPx?: number;
  zoomScale?: number;
};

const ZoomWhipPresentation: React.FC<TransitionPresentationComponentProps<ZoomWhipProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const maxBlur = passedProps.maxBlurPx ?? 8;
  const maxScale = passedProps.zoomScale ?? 1.16;
  const isEntering = presentationDirection === 'entering';

  const scale = isEntering
    ? interpolate(presentationProgress, [0, 1], [1 / maxScale, 1])
    : interpolate(presentationProgress, [0, 1], [1, maxScale]);

  const blurPx = isEntering
    ? interpolate(presentationProgress, [0, 0.65, 1], [maxBlur, maxBlur * 0.25, 0])
    : interpolate(presentationProgress, [0, 0.4, 1], [0, maxBlur * 0.35, maxBlur]);

  const opacity = isEntering
    ? interpolate(presentationProgress, [0, 0.7, 1], [0, 0.92, 1])
    : interpolate(presentationProgress, [0, 0.35, 1], [1, 0.75, 0]);

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale.toFixed(4)})`,
        filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
        opacity,
        transformOrigin: 'center center',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * Pure-CSS high-energy optical whip-zoom transition (safe across headless Chromium without experimental Canvas flags).
 */
export function zoomWhip(props: ZoomWhipProps = {}): TransitionPresentation<ZoomWhipProps> {
  return {
    component: ZoomWhipPresentation,
    props,
  };
}
