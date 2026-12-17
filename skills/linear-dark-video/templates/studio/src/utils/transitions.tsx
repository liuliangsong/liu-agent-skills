import React, { useId } from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';

type ZoomWhipProps = {
  maxBlurPx?: number;
  zoomScale?: number;
};

type WhipPanProps = {
  direction?: 'left' | 'right' | 'up';
  maxBlurPx?: number;
};

type MatchZoomProps = {
  maxBlurPx?: number;
  zoomScale?: number;
};

const ANTICIPATION_CURVE = Easing.bezier(0.32, -0.14, 0.2, 1.0);

const ZoomWhipPresentation: React.FC<TransitionPresentationComponentProps<ZoomWhipProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const maxBlur = passedProps.maxBlurPx ?? 8;
  const maxScale = passedProps.zoomScale ?? 1.18;
  const isEntering = presentationDirection === 'entering';
  const eased = ANTICIPATION_CURVE(Math.min(1, Math.max(0, presentationProgress)));

  const scale = isEntering
    ? interpolate(eased, [0, 1], [1 / maxScale, 1])
    : interpolate(eased, [0, 1], [1, maxScale]);

  const blurPx = isEntering
    ? interpolate(presentationProgress, [0, 0.6, 1], [maxBlur, maxBlur * 0.22, 0])
    : interpolate(presentationProgress, [0, 0.4, 1], [0, maxBlur * 0.35, maxBlur]);

  const opacity = isEntering
    ? interpolate(presentationProgress, [0, 0.65, 1], [0, 0.94, 1])
    : interpolate(presentationProgress, [0, 0.35, 1], [1, 0.78, 0]);

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale.toFixed(4)})`,
        filter: blurPx > 0.25 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
        opacity,
        transformOrigin: 'center center',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const WhipPanPresentation: React.FC<TransitionPresentationComponentProps<WhipPanProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const rawId = useId().replace(/:/g, '');
  const filterId = `whip-blur-${rawId}-${presentationDirection}`;
  const dir = passedProps.direction ?? 'left';
  const maxBlur = passedProps.maxBlurPx ?? 24;
  const isEntering = presentationDirection === 'entering';

  const eased = Easing.bezier(0.24, 1.0, 0.32, 1.0)(Math.min(1, Math.max(0, presentationProgress)));
  const smear = Math.sin(Math.PI * Math.min(1, Math.max(0, presentationProgress)));
  const blurVal = Number((smear * maxBlur).toFixed(2));

  const sign = dir === 'right' ? 1 : -1;
  const txPct =
    dir === 'up'
      ? 0
      : isEntering
        ? interpolate(eased, [0, 1], [-sign * 100, 0])
        : interpolate(eased, [0, 1], [0, sign * 100]);
  const tyPct =
    dir === 'up'
      ? isEntering
        ? interpolate(eased, [0, 1], [100, 0])
        : interpolate(eased, [0, 1], [0, -100])
      : 0;

  const scale = isEntering
    ? interpolate(eased, [0, 0.5, 1], [1.04, 0.99, 1])
    : interpolate(eased, [0, 0.5, 1], [1, 0.96, 1.02]);

  const bx = dir === 'up' ? 0 : blurVal;
  const by = dir === 'up' ? blurVal : 0;

  return (
    <AbsoluteFill>
      {blurVal > 0.35 && (
        <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }}>
          <defs>
            <filter id={filterId} x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur in="SourceGraphic" stdDeviation={`${bx} ${by}`} />
            </filter>
          </defs>
        </svg>
      )}
      <AbsoluteFill
        style={{
          transform: `translate3d(${txPct.toFixed(2)}%, ${tyPct.toFixed(2)}%, 0) scale(${scale.toFixed(4)})`,
          filter: blurVal > 0.35 ? `url(#${filterId})` : 'none',
          transformOrigin: 'center center',
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const MatchZoomPresentation: React.FC<TransitionPresentationComponentProps<MatchZoomProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const rawId = useId().replace(/:/g, '');
  const filterId = `match-zoom-${rawId}-${presentationDirection}`;
  const maxBlur = passedProps.maxBlurPx ?? 14;
  const maxScale = passedProps.zoomScale ?? 1.38;
  const isEntering = presentationDirection === 'entering';

  const eased = Easing.bezier(0.22, 1.0, 0.36, 1.0)(Math.min(1, Math.max(0, presentationProgress)));
  const scale = isEntering
    ? interpolate(eased, [0, 1], [0.74, 1.0])
    : interpolate(eased, [0, 1], [1.0, maxScale]);

  const smear = Math.sin(Math.PI * Math.min(1, Math.max(0, presentationProgress)));
  const blur = Number((smear * maxBlur).toFixed(2));
  const opacity = isEntering
    ? interpolate(presentationProgress, [0, 0.45, 1], [0, 0.92, 1])
    : interpolate(presentationProgress, [0, 0.55, 1], [1, 0.72, 0]);

  return (
    <AbsoluteFill>
      {blur > 0.35 && (
        <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }}>
          <defs>
            <filter id={filterId} x="-12%" y="-12%" width="124%" height="124%">
              <feGaussianBlur in="SourceGraphic" stdDeviation={`${(blur * 0.65).toFixed(2)} ${blur.toFixed(2)}`} />
            </filter>
          </defs>
        </svg>
      )}
      <AbsoluteFill
        style={{
          transform: `scale(${scale.toFixed(4)})`,
          filter: blur > 0.35 ? `url(#${filterId})` : 'none',
          opacity,
          transformOrigin: 'center center',
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * High-energy optical whip-zoom transition with subtle anticipation.
 */
export function zoomWhip(props: ZoomWhipProps = {}): TransitionPresentation<ZoomWhipProps> {
  return {
    component: ZoomWhipPresentation,
    props,
  };
}

/**
 * Fast directional whip-pan with authentic SVG horizontal/vertical motion smear.
 */
export function whipPan(props: WhipPanProps = {}): TransitionPresentation<WhipPanProps> {
  return {
    component: WhipPanPresentation,
    props,
  };
}

/**
 * Optical Match-Zoom plunge transition linking consecutive spatial shots.
 */
export function matchZoom(props: MatchZoomProps = {}): TransitionPresentation<MatchZoomProps> {
  return {
    component: MatchZoomPresentation,
    props,
  };
}
