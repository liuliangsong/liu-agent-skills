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
    config: { damping: 20, stiffness: 95, mass: 1 },
  });
  const s = interpolate(enter, [0, 1], [0.55, 1]);
  const rotY = frame * 0.018;
  const rotX = Math.sin(frame * 0.025) * 0.28 + 0.36;

  return (
    <group scale={[s, s, s]}>
      <ambientLight intensity={1.3} color="#FFFFFF" />
      <directionalLight position={[5, 7, 6]} intensity={2.2} color="#FFFFFF" />
      <pointLight position={[-4, 3, 4]} intensity={2.8} color={accentHex} />
      <pointLight position={[4, -4, 3]} intensity={2.0} color="#93C5FD" />

      {/* Optical Refractive Glass Octahedron/Icosahedron */}
      <mesh position={[2.8, 1.35, -0.7]} rotation={[rotX, rotY, 0.2]}>
        <icosahedronGeometry args={[1.18, 0]} />
        <meshPhysicalMaterial
          color="#DCEAFE"
          emissive={accentHex}
          emissiveIntensity={0.08}
          transmission={0.86}
          roughness={0.08}
          metalness={0.02}
          ior={1.48}
          thickness={1.4}
          clearcoat={1}
          clearcoatRoughness={0.06}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Optical Refractive Glass Torus Ring */}
      <mesh position={[-2.9, -1.25, -1.0]} rotation={[rotX * 0.8, -rotY * 1.15, 0.55]}>
        <torusGeometry args={[1.0, 0.24, 24, 56]} />
        <meshPhysicalMaterial
          color="#E0E7FF"
          emissive={accentHex}
          emissiveIntensity={0.1}
          transmission={0.82}
          roughness={0.1}
          ior={1.45}
          thickness={1.1}
          clearcoat={1}
          transparent
          opacity={0.88}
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
