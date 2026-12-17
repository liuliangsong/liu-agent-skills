import React from 'react';
import { AbsoluteFill, Easing, Img, Video, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AssetShowcaseProps, FocusCue } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { cueSecToFrame, useCueFrame, useSceneTiming } from '../SceneTimingContext';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';
import { RoughAnnotation } from '../RoughAnnotation';

const FOCUS_SWITCH_FRAMES = 14;

export const AssetShowcaseScene: React.FC<AssetShowcaseProps> = ({
  windowTitle,
  assetSrc,
  mediaType = 'mockup',
  captionTag,
  focusBox,
  focusCues,
  focusTriggerSec,
  highlightRowIndex,
  zoomScale = 1.08,
  mockupLines = [
    '00:01.20  原始口播：今天我们来聊聊怎么用AI...',
    '00:04.80  [已自动删除重说段落] 重复卡顿片段',
    '00:08.15  自动对齐字幕与固定风格场景动画',
  ],
  lineTriggerSecs,
  mockupHeader = 'AI 音频时间轴 & 画面同步轨道',
  mockupStatus = '00:00:24 / 00:01:30',
  mockupStyle = 'timeline',
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const theme = useTheme();
  const { startSec } = useSceneTiming();
  const isPortrait = height > width;

  const winWidth = isPortrait ? 980 : 1420;
  const winHeight = isPortrait ? 860 : 760;
  const mediaHeight = winHeight - 58;

  const rowDelay = Math.max(8, Math.min(18, Math.floor((durationInFrames * 0.36) / Math.max(mockupLines.length, 1))));
  const rowFrames = mockupLines.map((_, i) => cueSecToFrame(lineTriggerSecs?.[i], startSec, fps, 4 + i * rowDelay));
  const cardsFocusFrame = useCueFrame(focusTriggerSec, 28);

  const sortedCues = React.useMemo(
    () => (focusCues && focusCues.length > 0 ? [...focusCues].sort((a, b) => a.atSec - b.atSec) : []),
    [focusCues],
  );
  const cueSwitchFrames = sortedCues.map((c) => Math.max(0, Math.round((c.atSec - startSec) * fps)));

  let resolvedBox: (FocusCue | undefined) = focusBox ? { ...focusBox, atSec: startSec, zoomScale } : undefined;
  let activeZoom = zoomScale;
  let focusOpacity = 0;
  let activeCueAge = 999;

  if (sortedCues.length > 0) {
    const firstFrame = cueSwitchFrames[0];
    if (frame >= firstFrame) {
      focusOpacity = interpolate(frame, [firstFrame, firstFrame + 10], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      let box = { ...sortedCues[0] };
      let zScale = sortedCues[0].zoomScale ?? zoomScale;
      if (isPortrait) zScale = Math.max(zScale, 1.38);
      activeCueAge = frame - firstFrame;

      for (let i = 1; i < sortedCues.length; i++) {
        const sf = cueSwitchFrames[i];
        const target = sortedCues[i];
        if (frame >= sf) {
          activeCueAge = frame - sf;
          const p = interpolate(frame, [sf, sf + FOCUS_SWITCH_FRAMES], [0, 1], {
            easing: Easing.inOut(Easing.cubic),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          box = {
            ...target,
            xPct: interpolate(p, [0, 1], [box.xPct, target.xPct]),
            yPct: interpolate(p, [0, 1], [box.yPct, target.yPct]),
            wPct: interpolate(p, [0, 1], [box.wPct, target.wPct]),
            hPct: interpolate(p, [0, 1], [box.hPct, target.hPct]),
            label: p >= 0.45 ? target.label : box.label,
          };
          const tz = isPortrait ? Math.max(target.zoomScale ?? zoomScale, 1.42) : (target.zoomScale ?? zoomScale);
          zScale = interpolate(p, [0, 1], [zScale, tz]);
        }
      }
      resolvedBox = box;
      activeZoom = interpolate(focusOpacity, [0, 1], [1, zScale]);
    } else {
      resolvedBox = undefined;
      activeZoom = 1;
    }
  } else if (focusBox) {
    const focusAnim = spring({
      frame: Math.max(0, frame - 14),
      fps,
      config: VISION_GLASS.spring.smooth,
    });
    focusOpacity = focusAnim;
    activeZoom = mockupStyle !== 'cards' ? interpolate(focusAnim, [0, 1], [1, zoomScale]) : 1;
  }

  // Fit 16:9 source cleanly inside portrait container without cropping sides until zoomed
  const innerMediaWidth = isPortrait && (mediaType === 'image' || mediaType === 'video') ? winWidth : winWidth;

  const targetIdx =
    highlightRowIndex !== undefined
      ? highlightRowIndex
      : focusBox && focusBox.yPct < 40
        ? 0
        : mockupLines.length - 1;
  const targetRowY = 185 + targetIdx * 112;
  const cursorEnterStart = Math.max(6, cardsFocusFrame - 14);
  const cursorX = interpolate(frame, [cursorEnterStart, cardsFocusFrame], [900, 740], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cursorY = interpolate(frame, [cursorEnterStart, cardsFocusFrame], [580, targetRowY], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const pointerXPct = resolvedBox ? resolvedBox.xPct + resolvedBox.wPct * 0.62 : 50;
  const pointerYPct = resolvedBox ? resolvedBox.yPct + resolvedBox.hPct * 0.56 : 50;
  const rippleProgress =
    resolvedBox?.clickRipple && activeCueAge >= 4 && activeCueAge <= 22
      ? interpolate(activeCueAge, [4, 22], [0.25, 1.55], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 0;

  const renderMedia = () => {
    if (mediaType === 'image' && assetSrc) {
      return (
        <Img
          src={assetSrc.startsWith('http') ? assetSrc : staticFile(assetSrc)}
          style={{ width: '100%', height: '100%', objectFit: isPortrait ? 'contain' : 'cover', background: '#EEF2F9' }}
        />
      );
    }
    if (mediaType === 'video' && assetSrc) {
      return (
        <Video
          muted
          src={assetSrc.startsWith('http') ? assetSrc : staticFile(assetSrc)}
          style={{ width: '100%', height: '100%', objectFit: isPortrait ? 'contain' : 'cover', background: '#F8FAFC' }}
        />
      );
    }

    if (mockupStyle === 'cards') {
      return (
        <div
          style={{
            width: '100%',
            height: '100%',
            padding: isPortrait ? '32px 30px' : '38px 46px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: theme.cardFill,
            position: 'relative',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: isPortrait ? 28 : 30, fontWeight: 800, color: theme.inkPrimary }}>
              {mockupHeader}
            </div>
            <div
              style={{
                padding: '8px 20px',
                borderRadius: VISION_GLASS.radii.pill,
                background: theme.accentSoft,
                border: `1px solid ${theme.accentBorder}`,
                color: theme.accent,
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              {mockupStatus}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, flex: 1, justifyContent: 'center' }}>
            {mockupLines.map((line, i) => {
              const rowEnter = spring({
                frame: Math.max(0, frame - rowFrames[i]),
                fps,
                config: VISION_GLASS.spring.snappy,
              });
              const highlightAll = Boolean(focusBox && focusBox.hPct >= 50);
              const highlightFirst = Boolean(focusBox && focusBox.hPct < 50 && focusBox.yPct < 40 && i === 0);
              const highlightLast = Boolean(focusBox && focusBox.hPct < 50 && focusBox.yPct >= 40 && i === mockupLines.length - 1);
              const focusActive = frame >= cardsFocusFrame;
              const isHighlighted =
                focusActive &&
                (highlightRowIndex !== undefined ? i === highlightRowIndex : highlightAll || highlightFirst || highlightLast);
              const showBadge =
                isHighlighted &&
                Boolean(focusBox?.label) &&
                (highlightRowIndex !== undefined || !highlightAll || i === 0);
              const isDimmed = Boolean(focusBox) && focusActive && !isHighlighted;
              return (
                <div
                  key={i}
                  style={{
                    position: 'relative',
                    padding: '24px 28px',
                    borderRadius: 20,
                    background: isHighlighted
                      ? theme.isDark
                        ? theme.accentSoft
                        : 'rgba(239, 245, 255, 0.92)'
                      : theme.cardSubtleSurface,
                    border: isHighlighted ? `2px solid ${theme.accent}` : theme.border,
                    boxShadow: isHighlighted ? `0 12px 32px ${theme.accentGlow}` : 'none',
                    opacity: interpolate(rowEnter, [0, 1], [0, isDimmed ? 0.55 : 1]),
                    transform: `translateY(${interpolate(rowEnter, [0, 1], [20, 0])}px)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 18,
                    fontSize: isPortrait ? 25 : 26,
                    fontWeight: isHighlighted ? 700 : 600,
                    color: isHighlighted ? theme.accent : theme.inkPrimary,
                    lineHeight: 1.4,
                  }}
                >
                  <span>{line}</span>
                  {showBadge && focusBox?.label && (
                    <span
                      style={{
                        flexShrink: 0,
                        padding: '6px 16px',
                        borderRadius: VISION_GLASS.radii.pill,
                        background: theme.accent,
                        color: theme.isDark ? '#0B0C10' : '#FFFFFF',
                        fontSize: 18,
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        boxShadow: `0 6px 18px ${theme.accentGlow}`,
                      }}
                    >
                      {focusBox.label}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {focusBox && frame >= cursorEnterStart && (
            <svg
              width="40"
              height="40"
              viewBox="0 0 24 24"
              style={{
                position: 'absolute',
                left: cursorX,
                top: cursorY,
                filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.28))',
                pointerEvents: 'none',
              }}
            >
              <path
                d="M4 2 L4 19 L8.8 14.8 L12.2 21 L14.8 19.7 L11.4 13.5 L18 13.5 Z"
                fill="#FFFFFF"
                stroke="#1A1D26"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>
      );
    }

    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          padding: '34px 40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: theme.cardFill,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: theme.inkPrimary }}>{mockupHeader}</div>
          <div style={{ fontFamily: VISION_GLASS.fonts.mono, fontSize: 18, color: theme.accent, fontWeight: 700 }}>
            {mockupStatus}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {mockupLines.map((line, i) => (
            <div
              key={i}
              style={{
                padding: '14px 20px',
                borderRadius: 14,
                background: i === (highlightRowIndex ?? 2) ? theme.accentSoft : theme.cardSubtleSurface,
                border: i === (highlightRowIndex ?? 2) ? `1.5px solid ${theme.accentBorder}` : theme.border,
                fontSize: 21,
                fontWeight: i === (highlightRowIndex ?? 2) ? 700 : 500,
                color: i === (highlightRowIndex ?? 2) ? theme.accent : theme.inkPrimary,
              }}
            >
              {line}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // In portrait, wrap 16:9 media in an exact 16:9 box centered vertically inside the 980x802 container
  // so percentage focusBox coordinates ALWAYS hit the exact pixels of the source screenshot/video!
  const aspectStageHeight = isPortrait && (mediaType === 'image' || mediaType === 'video')
    ? Math.round((winWidth * 9) / 16)
    : mediaHeight;

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: isPortrait ? '190px 44px 510px' : '92px 110px 132px',
        fontFamily: VISION_GLASS.fonts.sans,
      }}
    >
      {mockupStyle === 'cards' &&
        rowFrames.map((rf, i) => (
          <SfxAudio key={`row-${i}`} name="pop.wav" fromFrame={rf} durationFrames={8} volume={0.18} />
        ))}
      {mockupStyle === 'cards' && focusBox && (
        <SfxAudio name="click.wav" fromFrame={cardsFocusFrame} durationFrames={8} volume={0.25} />
      )}
      {cueSwitchFrames.map((cf, idx) => (
        <SfxAudio key={`fc-${idx}`} name="click.wav" fromFrame={cf} durationFrames={8} volume={0.24} />
      ))}

      <GlassPanel
        strong
        highlighted
        tiltDeg={isPortrait ? undefined : { x: 1.8, y: -2.2 }}
        borderRadius={theme.panelRadius + 6}
        style={{
          width: winWidth,
          height: isPortrait ? aspectStageHeight + 66 : winHeight,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            height: 66,
            padding: '0 26px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: theme.border,
            background: theme.cardSubtleSurface,
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 13, height: 13, borderRadius: '50%', background: '#FF5F57' }} />
            <span style={{ width: 13, height: 13, borderRadius: '50%', background: '#FEBC2E' }} />
            <span style={{ width: 13, height: 13, borderRadius: '50%', background: '#28C840' }} />
            <span
              style={{
                marginLeft: 12,
                fontSize: isPortrait ? 22 : 20,
                fontWeight: 800,
                color: theme.inkPrimary,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: isPortrait ? 560 : 900,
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
                background: theme.accentSoft,
                color: theme.accent,
                fontSize: isPortrait ? 18 : 17,
                fontWeight: 800,
                whiteSpace: 'nowrap',
              }}
            >
              {captionTag}
            </div>
          )}
        </div>

        <div style={{ position: 'relative', width: innerMediaWidth, height: aspectStageHeight, overflow: 'hidden' }}>
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              transform: `scale(${activeZoom})`,
              transformOrigin: resolvedBox
                ? `${resolvedBox.xPct + resolvedBox.wPct / 2}% ${resolvedBox.yPct + resolvedBox.hPct / 2}%`
                : 'center center',
            }}
          >
            {renderMedia()}

            {resolvedBox && mockupStyle !== 'cards' && focusOpacity > 0.01 && (
              <>
                <div
                  style={{
                    position: 'absolute',
                    left: `${resolvedBox.xPct}%`,
                    top: `${resolvedBox.yPct}%`,
                    width: `${resolvedBox.wPct}%`,
                    height: `${resolvedBox.hPct}%`,
                    borderRadius: 16,
                    border: resolvedBox.roughOutline ? '2px dashed transparent' : `3px solid ${theme.accent}`,
                    boxShadow: `0 0 0 9999px rgba(15, 22, 38, ${(0.36 * focusOpacity).toFixed(3)}), 0 0 32px ${theme.accentGlow}`,
                    opacity: focusOpacity,
                    pointerEvents: 'none',
                  }}
                >
                  {resolvedBox.roughOutline && (
                    <RoughAnnotation
                      kind="box"
                      width={Math.max(100, Math.round((resolvedBox.wPct / 100) * innerMediaWidth))}
                      height={Math.max(48, Math.round((resolvedBox.hPct / 100) * aspectStageHeight))}
                      color={theme.accent}
                      progress={Math.min(1, activeCueAge / 14)}
                      strokeWidth={4}
                      seed={31}
                      style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}
                    />
                  )}
                  {resolvedBox.label && (
                    <div
                      style={{
                        position: 'absolute',
                        top: resolvedBox.yPct > 65 ? -44 : 'calc(100% + 10px)',
                        left: 0,
                        padding: '6px 18px',
                        borderRadius: VISION_GLASS.radii.pill,
                        background: theme.accent,
                        color: theme.isDark ? '#0B0C10' : '#FFFFFF',
                        fontSize: isPortrait ? 19 : 18,
                        fontWeight: 800,
                        whiteSpace: 'nowrap',
                        boxShadow: `0 8px 20px ${theme.accentGlow}`,
                      }}
                    >
                      {resolvedBox.label}
                    </div>
                  )}
                </div>

                {rippleProgress > 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: `${pointerXPct}%`,
                      top: `${pointerYPct}%`,
                      width: 64,
                      height: 64,
                      marginLeft: -32,
                      marginTop: -32,
                      borderRadius: '50%',
                      border: `3.5px solid ${theme.accent}`,
                      transform: `scale(${rippleProgress})`,
                      opacity: Math.max(0, 1.55 - rippleProgress),
                      pointerEvents: 'none',
                    }}
                  />
                )}
                {sortedCues.length > 0 && (
                  <svg
                    width="34"
                    height="34"
                    viewBox="0 0 24 24"
                    style={{
                      position: 'absolute',
                      left: `${pointerXPct}%`,
                      top: `${pointerYPct}%`,
                      filter: 'drop-shadow(0 5px 10px rgba(0,0,0,0.3))',
                      pointerEvents: 'none',
                    }}
                  >
                    <path
                      d="M4 2 L4 19 L8.8 14.8 L12.2 21 L14.8 19.7 L11.4 13.5 L18 13.5 Z"
                      fill="#FFFFFF"
                      stroke="#1A1D26"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </>
            )}
          </div>
        </div>
      </GlassPanel>
    </AbsoluteFill>
  );
};
