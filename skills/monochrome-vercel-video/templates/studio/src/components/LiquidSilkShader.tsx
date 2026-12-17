import React, { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { useTheme } from '../theme/ThemeContext';

const VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;

uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform vec3 uColorD;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 st = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = vec2((st.x - 0.5) * aspect, st.y - 0.5) * 1.45;

  float t = uTime * 0.28;
  vec2 q = vec2(
    fbm(p + vec2(0.0, t * 0.65)),
    fbm(p + vec2(5.2, -t * 0.45))
  );
  vec2 r = vec2(
    fbm(p + 2.4 * q + vec2(1.7, 9.2) + t * 0.35),
    fbm(p + 2.4 * q + vec2(8.3, 2.8) - t * 0.28)
  );
  float f = fbm(p + 2.1 * r);

  float rib = smoothstep(0.18, 0.86, f);
  float crest = pow(clamp(length(q) * 0.72, 0.0, 1.0), 1.6);

  vec3 col = mix(uColorA, uColorB, rib);
  col = mix(col, uColorC, crest * 0.72);
  float pearlBand = smoothstep(0.35, 0.88, f + 0.16 * sin(st.x * 3.8 + st.y * 2.4 - t * 1.4));
  col = mix(col, uColorD, pearlBand * 0.24);

  // Airy specular highlight wave
  float sheen = smoothstep(0.62, 0.96, f + 0.12 * sin(st.y * 4.5 - t * 2.0));
  col += vec3(0.05, 0.06, 0.08) * sheen;

  gl_FragColor = vec4(col, 1.0);
}
`;

export const LiquidSilkShader: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const theme = useTheme();

  const uniforms = useMemo(() => {
    const colorA = theme.isDark ? '#0B1020' : '#F6F9FE';
    const colorB = theme.isDark ? '#141E3A' : '#DCEBFE';
    const colorC = theme.isDark ? '#1C294E' : '#EAE6FE';
    const colorD = theme.isDark ? '#1E1B4B' : '#FCE7F3';
    return {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(width, height) },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uColorC: { value: new THREE.Color(colorC) },
      uColorD: { value: new THREE.Color(colorD) },
    };
  }, [theme.isDark, width, height]);

  uniforms.uTime.value = frame / Math.max(fps, 1);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 0 }}>
      <ThreeCanvas
        width={width}
        height={height}
        gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0, 1], fov: 45 }}
      >
        <mesh frustumCulled={false}>
          <planeGeometry args={[2, 2]} />
          <shaderMaterial
            vertexShader={VERTEX_SHADER}
            fragmentShader={FRAGMENT_SHADER}
            uniforms={uniforms}
            depthTest={false}
            depthWrite={false}
          />
        </mesh>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
