import React, { useId } from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Cpu, Film, Layers, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { InfiniteStageNode, InfiniteStageProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { HEADLINE_FONT_STACKS } from '../../theme/themes';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';
import { cueSecToFrame, useSceneTiming } from '../SceneTimingContext';
import { SplitTextReveal } from '../SplitTextReveal';

const FLIGHT_FRAMES = 18;
const FLIGHT_EASE = Easing.bezier(0.22, 1.12, 0.36, 1);

function pickNodeIcon(icon: InfiniteStageNode['icon'], color: string) {
  const size = 28;
  switch (icon) {
    case 'cpu':
      return <Cpu size={size} color={color} />;
    case 'layers':
      return <Layers size={size} color={color} />;
    case 'zap':
      return <Zap size={size} color={color} />;
    case 'shield':
      return <ShieldCheck size={size} color={color} />;
    case 'film':
      return <Film size={size} color={color} />;
    case 'sparkles':
    default:
      return <Sparkles size={size} color={color} />;
  }
}

function evalStageCamera(
  evalFrame: number,
  nodes: InfiniteStageNode[],
  landFrames: number[],
) {
  if (nodes.length === 0) {
    return { camX: 0, camY: 0, camRotY: 0, activeIdx: 0 };
  }
  const safeF = Math.max(0, evalFrame);
  let camX = nodes[0].x;
  let camY = nodes[0].y;
  let camRotY = nodes[0].rotateY ?? 0;
  let activeIdx = 0;

  for (let i = 1; i < nodes.length; i++) {
    const arriveF = landFrames[i];
    const startFlightF = Math.max(0, arriveF - FLIGHT_FRAMES);
    if (safeF >= startFlightF) {
      const u = interpolate(safeF, [startFlightF, arriveF], [0, 1], {
        easing: FLIGHT_EASE,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      camX = interpolate(u, [0, 1], [nodes[i - 1].x, nodes[i].x]);
      camY = interpolate(u, [0, 1], [nodes[i - 1].y, nodes[i].y]);
      camRotY = interpolate(u, [0, 1], [nodes[i - 1].rotateY ?? 0, nodes[i].rotateY ?? 0]);
      if (u >= 0.45) activeIdx = i;
    }
  }
  return { camX, camY, camRotY, activeIdx };
}

/**
 * VisionGlass 8.0 InfiniteStageScene:
 * Continuous 3D world-space camera flight across Spatial Glass stations with
 * anticipation/overshoot flight curves, velocity directional blur, animated
 * SVG vector paths, and peripheral depth-of-field.
 */
export const InfiniteStageScene: React.FC<InfiniteStageProps> = ({
  kicker,
  heading,
  nodes,
  footerNote,
}) => {
  const rawId = useId().replace(/:/g, '');
  const motionFilterId = `inf-mblur-${rawId}`;
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const theme = useTheme();
  const { startSec } = useSceneTiming();
  const isPortrait = height > width;

  const landFrames = nodes.map((n, idx) => {
    if (typeof n.focusAtSec === 'number') {
      return cueSecToFrame(n.focusAtSec, startSec, fps, 0);
    }
    if (idx === 0) return 0;
    return Math.round((durationInFrames * idx) / Math.max(1, nodes.length));
  });

  const cur = evalStageCamera(frame, nodes, landFrames);
  const prev = evalStageCamera(frame - 1, nodes, landFrames);

  const velX = cur.camX - prev.camX;
  const velY = cur.camY - prev.camY;
  const speed = Math.hypot(velX, velY);
  const blurX = frame > 0 && speed > 4 ? Math.min(18, Math.abs(velX) * 0.42) : 0;
  const blurY = frame > 0 && speed > 4 ? Math.min(18, Math.abs(velY) * 0.42) : 0;
  const isFlying = blurX > 0.35 || blurY > 0.35;

  // Dynamic zoom punch-in slightly while settled, slight zoom-out during transit to show space
  const transitDip = Math.min(0.08, speed * 0.0022);
  const stageScale = 1.0 - transitDip;

  // Stage center safely inside portrait frame (clearing top bar & bottom subtitles)
  const anchorX = width * 0.5;
  const anchorY = isPortrait ? height * 0.45 : height * 0.52;
  const cardW = isPortrait ? 780 : 860;
  const worldOffset = 2200; // SVG coordinate origin offset so negative coordinates stay visible

  return (
    <AbsoluteFill style={{ overflow: 'hidden', fontFamily: VISION_GLASS.fonts.sans }}>
      {nodes.slice(1).map((_, idx) => {
        const flyFrame = Math.max(0, landFrames[idx + 1] - FLIGHT_FRAMES);
        const popFrame = Math.max(0, landFrames[idx + 1] - 2);
        return (
          <React.Fragment key={`sfx-${idx}`}>
            <SfxAudio name="whoosh.wav" fromFrame={flyFrame} durationFrames={16} volume={0.22} />
            <SfxAudio name="pop.wav" fromFrame={popFrame} durationFrames={10} volume={0.24} />
          </React.Fragment>
        );
      })}

      {isFlying && (
        <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }}>
          <defs>
            <filter id={motionFilterId} x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur in="SourceGraphic" stdDeviation={`${blurX.toFixed(2)} ${blurY.toFixed(2)}`} />
            </filter>
          </defs>
        </svg>
      )}

      {/* Fixed Header Chrome inside Safe Zone */}
      {(kicker || heading) && (
        <div
          style={{
            position: 'absolute',
            top: isPortrait ? 204 : 118,
            left: 56,
            right: 56,
            zIndex: 20,
            display: 'flex',
            flexDirection: 'column',
            alignItems: isPortrait ? 'center' : 'flex-start',
            textAlign: isPortrait ? 'center' : 'left',
            gap: 10,
            pointerEvents: 'none',
          }}
        >
          {kicker && (
            <div
              style={{
                padding: '7px 20px',
                borderRadius: theme.styleProfile.badgeRadius,
                background: theme.cardFillStrong,
                border: `1.5px solid ${theme.accentBorder}`,
                color: theme.accent,
                fontFamily: HEADLINE_FONT_STACKS[theme.styleProfile.headlineFont],
                fontSize: isPortrait ? 22 : 20,
                fontWeight: 800,
              }}
            >
              {kicker}
            </div>
          )}
          {heading && (
            <div
              style={{
                fontFamily: HEADLINE_FONT_STACKS[theme.styleProfile.headlineFont],
                fontSize: isPortrait ? 48 : 52,
                fontWeight: 900,
                color: theme.inkPrimary,
                lineHeight: 1.2,
              }}
            >
              <SplitTextReveal text={heading} highlightColor={theme.accent} baseColor={theme.inkPrimary} />
            </div>
          )}
        </div>
      )}

      {/* Continuous 3D Infinite World Container */}
      <AbsoluteFill
        style={{
          perspective: '1800px',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: anchorX,
            top: anchorY,
            width: 0,
            height: 0,
            transformStyle: 'preserve-3d',
            transform: `scale(${stageScale.toFixed(4)}) rotateY(${(-cur.camRotY).toFixed(2)}deg) translate3d(${(-cur.camX).toFixed(1)}px, ${(-cur.camY).toFixed(1)}px, 0px)`,
            filter: isFlying ? `url(#${motionFilterId})` : 'none',
          }}
        >
          {/* SVG World-Space Animated Connectors + Traveling Signal Pulse */}
          {nodes.length > 1 && (
            <svg
              width={worldOffset * 2}
              height={worldOffset * 2}
              style={{
                position: 'absolute',
                left: -worldOffset,
                top: -worldOffset,
                overflow: 'visible',
              }}
            >
              {nodes.slice(0, -1).map((fromN, idx) => {
                const toN = nodes[idx + 1];
                const x1 = worldOffset + fromN.x;
                const y1 = worldOffset + fromN.y;
                const x2 = worldOffset + toN.x;
                const y2 = worldOffset + toN.y;
                const cx = (x1 + x2) / 2;
                const cy = Math.min(y1, y2) - 90;
                const d = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;

                const flyStart = Math.max(0, landFrames[idx + 1] - FLIGHT_FRAMES);
                const segProg = interpolate(frame, [flyStart, landFrames[idx + 1]], [0, 1], {
                  easing: Easing.out(Easing.cubic),
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
                const dotX = (1 - segProg) ** 2 * x1 + 2 * (1 - segProg) * segProg * cx + segProg ** 2 * x2;
                const dotY = (1 - segProg) ** 2 * y1 + 2 * (1 - segProg) * segProg * cy + segProg ** 2 * y2;

                return (
                  <g key={`path-${idx}`}>
                    <path
                      d={d}
                      fill="none"
                      stroke={theme.accentBorder}
                      strokeWidth={3.5}
                      strokeDasharray="12 10"
                      opacity={0.7}
                    />
                    {segProg > 0 && segProg < 1 && (
                      <circle cx={dotX} cy={dotY} r={10} fill={theme.accent} opacity={0.92} />
                    )}
                  </g>
                );
              })}
            </svg>
          )}

          {/* Depth-Layered Floating Translucent Glass Shards (parallax foreground/midground) */}
          {[
            { x: -480, y: -260, z: -180, w: 180, h: 110, rot: -12 },
            { x: 430, y: -290, z: 110, w: 140, h: 86, rot: 14 },
            { x: -120, y: 310, z: 110, w: 160, h: 92, rot: 8 },
            { x: 960, y: 240, z: -180, w: 210, h: 120, rot: -9 },
          ].map((sh, sIdx) => {
            const sharpShard =
              theme.styleProfile.chrome === 'swiss-brutalist' ||
              theme.styleProfile.chrome === 'vercel-hud' ||
              theme.styleProfile.chrome === 'emerald-terminal';
            return (
              <div
                key={`shard-${sIdx}`}
                style={{
                  position: 'absolute',
                  left: sh.x,
                  top: sh.y,
                  width: sh.w,
                  height: sh.h,
                  borderRadius: sharpShard ? 4 : 24,
                  background: sharpShard
                    ? theme.cardFill
                    : theme.isDark
                      ? 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)'
                      : 'linear-gradient(135deg, rgba(255,255,255,0.62) 0%, rgba(219,234,254,0.28) 100%)',
                  border: sharpShard
                    ? theme.border
                    : theme.isDark
                      ? '1px solid rgba(255,255,255,0.14)'
                      : '1px solid rgba(255,255,255,0.75)',
                  boxShadow: theme.isDark ? '0 16px 38px rgba(0,0,0,0.35)' : '0 16px 38px rgba(37,99,235,0.10)',
                  transform: `translate3d(-50%, -50%, ${sh.z}px) rotate(${sh.rot + Math.sin(frame * 0.04 + sIdx) * 3}deg)`,
                  opacity: sh.z < 0 ? 0.5 : theme.styleProfile.chrome === 'ceramic-clean' ? 0.35 : 0.72,
                  filter: sharpShard ? undefined : sh.z < 0 ? 'blur(2.5px)' : 'blur(1px)',
                }}
              />
            );
          })}

          {/* Spatial World Stations */}
          {nodes.map((node, idx) => {
            const isActive = idx === cur.activeIdx;
            const toneColor = node.tone === 'alert' ? '#E11D48' : theme.accent;
            const nodeScale = isActive ? 1.03 : 0.9;
            const nodeOpacity = isActive ? 1 : 0.56;
            const dofBlur = isActive ? 0 : 1.6;
            const rotY = node.rotateY ?? 0;
            const { chrome, badgeRadius, headlineFont } = theme.styleProfile;
            const sharpStation = chrome === 'swiss-brutalist' || chrome === 'vercel-hud';

            return (
              <div
                key={node.id}
                style={{
                  position: 'absolute',
                  left: node.x,
                  top: node.y,
                  width: cardW,
                  transform: `translate3d(-50%, -50%, ${node.z ?? 0}px) rotateY(${rotY}deg) scale(${nodeScale})`,
                  opacity: nodeOpacity,
                  filter: dofBlur > 0 ? `blur(${dofBlur}px)` : 'none',
                }}
              >
                {isActive && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: -38,
                      borderRadius: sharpStation ? 8 : 48,
                      background: `radial-gradient(circle, ${node.tone === 'alert' ? 'rgba(244,63,94,0.16)' : theme.accentGlow} 0%, transparent 72%)`,
                      pointerEvents: 'none',
                    }}
                  />
                )}
                <GlassPanel
                  strong={isActive}
                  highlighted={isActive}
                  borderRadius={chrome === 'spatial-glass' ? 32 : theme.panelRadius}
                  style={{
                    padding: isPortrait ? '38px 40px' : '36px 46px',
                    border: sharpStation
                      ? undefined
                      : isActive
                        ? `2px solid ${toneColor}`
                        : `1.5px solid ${theme.accentBorder}`,
                    boxShadow: sharpStation
                      ? undefined
                      : isActive
                        ? `0 26px 64px ${theme.accentGlow}, ${theme.shadowSpatial}`
                        : theme.shadowFloating,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 18,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div
                        style={{
                          width: 56,
                          height: 56,
                          borderRadius: badgeRadius > 12 ? 18 : Math.max(4, badgeRadius + 2),
                          background: node.tone === 'alert' ? 'rgba(225, 29, 72, 0.12)' : theme.accentSoft,
                          border: `1.5px solid ${toneColor}`,
                          fontFamily: HEADLINE_FONT_STACKS[headlineFont],
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {pickNodeIcon(node.icon, toneColor)}
                      </div>
                      <div>
                        {node.badge && (
                          <div
                            style={{
                              fontSize: isPortrait ? 21 : 19,
                              fontWeight: 800,
                              color: toneColor,
                              letterSpacing: '0.04em',
                            }}
                          >
                            {node.badge}
                          </div>
                        )}
                        <div
                          style={{
                            fontSize: isPortrait ? 40 : 38,
                            fontWeight: 900,
                            color: theme.inkPrimary,
                            lineHeight: 1.2,
                          }}
                        >
                          {node.highlight && node.title.includes(node.highlight) ? (
                            <>
                              {node.title.split(node.highlight)[0]}
                              <span style={{ color: toneColor }}>{node.highlight}</span>
                              {node.title.split(node.highlight).slice(1).join(node.highlight)}
                            </>
                          ) : (
                            node.title
                          )}
                        </div>
                      </div>
                    </div>

                    {node.metric && (
                      <div
                        style={{
                          padding: '10px 20px',
                          borderRadius: 16,
                          background: toneColor,
                          color: '#FFFFFF',
                          fontSize: isPortrait ? 26 : 24,
                          fontWeight: 900,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {node.metric}
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      fontSize: isPortrait ? 29 : 27,
                      fontWeight: 600,
                      color: theme.inkSecondary,
                      lineHeight: 1.48,
                    }}
                  >
                    {node.body}
                  </div>

                  {/* Stepper indicator + Station Counter inside card */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {nodes.map((n, sIdx) => (
                        <div
                          key={n.id}
                          style={{
                            height: 6,
                            width: sIdx === idx ? 40 : 14,
                            borderRadius: 99,
                            background: sIdx === idx
                              ? toneColor
                              : theme.isDark
                                ? 'rgba(255, 255, 255, 0.18)'
                                : 'rgba(15, 23, 42, 0.14)',
                          }}
                        />
                      ))}
                    </div>
                    <div
                      style={{
                        padding: '4px 14px',
                        borderRadius: VISION_GLASS.radii.pill,
                        background: node.tone === 'alert' ? 'rgba(225,29,72,0.10)' : theme.accentSoft,
                        color: toneColor,
                        fontFamily: VISION_GLASS.fonts.mono,
                        fontSize: 18,
                        fontWeight: 800,
                      }}
                    >
                      {String(idx + 1).padStart(2, '0')} / {String(nodes.length).padStart(2, '0')}
                    </div>
                  </div>
                </GlassPanel>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {footerNote && (
        <div
          style={{
            position: 'absolute',
            bottom: isPortrait ? 580 : 130,
            left: 56,
            right: 56,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 20,
            pointerEvents: 'none',
          }}
        >
          <GlassPanel
            borderRadius={VISION_GLASS.radii.pill}
            style={{
              padding: '12px 26px',
              fontSize: isPortrait ? 23 : 21,
              fontWeight: 700,
              color: theme.inkSecondary,
            }}
          >
            {footerNote}
          </GlassPanel>
        </div>
      )}
    </AbsoluteFill>
  );
};
