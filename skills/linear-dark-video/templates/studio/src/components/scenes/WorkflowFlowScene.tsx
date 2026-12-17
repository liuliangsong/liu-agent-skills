import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { evolvePath, getPointAtLength, getLength } from '@remotion/paths';
import { Cpu, Film, Layers, Mic, Scissors, Sparkles } from 'lucide-react';
import { WorkflowFlowProps, WorkflowNode } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { cueSecToFrame, useSceneTiming } from '../SceneTimingContext';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';
import { LottieBadge } from '../LottieBadge';

function renderNodeIcon(icon: WorkflowNode['icon'] | undefined, color: string) {
  const props = { size: 38, strokeWidth: 2, color };
  switch (icon) {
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
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();
  const { startSec } = useSceneTiming();

  const stepFrames = Math.max(12, Math.min(24, Math.floor((durationInFrames * 0.45) / Math.max(nodes.length, 1))));
  const delays = nodes.map((n, idx) => cueSecToFrame(n.triggerSec, startSec, fps, idx * stepFrames));
  const connectorPath = 'M 4 22 Q 40 6 76 22';
  const totalLen = getLength(connectorPath);
  const dotPos = getPointAtLength(connectorPath, ((frame % 45) / 45) * totalLen);

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: '100px 96px 135px',
        fontFamily: VISION_GLASS.fonts.sans,
        gap: 36,
      }}
    >
      {delays.map((delay, idx) => (
        <SfxAudio key={idx} name="pop.wav" fromFrame={delay + 1} durationFrames={8} volume={0.22} />
      ))}

      {heading && (
        <div
          style={{
            fontSize: 48,
            fontWeight: 800,
            color: theme.inkPrimary,
            letterSpacing: '-0.01em',
            textAlign: 'center',
          }}
        >
          {heading}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          width: '100%',
          maxWidth: 1620,
        }}
      >
        {nodes.map((node, idx) => {
          const isLast = idx === nodes.length - 1;
          const tiltY = idx === 0 ? 4 : isLast ? -4 : 0;
          const iconColor = node.active ? theme.accent : theme.inkPrimary;
          const delay = delays[idx];
          const nextDelay = !isLast ? delays[idx + 1] : delay + 10;
          const arrowStart = Math.max(delay + 4, nextDelay - 10);
          const lineProgress = spring({
            frame: Math.max(0, frame - arrowStart),
            fps,
            config: VISION_GLASS.spring.smooth,
          });
          const activePulse = node.active ? 1 + 0.02 * Math.sin(frame * 0.12) : 1;

          return (
            <React.Fragment key={node.id}>
              <GlassPanel
                delayFrames={delay}
                strong={Boolean(node.active)}
                highlighted={Boolean(node.active)}
                tiltDeg={{ x: 2, y: tiltY }}
                borderRadius={theme.panelRadius}
                style={{
                  flex: 1,
                  maxWidth: 420,
                  padding: '40px 34px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 18,
                  transform: `scale(${activePulse})`,
                }}
              >
                <div
                  style={{
                    width: 82,
                    height: 82,
                    borderRadius: theme.cardRadius,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: node.active ? theme.accentSoft : theme.cardSubtleSurface,
                    border: node.active ? `1.5px solid ${theme.accentBorder}` : theme.border,
                    boxShadow: node.active ? `0 10px 28px ${theme.accentGlow}` : 'none',
                  }}
                >
                  {node.lottie ? (
                    <LottieBadge name={node.lottie} size={46} color={iconColor} from={delay} loop />
                  ) : (
                    renderNodeIcon(node.icon, iconColor)
                  )}
                </div>

                <div
                  style={{
                    fontSize: 34,
                    fontWeight: 800,
                    color: node.active ? theme.accent : theme.inkPrimary,
                  }}
                >
                  {node.label}
                </div>

                {node.sublabel && (
                  <div
                    style={{
                      fontSize: 22,
                      fontWeight: 500,
                      color: theme.inkSecondary,
                      lineHeight: 1.4,
                    }}
                  >
                    {node.sublabel}
                  </div>
                )}
              </GlassPanel>

              {!isLast && (() => {
                const { strokeDasharray, strokeDashoffset } = evolvePath(lineProgress, connectorPath);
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
            padding: '10px 28px',
            borderRadius: VISION_GLASS.radii.pill,
            background: theme.cardSubtleSurface,
            border: theme.border,
            color: theme.inkSecondary,
            fontSize: 22,
            fontWeight: 600,
          }}
        >
          {footerNote}
        </div>
      )}
    </AbsoluteFill>
  );
};
