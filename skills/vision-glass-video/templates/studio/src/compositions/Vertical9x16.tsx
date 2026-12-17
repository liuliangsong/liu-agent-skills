import React from 'react';
import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { StoryboardData } from '../types/storyboard';
import { SpatialBackground } from '../components/SpatialBackground';
import { SubtitleBar } from '../components/SubtitleBar';
import { VISION_GLASS } from '../theme/visionGlass';
import { Master16x9 } from './Master16x9';

export const Vertical9x16: React.FC<{ data: StoryboardData }> = ({ data }) => {
  const stageWidth = 976;
  const stageHeight = 549;
  const scale = stageWidth / 1920;

  return (
    <AbsoluteFill style={{ fontFamily: VISION_GLASS.fonts.sans }}>
      <SpatialBackground />

      {data.meta.audioSrc && (
        <Audio
          src={
            data.meta.audioSrc.startsWith('http')
              ? data.meta.audioSrc
              : staticFile(data.meta.audioSrc)
          }
        />
      )}

      {/* Upper Safe Zone (top 22% with breathing margin above) */}
      <div
        style={{
          position: 'absolute',
          top: 235,
          left: 52,
          right: 72,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 14,
          zIndex: 20,
        }}
      >
        <div
          style={{
            padding: '7px 20px',
            borderRadius: VISION_GLASS.radii.pill,
            background: 'rgba(255,255,255,0.72)',
            border: VISION_GLASS.colors.specularRim,
            boxShadow: '0 8px 20px rgba(31,45,76,0.06)',
            fontSize: 22,
            fontWeight: 700,
            color: VISION_GLASS.colors.accentSapphire,
            letterSpacing: '0.04em',
          }}
        >
          {data.meta.episodeTag}
        </div>

        <div
          style={{
            fontSize: 64,
            fontWeight: 800,
            lineHeight: 1.18,
            color: VISION_GLASS.colors.inkPrimary,
            letterSpacing: '-0.01em',
          }}
        >
          {data.meta.verticalHookLine1}
        </div>

        <div
          style={{
            fontSize: 54,
            fontWeight: 800,
            lineHeight: 1.2,
            color: VISION_GLASS.colors.accentSapphire,
          }}
        >
          {data.meta.verticalHookLine2}
        </div>
      </div>

      {/* Centered 16:9 Liquid-Glass Stage Frame */}
      <div
        style={{
          position: 'absolute',
          top: 595,
          left: (1080 - stageWidth) / 2,
          width: stageWidth,
          height: stageHeight,
          borderRadius: VISION_GLASS.radii.stage,
          overflow: 'hidden',
          border: '2px solid rgba(255,255,255,0.95)',
          boxShadow: VISION_GLASS.colors.shadowSpatial,
          zIndex: 15,
        }}
      >
        <div
          style={{
            width: 1920,
            height: 1080,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          <Master16x9 data={{ ...data, meta: { ...data.meta, audioSrc: undefined } }} showSubtitle={false} compactChrome />
        </div>
      </div>

      {/* Subtitle Pill cleanly below 16:9 stage & above bottom 18% platform UI safe zone */}
      <div
        style={{
          position: 'absolute',
          top: 1205,
          left: 0,
          right: 0,
          zIndex: 30,
        }}
      >
        <SubtitleBar captions={data.captions} variant="vertical" />
      </div>
    </AbsoluteFill>
  );
};
