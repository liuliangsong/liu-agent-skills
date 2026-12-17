import React from 'react';
import { AbsoluteFill } from 'remotion';
import { StoryboardData } from '../types/storyboard';
import { SpatialBackground } from '../components/SpatialBackground';
import { GlassPanel } from '../components/GlassPanel';
import { VISION_GLASS } from '../theme/visionGlass';

export const Cover3x4: React.FC<{ data: StoryboardData }> = ({ data }) => {
  return (
    <AbsoluteFill
      style={{
        fontFamily: VISION_GLASS.fonts.sans,
        padding: '110px 76px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <SpatialBackground />

      <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div
          style={{
            alignSelf: 'flex-start',
            padding: '12px 26px',
            borderRadius: VISION_GLASS.radii.pill,
            background: VISION_GLASS.colors.glassFillStrong,
            border: VISION_GLASS.colors.specularRim,
            boxShadow: VISION_GLASS.colors.shadowFloating,
            fontSize: 28,
            fontWeight: 700,
            color: VISION_GLASS.colors.accentSapphire,
          }}
        >
          {data.meta.episodeTag}
        </div>

        <div
          style={{
            fontSize: 88,
            fontWeight: 800,
            lineHeight: 1.15,
            color: VISION_GLASS.colors.inkPrimary,
          }}
        >
          {data.meta.verticalHookLine1}
        </div>

        <div
          style={{
            fontSize: 72,
            fontWeight: 800,
            lineHeight: 1.2,
            color: VISION_GLASS.colors.accentSapphire,
          }}
        >
          {data.meta.verticalHookLine2}
        </div>
      </div>

      <GlassPanel
        animate={false}
        strong
        highlighted
        tiltDeg={{ x: 2, y: -2 }}
        borderRadius={34}
        style={{
          padding: '48px 52px',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
          zIndex: 10,
        }}
      >
        <div style={{ fontSize: 32, fontWeight: 800, color: VISION_GLASS.colors.inkPrimary }}>
          本期核心拆解
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {data.chapters.slice(0, 3).map((ch) => (
            <div
              key={ch.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                padding: '18px 24px',
                borderRadius: 20,
                background: 'rgba(255,255,255,0.72)',
                border: '1px solid rgba(255,255,255,0.9)',
              }}
            >
              <span
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'rgba(37, 99, 235, 0.14)',
                  color: VISION_GLASS.colors.accentSapphire,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  fontWeight: 800,
                }}
              >
                {ch.number}
              </span>
              <span style={{ fontSize: 30, fontWeight: 700, color: VISION_GLASS.colors.inkPrimary }}>
                {ch.title}
              </span>
            </div>
          ))}
        </div>
      </GlassPanel>
    </AbsoluteFill>
  );
};
