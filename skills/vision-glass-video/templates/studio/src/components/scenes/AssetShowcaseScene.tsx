import React from 'react';
import { AbsoluteFill, Img, Video, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AssetShowcaseProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { GlassPanel } from '../GlassPanel';

export const AssetShowcaseScene: React.FC<AssetShowcaseProps> = ({
  windowTitle,
  assetSrc,
  mediaType = 'mockup',
  captionTag,
  focusBox,
  zoomScale = 1.08,
  mockupLines = [
    '00:01.20  原始口播：今天我们来聊聊怎么用AI...',
    '00:04.80  [已自动删除重说段落] 重复卡顿片段',
    '00:08.15  自动对齐字幕与液态玻璃场景动画',
  ],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const focusAnim = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: VISION_GLASS.spring.smooth,
  });

  const activeScale = focusBox ? interpolate(focusAnim, [0, 1], [1, zoomScale]) : 1;

  const renderMedia = () => {
    if (mediaType === 'image' && assetSrc) {
      return (
        <Img
          src={assetSrc.startsWith('http') ? assetSrc : staticFile(assetSrc)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      );
    }
    if (mediaType === 'video' && assetSrc) {
      return (
        <Video
          src={assetSrc.startsWith('http') ? assetSrc : staticFile(assetSrc)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      );
    }

    // Built-in VisionOS spatial glass timeline/UI mockup when no external screenshot is attached
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          padding: '34px 40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(155deg, rgba(255,255,255,0.75) 0%, rgba(235,242,255,0.58) 100%)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: VISION_GLASS.colors.inkPrimary }}>
            AI 音频时间轴 & 画面同步轨道
          </div>
          <div
            style={{
              fontFamily: VISION_GLASS.fonts.mono,
              fontSize: 18,
              color: VISION_GLASS.colors.accentSapphire,
              fontWeight: 700,
            }}
          >
            00:00:24 / 00:01:30
          </div>
        </div>

        {/* Clean spatial waveform bars */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, height: 84, padding: '0 8px' }}>
          {Array.from({ length: 44 }).map((_, i) => {
            const h = 18 + Math.abs(Math.sin(i * 0.65)) * 56;
            const isHighlighted = i >= 14 && i <= 29;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: h,
                  borderRadius: 99,
                  background: isHighlighted
                    ? VISION_GLASS.colors.accentSapphire
                    : 'rgba(82, 91, 112, 0.25)',
                }}
              />
            );
          })}
        </div>

        {/* Structured caption rows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {mockupLines.map((line, i) => {
            const isFocusedRow = i === 2;
            return (
              <div
                key={i}
                style={{
                  padding: '14px 20px',
                  borderRadius: 14,
                  background: isFocusedRow ? 'rgba(37, 99, 235, 0.12)' : 'rgba(255,255,255,0.68)',
                  border: isFocusedRow
                    ? `1.5px solid ${VISION_GLASS.colors.accentBorder}`
                    : '1px solid rgba(255,255,255,0.9)',
                  fontSize: 21,
                  fontWeight: isFocusedRow ? 700 : 500,
                  color: isFocusedRow
                    ? VISION_GLASS.colors.accentSapphire
                    : VISION_GLASS.colors.inkPrimary,
                }}
              >
                {line}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: '92px 110px 132px',
        fontFamily: VISION_GLASS.fonts.sans,
      }}
    >
      <GlassPanel
        strong
        tiltDeg={{ x: 1.8, y: -2.2 }}
        borderRadius={30}
        style={{
          width: 1420,
          height: 760,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Minimal macOS / VisionOS window header */}
        <div
          style={{
            height: 58,
            padding: '0 26px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255,255,255,0.75)',
            background: 'rgba(255,255,255,0.52)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 13, height: 13, borderRadius: '50%', background: '#FF5F57' }} />
            <span style={{ width: 13, height: 13, borderRadius: '50%', background: '#FEBC2E' }} />
            <span style={{ width: 13, height: 13, borderRadius: '50%', background: '#28C840' }} />
            <span
              style={{
                marginLeft: 14,
                fontSize: 20,
                fontWeight: 700,
                color: VISION_GLASS.colors.inkPrimary,
              }}
            >
              {windowTitle}
            </span>
          </div>

          {captionTag && (
            <div
              style={{
                padding: '6px 16px',
                borderRadius: VISION_GLASS.radii.pill,
                background: 'rgba(37, 99, 235, 0.12)',
                color: VISION_GLASS.colors.accentSapphire,
                fontSize: 17,
                fontWeight: 700,
              }}
            >
              {captionTag}
            </div>
          )}
        </div>

        {/* Media stage with optional spotlight focus box */}
        <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
          <div
            style={{
              width: '100%',
              height: '100%',
              transform: `scale(${activeScale})`,
              transformOrigin: focusBox
                ? `${focusBox.xPct + focusBox.wPct / 2}% ${focusBox.yPct + focusBox.hPct / 2}%`
                : 'center center',
            }}
          >
            {renderMedia()}
          </div>

          {focusBox && (
            <>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: VISION_GLASS.colors.dimMask,
                  opacity: interpolate(focusAnim, [0, 1], [0, 0.45]),
                  pointerEvents: 'none',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: `${focusBox.xPct}%`,
                  top: `${focusBox.yPct}%`,
                  width: `${focusBox.wPct}%`,
                  height: `${focusBox.hPct}%`,
                  borderRadius: 18,
                  border: `2.5px solid ${VISION_GLASS.colors.accentSapphire}`,
                  boxShadow: `0 0 0 9999px rgba(18, 24, 38, ${interpolate(focusAnim, [0, 1], [0, 0.28])}), 0 0 36px ${VISION_GLASS.colors.accentGlow}`,
                  opacity: interpolate(focusAnim, [0, 1], [0, 1]),
                  pointerEvents: 'none',
                }}
              >
                {focusBox.label && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -42,
                      left: 0,
                      padding: '6px 16px',
                      borderRadius: VISION_GLASS.radii.pill,
                      background: VISION_GLASS.colors.accentSapphire,
                      color: '#FFFFFF',
                      fontSize: 18,
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      boxShadow: '0 8px 20px rgba(37, 99, 235, 0.32)',
                    }}
                  >
                    {focusBox.label}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </GlassPanel>
    </AbsoluteFill>
  );
};
