import React, { useEffect, useMemo, useState } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';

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

uniform sampler2D uImage;
uniform sampler2D uDepth;
uniform vec2 uOffset;
uniform vec2 uCoverScale;
uniform float uZoom;

void main() {
  // Center-crop cover mapping matching 1080x1920 or 1920x1080 frame
  vec2 centered = (vUv - 0.5) * uCoverScale / uZoom + 0.5;
  vec2 safeUv = clamp(centered, 0.002, 0.998);

  float depth = texture2D(uDepth, safeUv).r;
  vec2 disp = (depth - 0.5) * uOffset;
  vec2 parallaxUv = clamp(safeUv - disp, 0.002, 0.998);

  gl_FragColor = texture2D(uImage, parallaxUv);
}
`;

export const DepthParallaxPlate: React.FC<{
  imageSrc: string;
  depthMapSrc: string;
  parallaxStrength?: number;
  kenBurns?: 'zoom-in' | 'zoom-out' | 'pan-up';
}> = ({
  imageSrc,
  depthMapSrc,
  parallaxStrength = 0.032,
  kenBurns = 'zoom-in',
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();

  const resolvedImg = imageSrc.startsWith('http') ? imageSrc : staticFile(imageSrc);
  const resolvedDepth = depthMapSrc.startsWith('http') ? depthMapSrc : staticFile(depthMapSrc);

  const [handle] = useState(() => delayRender(`Loading 2.5D textures: ${imageSrc}`));
  const [textures, setTextures] = useState<{
    img: THREE.Texture;
    depth: THREE.Texture;
    imgAspect: number;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    Promise.all([loader.loadAsync(resolvedImg), loader.loadAsync(resolvedDepth)])
      .then(([imgTex, depthTex]) => {
        if (cancelled) return;
        imgTex.colorSpace = THREE.SRGBColorSpace;
        imgTex.minFilter = THREE.LinearFilter;
        imgTex.magFilter = THREE.LinearFilter;
        depthTex.minFilter = THREE.LinearFilter;
        depthTex.magFilter = THREE.LinearFilter;
        const iw = (imgTex.image as { width?: number })?.width || width;
        const ih = (imgTex.image as { height?: number })?.height || height;
        setTextures({ img: imgTex, depth: depthTex, imgAspect: iw / Math.max(ih, 1) });
        continueRender(handle);
      })
      .catch(() => {
        if (!cancelled) continueRender(handle);
      });

    return () => {
      cancelled = true;
    };
  }, [resolvedImg, resolvedDepth, handle, width, height]);

  const uniforms = useMemo(
    () => ({
      uImage: { value: null as THREE.Texture | null },
      uDepth: { value: null as THREE.Texture | null },
      uOffset: { value: new THREE.Vector2(0, 0) },
      uCoverScale: { value: new THREE.Vector2(1, 1) },
      uZoom: { value: 1.05 },
    }),
    [],
  );

  if (!textures) {
    return <AbsoluteFill />;
  }

  const canvasAspect = width / Math.max(height, 1);
  const imgAspect = textures.imgAspect;
  // Cover crop: fit image to cover canvas without stretching
  const scaleX = canvasAspect < imgAspect ? canvasAspect / imgAspect : 1;
  const scaleY = canvasAspect > imgAspect ? imgAspect / canvasAspect : 1;

  const t = frame / Math.max(durationInFrames, 1);
  const orbitX = Math.sin(t * Math.PI * 1.6) * parallaxStrength;
  const orbitY =
    kenBurns === 'pan-up'
      ? interpolate(t, [0, 1], [-parallaxStrength * 0.6, parallaxStrength * 0.6])
      : Math.cos(t * Math.PI * 1.4) * parallaxStrength * 0.7;
  const zoom =
    kenBurns === 'zoom-out'
      ? interpolate(t, [0, 1], [1.14, 1.04])
      : interpolate(t, [0, 1], [1.04, 1.15]);

  uniforms.uImage.value = textures.img;
  uniforms.uDepth.value = textures.depth;
  uniforms.uOffset.value.set(orbitX, orbitY);
  uniforms.uCoverScale.value.set(scaleX, scaleY);
  uniforms.uZoom.value = zoom;

  return (
    <AbsoluteFill>
      <ThreeCanvas
        width={width}
        height={height}
        gl={{ antialias: true, alpha: false }}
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
