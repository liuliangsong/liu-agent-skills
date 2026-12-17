import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { evolvePath, getPointAtLength, getLength } from '@remotion/paths';
import { Activity, CheckCircle2, Compass, Cpu, Download, Film, Layers, Mic, Scissors, Sparkles, Star } from 'lucide-react';
import { WorkflowFlowProps, WorkflowNode } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { cueSecToFrame, useSceneTiming } from '../SceneTimingContext';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';
import { RiveBadge } from '../RiveBadge';

function renderNodeIcon(node: WorkflowNode, color: string, size: number) {
  const props = { size, strokeWidth: 2.3, color };
  if (node.lottie) {
    switch (node.lottie) {
      case 'checkmark':
      case 'check-circle':
        return <CheckCircle2 {...props} />;
      case 'download':
        return <Download {...props} />;
      case 'explore':
        return <Compass {...props} />;
      case 'activity':
        return <Activity {...props} />;
      case 'star':
        return <Star {...props} />;
      default:
        return <Sparkles {...props} />;
    }
  }
  switch (node.icon) {
    case 'mic':
      return <Mic {...props} />;
    case 'scissors':
      return <Scissors {...props} />;
    case 'film':
      return <Film {...props} />;
    case 'layers':
      return <Layers {...props} />;
    case 'cpu':
      return <Cpu {...props} />;
    case 'sparkles':
    default:
      return <Sparkles {...props} />;
  }
}

