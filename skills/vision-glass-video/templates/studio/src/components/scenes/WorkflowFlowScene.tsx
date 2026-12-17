import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Cpu, Film, Layers, Mic, Scissors, Sparkles } from 'lucide-react';
import { WorkflowFlowProps, WorkflowNode } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { GlassPanel } from '../GlassPanel';

function renderNodeIcon(icon?: WorkflowNode['icon'], active?: boolean) {
  const color = active ? VISION_GLASS.colors.accentSapphire : VISION_GLASS.colors.inkPrimary;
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
  const { fps } = useVideoConfig();

  const lineProgress = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: VISION_GLASS.spring.smooth,
  });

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
      {heading && (
        <div
          style={{
            fontSize: 48,
            fontWeight: 800,
            color: VISION_GLASS.colors.inkPrimary,
            letterSpacing: '-0.01em',
            textAlign: 'center',
          }}
        >
          {heading}
        </div>
      )}

      {/* 3D gently tilted glass node pipeline */}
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
          return (
            <React.Fragment key={node.id}>
              <GlassPanel
                delayFrames={idx * 6}
                strong={Boolean(node.active)}
                highlighted={Boolean(node.active)}
                tiltDeg={{ x: 2, y: tiltY }}
                borderRadius={28}
                style={{
                  flex: 1,
                  maxWidth: 420,
                  padding: '40px 34px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 18,
                }}
              >
                <div
                  style={{
                    width: 82,
                    height: 82,
                    borderRadius: 24,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: node.active
                      ? 'rgba(37, 99, 235, 0.14)'
                      : 'rgba(255, 255, 255, 0.72)',
                    border: node.active
                      ? `1.5px solid ${VISION_GLASS.colors.accentBorder}`
                      : '1px solid rgba(255,255,255,0.9)',
                    boxShadow: node.active
                      ? `0 10px 28px ${VISION_GLASS.colors.accentGlow}`
                      : '0 6px 16px rgba(31,45,76,0.06)',
                  }}
                >
                  {renderNodeIcon(node.icon, node.active)}
                </div>

                <div
                  style={{
                    fontSize: 34,
                    fontWeight: 800,
                    color: node.active
                      ? VISION_GLASS.colors.accentSapphire
                      : VISION_GLASS.colors.inkPrimary,
                  }}
                >
                  {node.label}
                </div>

                {node.sublabel && (
                  <div
                    style={{
                      fontSize: 22,
                      fontWeight: 500,
                      color: VISION_GLASS.colors.inkSecondary,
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
                    stroke={VISION_GLASS.colors.accentSapphire}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <polyline
                    points="50,8 62,16 50,24"
                    fill="none"
                    stroke={VISION_GLASS.colors.accentSapphire}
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
            background: 'rgba(255,255,255,0.62)',
            border: '1px solid rgba(255,255,255,0.9)',
            color: VISION_GLASS.colors.inkSecondary,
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
