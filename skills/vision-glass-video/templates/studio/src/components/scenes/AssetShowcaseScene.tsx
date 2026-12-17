import React from 'react';
import { AbsoluteFill, Easing, Img, Video, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { evolvePath } from '@remotion/paths';
import { AssetShowcaseProps, FocusCue } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { cueSecToFrame, useCueFrame, useSceneTiming } from '../SceneTimingContext';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';
import { RoughAnnotation } from '../RoughAnnotation';

const FOCUS_SWITCH_FRAMES = 16;

function renderPointerSvg(scale = 1, opacity = 1) {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 24 24"
      style={{
        transform: `scale(${scale})`,
        opacity,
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
  );
}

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
  const mediaHeight = winHeight - 66;
  const aspectStageHeight =
    isPortrait && (mediaType === 'image' || mediaType === 'video')
      ? Math.round((winWidth * 9) / 16)
      : mediaHeight;

  const rowDelay = Math.max(8, Math.min(18, Math.floor((durationInFrames * 0.36) / Math.max(mockupLines.length, 1))));
  const rowFrames = mockupLines.map((_, i) => cueSecToFrame(lineTriggerSecs?.[i], startSec, fps, 4 + i * rowDelay));
  const cardsFocusFrame = useCueFrame(focusTriggerSec, 28);

  const sortedCues = React.useMemo(
    () => (focusCues && focusCues.length > 0 ? [...focusCues].sort((a, b) => a.atSec - b.atSec) : []),
    [focusCues],
  );
  const cueSwitchFrames = sortedCues.map((c) => Math.max(0, Math.round((c.atSec - startSec) * fps)));

  let resolvedBox: (FocusCue | undefined) = focusBox ? { ...focusBox, atSec: startSec, zoomScale } : undefined;
  let activeZoom = 1;
  let focusOpacity = 0;
  let activeCueAge = 999;

  // Bezier arc cursor coordinates in percentage
  let cursorX = 50;
  let cursorY = 50;
  let prevCursorX = 50;
  let prevCursorY = 50;

  if (sortedCues.length > 0) {
    const firstFrame = cueSwitchFrames[0];
    if (frame >= firstFrame) {
      focusOpacity = interpolate(frame, [firstFrame, firstFrame + 10], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      let box = { ...sortedCues[0] };
      let zScale = isPortrait ? 1.14 : Math.min(1.14, sortedCues[0].zoomScale ?? zoomScale);
      activeCueAge = frame - firstFrame;
      cursorX = box.xPct + box.wPct * 0.6;
      cursorY = box.yPct + box.hPct * 0.56;
      prevCursorX = cursorX;
      prevCursorY = cursorY;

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
          const pTrail = interpolate(Math.max(0, frame - 2), [sf, sf + FOCUS_SWITCH_FRAMES], [0, 1], {
            easing: Easing.inOut(Easing.cubic),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          const sx = box.xPct + box.wPct * 0.6;
          const sy = box.yPct + box.hPct * 0.56;
          const ex = target.xPct + target.wPct * 0.6;
          const ey = target.yPct + target.hPct * 0.56;
          const ctrlX = (sx + ex) / 2 + 8;
          const ctrlY = Math.min(sy, ey) - 12;

          // Quadratic Bezier evaluation
          const bx = (tVal: number) => (1 - tVal) ** 2 * sx + 2 * (1 - tVal) * tVal * ctrlX + tVal ** 2 * ex;
          const by = (tVal: number) => (1 - tVal) ** 2 * sy + 2 * (1 - tVal) * tVal * ctrlY + tVal ** 2 * ey;

          cursorX = bx(p);
          cursorY = by(p);
          prevCursorX = bx(pTrail);
          prevCursorY = by(pTrail);

          box = {
            ...target,
            xPct: interpolate(p, [0, 1], [box.xPct, target.xPct]),
            yPct: interpolate(p, [0, 1], [box.yPct, target.yPct]),
            wPct: interpolate(p, [0, 1], [box.wPct, target.wPct]),
            hPct: interpolate(p, [0, 1], [box.hPct, target.hPct]),
            label: p >= 0.45 ? target.label : box.label,
          };
          const tz = isPortrait ? 1.16 : Math.min(1.16, target.zoomScale ?? zoomScale);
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

  // Dynamic 3D window perspective tilt tracking active focus position
  const focusCenterX = resolvedBox ? resolvedBox.xPct + resolvedBox.wPct / 2 : 50;
  const focusCenterY = resolvedBox ? resolvedBox.yPct + resolvedBox.hPct / 2 : 50;
  const dynTiltY = ((50 - focusCenterX) / 50) * (isPortrait ? 3.2 : 3.5);
  const dynTiltX = ((focusCenterY - 50) / 50) * (isPortrait ? 2.2 : 2.0);

  const pointerScale =
    activeCueAge >= 12 && activeCueAge <= 20
      ? interpolate(activeCueAge, [12, 15, 20], [1, 0.82, 1])
      : 1;
  const rippleProgress =
    resolvedBox?.clickRipple && activeCueAge >= 12 && activeCueAge <= 30
      ? interpolate(activeCueAge, [12, 30], [0.25, 1.55], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 0;

  const targetIdx =
    highlightRowIndex !== undefined
      ? highlightRowIndex
      : focusBox && focusBox.yPct < 40
        ? 0
        : mockupLines.length - 1;
  const targetRowY = 185 + targetIdx * 112;
  const cursorEnterStart = Math.max(6, cardsFocusFrame - 14);
  const cardCursorX = interpolate(frame, [cursorEnterStart, cardsFocusFrame], [900, 740], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cardCursorY = interpolate(frame, [cursorEnterStart, cardsFocusFrame], [580, targetRowY], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const renderMedia = () => {
    if (mediaType === 'image' && assetSrc) {
      return (
        <Img
          src={assetSrc.startsWith('http') ? assetSrc : staticFile(assetSrc)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: isPortrait ? 'contain' : 'cover',
            background: '#EEF2F9',
            filter: 'contrast(1.06) saturate(1.10) brightness(1.03)',
          }}
        />
      );
    }
    if (mediaType === 'video' && assetSrc) {
      return (
        <Video
          muted
          src={assetSrc.startsWith('http') ? assetSrc : staticFile(assetSrc)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: isPortrait ? 'contain' : 'cover',
            background: '#F8FAFC',
            filter: 'contrast(1.06) saturate(1.10) brightness(1.03)',
          }}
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
                    background: isHighlighted ? 'rgba(239, 245, 255, 0.94)' : theme.cardSubtleSurface,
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
                        color: '#FFFFFF',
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
            <div style={{ position: 'absolute', left: cardCursorX, top: cardCursorY }}>
              {renderPointerSvg()}
            </div>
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

  // P1: 3D Pop-out Loupe Magnifier geometry
  const showLoupe =
    Boolean(resolvedBox) &&
    resolvedBox?.loupe !== false &&
    (mediaType === 'image' || mediaType === 'video') &&
    Boolean(assetSrc) &&
    focusOpacity > 0.05;
  const loupeW = isPortrait ? 560 : 540;
  const loupeH = isPortrait ? 200 : 190;
  const loupeZoom = resolvedBox?.loupeZoom ?? 2.05;
  const targetPxX = ((focusCenterX) / 100) * winWidth;
  const targetPxY = ((focusCenterY) / 100) * aspectStageHeight;
  const loupeBelow = focusCenterY < 56;
  const loupePop = spring({
    frame: Math.max(0, activeCueAge - 4),
    fps,
    config: VISION_GLASS.spring.snappy,
  });

  const connectorD = loupeBelow ? 'M 20 8 Q 42 54 120 72' : 'M 20 72 Q 42 26 120 8';
  const connectorEvolve = evolvePath(Math.min(1, Math.max(0, activeCueAge - 4) / 12), connectorD);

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
        <SfxAudio key={`fc-${idx}`} name="click.wav" fromFrame={cf + 10} durationFrames={8} volume={0.24} />
      ))}

      <div style={{ position: 'relative' }}>
        <GlassPanel
          strong
          highlighted
          tiltDeg={{ x: dynTiltX, y: dynTiltY }}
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

          <div style={{ position: 'relative', width: winWidth, height: aspectStageHeight, overflow: 'hidden' }}>
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                transform: `scale(${activeZoom})`,
                transformOrigin: resolvedBox ? `${focusCenterX}% ${focusCenterY}%` : 'center center',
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
                      borderRadius: 14,
                      border: resolvedBox.roughOutline ? '2px dashed transparent' : `3px solid ${theme.accent}`,
                      boxShadow: `0 0 0 9999px rgba(15, 22, 38, ${(0.28 * focusOpacity).toFixed(3)}), 0 0 28px ${theme.accentGlow}`,
                      opacity: focusOpacity,
                      pointerEvents: 'none',
                    }}
                  >
                    {resolvedBox.roughOutline && (
                      <RoughAnnotation
                        kind="box"
                        width={Math.max(100, Math.round((resolvedBox.wPct / 100) * winWidth))}
                        height={Math.max(48, Math.round((resolvedBox.hPct / 100) * aspectStageHeight))}
                        color={theme.accent}
                        progress={Math.min(1, activeCueAge / 14)}
                        strokeWidth={4}
                        seed={31}
                        style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}
                      />
                    )}
                    {resolvedBox.label && !showLoupe && (
                      <div
                        style={{
                          position: 'absolute',
                          top: resolvedBox.yPct > 65 ? -44 : 'calc(100% + 10px)',
                          left: 0,
                          padding: '6px 18px',
                          borderRadius: VISION_GLASS.radii.pill,
                          background: theme.accent,
                          color: '#FFFFFF',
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
                        left: `${cursorX}%`,
                        top: `${cursorY}%`,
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
                    <>
                      {/* Ghost cursor trail during Bezier glide */}
                      {(Math.abs(cursorX - prevCursorX) > 0.3 || Math.abs(cursorY - prevCursorY) > 0.3) && (
                        <div style={{ position: 'absolute', left: `${prevCursorX}%`, top: `${prevCursorY}%` }}>
                          {renderPointerSvg(pointerScale * 0.92, 0.35)}
                        </div>
                      )}
                      <div style={{ position: 'absolute', left: `${cursorX}%`, top: `${cursorY}%` }}>
                        {renderPointerSvg(pointerScale, 1)}
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </GlassPanel>

        {/* P1 Screen-Studio 3D Pop-Out Magnifier Loupe + Curved SVG Callout Connector */}
        {showLoupe && resolvedBox && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: loupeBelow ? 'auto' : -88,
              bottom: loupeBelow ? -112 : 'auto',
              transform: `translate(-50%, 0) scale(${interpolate(loupePop, [0, 1], [0.84, 1])})`,
              opacity: loupePop,
              zIndex: 35,
              pointerEvents: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
            }}
          >
            {resolvedBox.label && (
              <div
                style={{
                  padding: '7px 20px',
                  borderRadius: VISION_GLASS.radii.pill,
                  background: theme.accent,
                  color: '#FFFFFF',
                  fontSize: isPortrait ? 21 : 19,
                  fontWeight: 800,
                  boxShadow: `0 10px 26px ${theme.accentGlow}`,
                  whiteSpace: 'nowrap',
                }}
              >
                {resolvedBox.label}
              </div>
            )}

            <GlassPanel
              strong
              highlighted
              beam
              borderRadius={22}
              style={{
                width: loupeW,
                height: loupeH,
                overflow: 'hidden',
                border: `2.5px solid ${theme.accent}`,
                boxShadow: `0 28px 64px rgba(15, 23, 42, 0.22), 0 0 44px ${theme.accentGlow}, 0 0 0 5px ${theme.accentSoft}`,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  width: winWidth,
                  height: aspectStageHeight,
                  left: loupeW / 2 - targetPxX * loupeZoom,
                  top: loupeH / 2 - targetPxY * loupeZoom,
                  transform: `scale(${loupeZoom})`,
                  transformOrigin: 'top left',
                }}
              >
                {renderMedia()}
              </div>
            </GlassPanel>

            <svg
              width="140"
              height="76"
              viewBox="0 0 140 76"
              style={{
                position: 'absolute',
                left: 36,
                top: loupeBelow ? -64 : 'calc(100% - 8px)',
                overflow: 'visible',
              }}
            >
              <path
                d={connectorD}
                fill="none"
                stroke={theme.accent}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={connectorEvolve.strokeDasharray}
                strokeDashoffset={connectorEvolve.strokeDashoffset}
              />
            </svg>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