export const WorkflowFlowScene: React.FC<WorkflowFlowProps> = ({
  heading,
  nodes,
  footerNote,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const theme = useTheme();
  const { startSec } = useSceneTiming();
  const isPortrait = height > width;

  const stepFrames = Math.max(12, Math.min(24, Math.floor((durationInFrames * 0.45) / Math.max(nodes.length, 1))));
  const triggerFrames = nodes.map((n, idx) => cueSecToFrame(n.triggerSec, startSec, fps, idx * stepFrames));
  const connectorPath = isPortrait ? 'M 22 4 L 22 52' : 'M 4 22 Q 40 6 76 22';
  const totalLen = getLength(connectorPath);
  const dotPos = getPointAtLength(connectorPath, ((frame % 45) / 45) * totalLen);

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: isPortrait ? '210px 56px 530px' : '100px 96px 135px',
        fontFamily: VISION_GLASS.fonts.sans,
        gap: isPortrait ? 26 : 36,
      }}
    >
      {triggerFrames.map((tf, idx) => (
        <SfxAudio key={idx} name="pop.wav" fromFrame={tf + 1} durationFrames={8} volume={0.22} />
      ))}

      {heading && (
        <div
          style={{
            fontSize: isPortrait ? 52 : 48,
            fontWeight: 900,
            color: theme.inkPrimary,
            letterSpacing: '-0.01em',
            textAlign: 'center',
            lineHeight: 1.24,
          }}
        >
          {heading}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          flexDirection: isPortrait ? 'column' : 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: isPortrait ? 12 : 24,
          width: '100%',
          maxWidth: isPortrait ? 940 : 1620,
        }}
      >
        {nodes.map((node, idx) => {
          const isLast = idx === nodes.length - 1;
          const tiltY = isPortrait ? 0 : idx === 0 ? 4 : isLast ? -4 : 0;
          const cueF = triggerFrames[idx];
          const isLit = frame >= cueF;
          const litPop = spring({
            frame: Math.max(0, frame - cueF),
            fps,
            config: VISION_GLASS.spring.snappy,
          });
          const nextCue = !isLast ? triggerFrames[idx + 1] : cueF + 10;
          const arrowStart = Math.max(cueF + 2, nextCue - 10);
          const lineProgress = spring({
            frame: Math.max(0, frame - arrowStart),
            fps,
            config: VISION_GLASS.spring.smooth,
          });
          const activeScale = isLit ? interpolate(litPop, [0, 1], [0.97, node.active ? 1.03 : 1.01]) : 0.96;

          return (
            <React.Fragment key={node.id}>
              {/* Always visible from frame idx*4 so zero blank voids; illuminates at triggerSec */}
              <GlassPanel
                delayFrames={idx * 4}
                strong={Boolean(node.active) || isLit}
                highlighted={Boolean(node.active) && isLit}
                tiltDeg={isPortrait ? undefined : { x: 2, y: tiltY }}
                borderRadius={theme.panelRadius}
                style={{
                  flex: isPortrait ? undefined : 1,
                  width: isPortrait ? '100%' : undefined,
                  maxWidth: isPortrait ? 940 : 420,
                  padding: isPortrait ? '28px 34px' : '40px 34px',
                  display: 'flex',
                  flexDirection: isPortrait ? 'row' : 'column',
                  alignItems: 'center',
                  textAlign: isPortrait ? 'left' : 'center',
                  gap: isPortrait ? 24 : 18,
                  opacity: isLit ? 1 : 0.56,
                  transform: `scale(${activeScale})`,
                }}
              >
                <div
                  style={{
                    width: isPortrait ? 78 : 82,
                    height: isPortrait ? 78 : 82,
                    borderRadius: theme.cardRadius,
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: isLit
                      ? node.active
                        ? `linear-gradient(135deg, ${theme.accent} 0%, #60A5FA 100%)`
                        : theme.accentSoft
                      : theme.cardSubtleSurface,
                    border: isLit && !node.active ? `1.5px solid ${theme.accentBorder}` : theme.border,
                    boxShadow: isLit && node.active ? `0 10px 28px ${theme.accentGlow}` : 'none',
                  }}
                >
                  {node.riveSrc ? (
                    <RiveBadge src={node.riveSrc} size={52} />
                  ) : (
                    renderNodeIcon(
                      node,
                      isLit ? (node.active ? '#FFFFFF' : theme.accent) : theme.inkMuted,
                      38,
                    )
                  )}
                </div>

                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: isPortrait ? 34 : 34,
                      fontWeight: 800,
                      color: isLit && node.active ? theme.accent : theme.inkPrimary,
                    }}
                  >
                    {node.label}
                  </div>

                  {node.sublabel && (
                    <div
                      style={{
                        fontSize: isPortrait ? 24 : 22,
                        fontWeight: 500,
                        color: theme.inkSecondary,
                        lineHeight: 1.4,
                        marginTop: 4,
                      }}
                    >
                      {node.sublabel}
                    </div>
                  )}
                </div>
              </GlassPanel>

              {!isLast &&
                (() => {
                  const { strokeDasharray, strokeDashoffset } = evolvePath(lineProgress, connectorPath);
                  if (isPortrait) {
                    return (
                      <svg width="44" height="56" viewBox="0 0 44 56" style={{ flexShrink: 0, overflow: 'visible' }}>
                        <path
                          d={connectorPath}
                          fill="none"
                          stroke={theme.accent}
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeDasharray={strokeDasharray}
                          strokeDashoffset={strokeDashoffset}
                        />
                        {lineProgress > 0.85 && dotPos && (
                          <circle cx={dotPos.x} cy={dotPos.y} r="4.8" fill={theme.accent} opacity="0.92" />
                        )}
                        <polyline
                          points="14,44 22,54 30,44"
                          fill="none"
                          stroke={theme.accent}
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity={interpolate(lineProgress, [0.55, 1], [0, 1])}
                        />
                      </svg>
                    );
                  }
                  return (
                    <svg width="84" height="36" viewBox="0 0 84 36" style={{ flexShrink: 0, overflow: 'visible' }}>
                      <path
                        d={connectorPath}
                        fill="none"
                        stroke={theme.accent}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                      />
                      {lineProgress > 0.85 && dotPos && (
                        <circle cx={dotPos.x} cy={dotPos.y} r="4.8" fill={theme.accent} opacity="0.92" />
                      )}
                      <polyline
                        points="66,12 78,22 65,28"
                        fill="none"
                        stroke={theme.accent}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={interpolate(lineProgress, [0.55, 1], [0, 1])}
                      />
                    </svg>
                  );
                })()}
            </React.Fragment>
          );
        })}
      </div>

      {footerNote && (
        <div
          style={{
            padding: '12px 28px',
            borderRadius: VISION_GLASS.radii.pill,
            background: theme.cardSubtleSurface,
            border: theme.border,
            color: theme.inkSecondary,
            fontSize: isPortrait ? 24 : 22,
            fontWeight: 700,
          }}
        >
          {footerNote}
        </div>
      )}
    </AbsoluteFill>
  );
};
