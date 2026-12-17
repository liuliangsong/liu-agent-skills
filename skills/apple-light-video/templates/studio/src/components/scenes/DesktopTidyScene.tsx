import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CheckCircle2, FileText, FolderOpen, Image as ImageIcon, Package } from 'lucide-react';
import { DesktopTidyProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { useCueFrame } from '../SceneTimingContext';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';
import { SparkBurst } from '../SparkBurst';

const SCATTER_SLOTS_16X9 = [
  { x: 110, y: 120, rot: -9 },
  { x: 380, y: 80, rot: 7 },
  { x: 670, y: 145, rot: -6 },
  { x: 960, y: 95, rot: 11 },
  { x: 1150, y: 170, rot: -8 },
  { x: 175, y: 270, rot: 8 },
  { x: 480, y: 240, rot: -11 },
  { x: 785, y: 280, rot: 6 },
  { x: 1060, y: 295, rot: -7 },
];

const SCATTER_SLOTS_9X16 = [
  { x: 60, y: 95, rot: -8 },
  { x: 365, y: 78, rot: 6 },
  { x: 670, y: 112, rot: -7 },
  { x: 90, y: 245, rot: 9 },
  { x: 400, y: 230, rot: -10 },
  { x: 685, y: 260, rot: 7 },
  { x: 72, y: 395, rot: -6 },
  { x: 375, y: 382, rot: 8 },
  { x: 665, y: 410, rot: -9 },
];

function getFileIcon(cat: 0 | 1 | 2, color: string) {
  if (cat === 1) return <ImageIcon size={28} color={color} />;
  if (cat === 2) return <Package size={28} color={color} />;
  return <FileText size={28} color={color} />;
}

export const DesktopTidyScene: React.FC<DesktopTidyProps> = ({
  heading,
  files,
  folders,
  doneBadge,
  scanStartSec,
  flyStartSec,
  doneAtSec,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const theme = useTheme();
  const isPortrait = height > width;

  const winWidth = isPortrait ? 960 : 1440;
  const winHeight = isPortrait ? 860 : 700;
  const scatterSlots = isPortrait ? SCATTER_SLOTS_9X16 : SCATTER_SLOTS_16X9;
  const folderTargetsX = isPortrait ? [180, 480, 780] : [250, 720, 1190];
  const folderTargetY = isPortrait ? 720 : 585;

  const total = Math.max(durationInFrames, 75);
  const fScanStart = useCueFrame(scanStartSec, Math.round(total * 0.14));
  const fFlyStart = Math.max(fScanStart + 6, useCueFrame(flyStartSec, Math.round(total * 0.24)));
  const fDone = Math.max(fFlyStart + 24, useCueFrame(doneAtSec, Math.round(total * 0.72)));
  const fFlySpan = Math.max(24, fDone - fFlyStart - 6);

  const items = files.slice(0, scatterSlots.length);
  const popFrames = items.map((_, idx) => Math.round(fFlyStart + (fFlySpan * idx) / Math.max(items.length, 1)));

  const fScanEnd = Math.max(fScanStart + 24, fFlyStart + 16);
  const scanX = interpolate(frame, [fScanStart, fScanEnd], [-120, winWidth + 120], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scanOpacity = frame >= fScanStart && frame <= fScanEnd + 4 ? 0.85 : 0;

  const folderCounts: [number, number, number] = [0, 0, 0];
  items.forEach((f, idx) => {
    if (frame >= popFrames[idx] + 10) {
      folderCounts[f.category] += 1;
    }
  });

  const donePop = spring({
    frame: Math.max(0, frame - fDone),
    fps,
    config: VISION_GLASS.spring.snappy,
  });

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: isPortrait ? '200px 48px 510px' : '90px 100px 132px',
        fontFamily: VISION_GLASS.fonts.sans,
        gap: 24,
      }}
    >
      {popFrames.slice(0, 6).map((pf, idx) => (
        <SfxAudio key={idx} name="pop.wav" fromFrame={pf} durationFrames={8} volume={0.22} />
      ))}
      <SfxAudio name="chime.wav" fromFrame={fDone} durationFrames={26} volume={0.32} />

      <div style={{ fontSize: isPortrait ? 50 : 46, fontWeight: 900, color: theme.inkPrimary, textAlign: 'center' }}>
        {heading}
      </div>

      <GlassPanel
        strong
        highlighted
        tiltDeg={isPortrait ? undefined : { x: 1.5, y: -1.4 }}
        borderRadius={theme.panelRadius + 6}
        style={{
          width: winWidth,
          height: winHeight,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: theme.isDark
              ? 'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)'
              : 'radial-gradient(rgba(37,99,235,0.11) 1.2px, transparent 1.2px)',
            backgroundSize: '30px 30px',
            backgroundColor: theme.isDark ? 'rgba(15, 22, 36, 0.35)' : 'rgba(239, 244, 255, 0.42)',
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 48,
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: theme.border,
            background: theme.cardSubtleSurface,
            fontSize: isPortrait ? 18 : 16,
            fontWeight: 700,
            color: theme.inkSecondary,
            zIndex: 8,
          }}
        >
          <span>Desktop · WorkBuddy 智能归档引擎</span>
          <span style={{ color: theme.accent }}>
            {frame >= fDone ? '✓ 整理完毕 · 桌面已清爽' : frame >= fFlyStart ? '⚡ 正在智能分类归档...' : '扫描桌面散落文件...'}
          </span>
        </div>

        <SparkBurst fromFrame={fDone} xPct={50} yPct={36} color={theme.accent} radius={220} durationFrames={30} />

        {items.map((file, idx) => {
          const slot = scatterSlots[idx];
          const startF = popFrames[idx];
          const fly = spring({
            frame: Math.max(0, frame - startF),
            fps,
            config: { damping: 16, stiffness: 130, mass: 0.85 },
          });

          const targetX = folderTargetsX[file.category] - 110;
          const targetY = folderTargetY - 36;
          const x = interpolate(fly, [0, 1], [slot.x, targetX]);
          const yLift = Math.sin(fly * Math.PI) * -75;
          const y = interpolate(fly, [0, 1], [slot.y, targetY]) + yLift;
          const rot = interpolate(fly, [0, 1], [slot.rot, 0]);
          const scale = interpolate(fly, [0, 0.75, 1], [1, 0.9, 0.35]);
          const opacity = interpolate(fly, [0, 0.82, 1], [1, 0.95, 0]);

          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: 220,
                padding: '14px 18px',
                borderRadius: 16,
                background: theme.cardFillStrong,
                border: theme.border,
                boxShadow: theme.shadowFloating,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale})`,
                opacity,
                zIndex: 10,
              }}
            >
              {getFileIcon(file.category, theme.accent)}
              <div style={{ overflow: 'hidden' }}>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 700,
                    color: theme.inkPrimary,
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                  }}
                >
                  {file.name}
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, color: theme.inkMuted }}>{file.ext}</div>
              </div>
            </div>
          );
        })}

        {scanOpacity > 0 && (
          <div
            style={{
              position: 'absolute',
              top: 48,
              bottom: 0,
              left: scanX,
              width: 110,
              background: `linear-gradient(90deg, transparent 0%, ${theme.accentGlow} 50%, transparent 100%)`,
              borderRight: `2px solid ${theme.accent}`,
              opacity: scanOpacity,
              pointerEvents: 'none',
              zIndex: 20,
            }}
          />
        )}

        <div
          style={{
            position: 'absolute',
            left: isPortrait ? 28 : 56,
            right: isPortrait ? 28 : 56,
            bottom: 36,
            display: 'flex',
            gap: isPortrait ? 14 : 28,
            zIndex: 15,
          }}
        >
          {folders.map((folderName, idx) => {
            const count = folderCounts[idx];
            const isComplete = frame >= fDone;
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  padding: isPortrait ? '20px 18px' : '24px 28px',
                  borderRadius: 22,
                  background: isComplete ? theme.accentSoft : theme.cardFillStrong,
                  border: isComplete ? `2px solid ${theme.accent}` : theme.border,
                  boxShadow: isComplete ? `0 14px 36px ${theme.accentGlow}` : theme.shadowFloating,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <FolderOpen size={isPortrait ? 30 : 36} color={theme.accent} />
                  <div>
                    <div style={{ fontSize: isPortrait ? 22 : 25, fontWeight: 800, color: theme.inkPrimary }}>
                      {folderName}
                    </div>
                    <div style={{ fontSize: isPortrait ? 16 : 18, fontWeight: 600, color: theme.inkSecondary }}>
                      已归档 {count} 个文件
                    </div>
                  </div>
                </div>
                {isComplete && <CheckCircle2 size={26} color={theme.accent} />}
              </div>
            );
          })}
        </div>

        {frame >= fDone && (
          <div
            style={{
              position: 'absolute',
              top: isPortrait ? 275 : 175,
              left: '50%',
              transform: `translate(-50%, 0) scale(${donePop})`,
              padding: '20px 38px',
              borderRadius: VISION_GLASS.radii.pill,
              background: theme.accent,
              color: '#FFFFFF',
              fontSize: isPortrait ? 34 : 34,
              fontWeight: 900,
              boxShadow: `0 18px 46px ${theme.accentGlow}`,
              opacity: donePop,
              zIndex: 25,
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <CheckCircle2 size={36} strokeWidth={2.5} color="#FFFFFF" />
            <span>{doneBadge}</span>
          </div>
        )}
      </GlassPanel>
    </AbsoluteFill>
  );
};
