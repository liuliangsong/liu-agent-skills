import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Cpu, Film, Layers, Mic, Scissors, Sparkles } from 'lucide-react';
import { WorkflowFlowProps, WorkflowNode } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';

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

  const stepFrames = Math.max(12, Math.min(24, Math.floor((durationInFrames * 0.45) / Math.max(nodes.length, 1))));
  const pulseX = interpolate((frame % 45) / 45, [0, 1], [6, 58]);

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
      {nodes.map((_, idx) => (
        <SfxAudio key={idx} name="pop.wav" fromFrame={idx * stepFrames + 2} durationFrames={8} volume={0.22} />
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
          const delay = idx * stepFrames;
          const lineProgress = spring({
            frame: Math.max(0, frame - (delay + 6)),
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
                  {renderNodeIcon(node.icon, iconColor)}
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

              {!isLast && (
                <svg width="72" height="32" viewBox="0 0 72 32" style={{ flexShrink: 0 }}>
                  <line
                    x1="4"
                    y1="16"
                    x2={interpolate(lineProgress, [0, 1], [4, 60])}
                    y2="16"
                    stroke={theme.accent}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  {lineProgress > 0.85 && (
                    <circle cx={pulseX} cy="16" r="4.5" fill={theme.accent} opacity="0.9" />
                  )}
                  <polyline
                    points="50,8 62,16 50,24"
                    fill="none"
                    stroke={theme.accent}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={interpolate(lineProgress, [0.5, 1], [0, 1])}
                  />
                </svg>
              )}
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
