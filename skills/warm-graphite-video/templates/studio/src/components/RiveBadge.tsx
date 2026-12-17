import React from 'react';
import { RemotionRiveCanvas } from '@remotion/rive';
import { staticFile } from 'remotion';

export const RiveBadge: React.FC<{
  src: string;
  size?: number;
  artboard?: string;
  animation?: string;
  style?: React.CSSProperties;
}> = ({ src, size = 72, artboard, animation, style }) => {
  const resolved = src.startsWith('http') ? src : staticFile(src);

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
      <RemotionRiveCanvas
        src={resolved}
        artboard={artboard}
        animation={animation}
        style={{ width: size, height: size }}
      />
    </div>
  );
};
