import React, { useMemo } from 'react';
import { Easing, interpolate } from 'remotion';
import { evolvePath } from '@remotion/paths';
import rough from 'roughjs';

export type RoughAnnotationKind = 'ellipse' | 'box' | 'highlight' | 'underline';

function opsToSvgPath(ops: Array<{ op: string; data: number[] }>): string {
  const parts: string[] = [];
  for (const item of ops) {
    const d = item.data;
    if (item.op === 'move' && d.length >= 2) {
      parts.push(`M ${d[0].toFixed(1)} ${d[1].toFixed(1)}`);
    } else if (item.op === 'bcurveTo' && d.length >= 6) {
      parts.push(
        `C ${d[0].toFixed(1)} ${d[1].toFixed(1)}, ${d[2].toFixed(1)} ${d[3].toFixed(1)}, ${d[4].toFixed(1)} ${d[5].toFixed(1)}`,
      );
    } else if (item.op === 'lineTo' && d.length >= 2) {
      parts.push(`L ${d[0].toFixed(1)} ${d[1].toFixed(1)}`);
    }
  }
  return parts.join(' ');
}

export const RoughAnnotation: React.FC<{
  kind: RoughAnnotationKind;
  width: number;
  height: number;
  color: string;
  progress: number;
  strokeWidth?: number;
  seed?: number;
  style?: React.CSSProperties;
}> = ({
  kind,
  width,
  height,
  color,
  progress,
  strokeWidth = 4,
  seed = 42,
  style,
}) => {
  const paths = useMemo(() => {
    const gen = rough.generator({
      options: {
        seed,
        roughness: kind === 'highlight' ? 1.1 : 1.7,
        bowing: 1.4,
        strokeWidth,
        disableMultiStroke: kind === 'highlight',
      },
    });

    const drawable =
      kind === 'ellipse'
        ? gen.ellipse(width / 2, height / 2, Math.max(20, width - 14), Math.max(18, height - 14))
        : kind === 'box'
          ? gen.rectangle(6, 6, Math.max(16, width - 12), Math.max(16, height - 12))
          : kind === 'highlight'
            ? gen.line(8, height * 0.54, Math.max(20, width - 8), height * 0.52)
            : gen.line(8, height * 0.72, Math.max(20, width - 8), height * 0.68);

    const out: string[] = [];
    for (const s of drawable.sets) {
      if (s.type === 'path') {
        const p = opsToSvgPath(s.ops as Array<{ op: string; data: number[] }>);
        if (p) out.push(p);
      }
    }
    return out;
  }, [kind, width, height, strokeWidth, seed]);

  const clamped = interpolate(Math.max(0, Math.min(1, progress)), [0, 1], [0, 1], {
    easing: Easing.out(Easing.cubic),
  });

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ overflow: 'visible', pointerEvents: 'none', ...style }}
    >
      {paths.map((d, idx) => {
        const segShare = 1 / Math.max(paths.length, 1);
        const segProg = Math.max(0, Math.min(1, (clamped - idx * segShare * 0.55) / (1 - idx * segShare * 0.4)));
        const evolved = evolvePath(segProg, d);
        return (
          <path
            key={idx}
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={kind === 'highlight' ? Math.max(16, height * 0.55) : strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={kind === 'highlight' ? 0.28 : 0.96}
            strokeDasharray={evolved.strokeDasharray}
            strokeDashoffset={evolved.strokeDashoffset}
          />
        );
      })}
    </svg>
  );
};
