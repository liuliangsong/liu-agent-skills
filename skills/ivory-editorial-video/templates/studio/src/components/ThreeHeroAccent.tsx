import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { useTheme } from '../theme/ThemeContext';

const SpatialMesh: React.FC<{ accentHex: string; frame: number; fps: number }> = ({
  accentHex,
  frame,
  fps,
}) => {
  const enter = spring({
    frame,
    fps,
    config: { damping: 24, stiffness: 90, mass: 1 },
  });
  const s = interpolate(enter, [0, 1], [0.6, 1]);
  const rotY = frame * 0.016;
  const rotX = Math.sin(frame * 0.025) * 0.25 + 0.35;

  return (
    <group scale={[s, s, s]}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 5]} intensity={1.2} />

      <mesh position={[2.9, 1.4, -0.9]} rotation={[rotX, rotY, 0.2]}>
        <icosahedronGeometry args={[1.25, 0]} />
        <meshStandardMaterial
          color={accentHex}
          wireframe
          transparent
          opacity={0.38}
        />
      </mesh>

      <mesh position={[-3.0, -1.25, -1.2]} rotation={[rotX * 0.8, -rotY * 1.2, 0.5]}>
        <torusGeometry args={[1.05, 0.22, 14, 36]} />
        <meshStandardMaterial
          color={accentHex}
          wireframe
          transparent
          opacity={0.34}
        />
      </mesh>
    </group>
  );
};

export const ThreeHeroAccent: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const theme = useTheme();

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 1 }}>
      <ThreeCanvas
        width={width}
        height={height}
        gl={{ alpha: true, antialias: true }}
        camera={{ fov: 45, position: [0, 0, 7] }}
        style={{ background: 'transparent' }}
      >
        <SpatialMesh accentHex={theme.accent} frame={frame} fps={fps} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
