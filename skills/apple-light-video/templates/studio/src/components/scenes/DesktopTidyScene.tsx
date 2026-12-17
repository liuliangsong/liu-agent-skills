import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CheckCircle2, FileText, FolderOpen, Image as ImageIcon, Package } from 'lucide-react';
import { DesktopTidyProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { useCueFrame } from '../SceneTimingContext';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';
import { LottieBadge } from '../LottieBadge';
import { SparkBurst } from '../SparkBurst';

const SCATTER_SLOTS = [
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

const FOLDER_TARGETS_X = [250, 720, 1190];
const FOLDER_TARGET_Y = 585;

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
  const { fps, durationInFrames } = useVideoConfig();
  const theme = useTheme();

  const total = Math.max(durationInFrames, 75);
  const fScanStart = useCueFrame(scanStartSec, Math.round(total * 0.14));
  const fFlyStart = Math.max(fScanStart + 6, useCueFrame(flyStartSec, Math.round(total * 0.24)));
  const fDone = Math.max(fFlyStart + 24, useCueFrame(doneAtSec, Math.round(total * 0.72)));
  const fFlySpan = Math.max(24, fDone - fFlyStart - 6);

  const items = files.slice(0, SCATTER_SLOTS.length);
  const popFrames = items.map((_, idx) => Math.round(fFlyStart + (fFlySpan * idx) / Math.max(items.length, 1)));

  const fScanEnd = Math.max(fScanStart + 24, fFlyStart + 16);
  const scanX = interpolate(frame, [fScanStart, fScanEnd], [-120, 1560], {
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
        padding: '90px 100px 132px',
        fontFamily: VISION_GLASS.fonts.sans,
        gap: 24,
      }}
    >
      {popFrames.slice(0, 6).map((pf, idx) => (
        <SfxAudio key={idx} name="pop.wav" fromFrame={pf} durationFrames={8} volume={0.22} />
      ))}
      <SfxAudio name="chime.wav" fromFrame={fDone} durationFrames={26} volume={0.32} />

      <div style={{ fontSize: 46, fontWeight: 800, color: theme.inkPrimary, textAlign: 'center' }}>
        {heading}
      </div>

      <GlassPanel
        strong
        highlighted
        tiltDeg={{ x: 1.5, y: -1.4 }}
        borderRadius={theme.panelRadius + 6}
        style={{
          width: 1440,
          height: 700,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* Subtle desktop wallpaper grid + ambient radial tint */}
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

        {/* Mac-style desktop status strip */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 44,
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: theme.border,
            background: theme.cardSubtleSurface,
            fontSize: 16,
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

        <SparkBurst fromFrame={fDone} xPct={50} yPct={32} color={theme.accent} radius={220} durationFrames={30} />

        {items.map((file, idx) => {
          const slot = SCATTER_SLOTS[idx];
          const startF = popFrames[idx];
          const fly = spring({
            frame: Math.max(0, frame - startF),
            fps,
            config: { damping: 16, stiffness: 130, mass: 0.85 },
          });

          const targetX = FOLDER_TARGETS_X[file.category] - 110;
          const targetY = FOLDER_TARGET_Y - 36;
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
              top: 44,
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
            left: 56,
            right: 56,
            bottom: 42,
            display: 'flex',
            gap: 28,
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
                  padding: '24px 28px',
                  borderRadius: 24,
                  background: isComplete ? theme.accentSoft : theme.cardFillStrong,
                  border: isComplete ? `2px solid ${theme.accent}` : theme.border,
                  boxShadow: isComplete ? `0 14px 36px ${theme.accentGlow}` : theme.shadowFloating,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <FolderOpen size={36} color={theme.accent} />
                  <div>
                    <div style={{ fontSize: 25, fontWeight: 800, color: theme.inkPrimary }}>
                      {folderName}
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 600, color: theme.inkSecondary }}>
                      已归档 {count} 个文件
                    </div>
                  </div>
                </div>
                {isComplete && <CheckCircle2 size={28} color={theme.accent} />}
              </div>
            );
          })}
        </div>

        {frame >= fDone && (
          <div
            style={{
              position: 'absolute',
              top: 175,
              left: '50%',
              transform: `translate(-50%, 0) scale(${donePop})`,
              padding: '20px 40px',
              borderRadius: VISION_GLASS.radii.pill,
              background: theme.accent,
              color: '#FFFFFF',
              fontSize: 34,
              fontWeight: 800,
              boxShadow: `0 18px 46px ${theme.accentGlow}`,
              opacity: donePop,
              zIndex: 25,
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <LottieBadge name="checkmark" size={40} color="#FFFFFF" from={fDone} playbackRate={2.2} loop={false} />
            <span>{doneBadge}</span>
          </div>
        )}
      </GlassPanel>
    </AbsoluteFill>
  );
};
