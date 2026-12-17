import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CheckCircle2, FolderKanban, MessageSquarePlus, Send, Sparkles } from 'lucide-react';
import { ChatTypingProps } from '../../types/storyboard';
import { VISION_GLASS } from '../../theme/visionGlass';
import { useTheme } from '../../theme/ThemeContext';
import { useCueFrame } from '../SceneTimingContext';
import { GlassPanel } from '../GlassPanel';
import { SfxAudio } from '../SfxAudio';
import { SparkBurst } from '../SparkBurst';

export const ChatTypingScene: React.FC<ChatTypingProps> = ({
  appTitle,
  promptText,
  aiSteps,
  statusDone = '已自动开始执行 ✓',
  clickInputAtSec,
  typeStartSec,
  typeEndSec,
  sendAtSec,
  replyAtSec,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const theme = useTheme();
  const isPortrait = height > width;

  const total = Math.max(durationInFrames, 60);
  const fClickInput = Math.max(4, useCueFrame(clickInputAtSec, Math.round(total * 0.16)));
  const fTypeStart = Math.max(fClickInput + 5, useCueFrame(typeStartSec, Math.round(total * 0.22)));
  const fTypeEnd = Math.max(fTypeStart + 18, useCueFrame(typeEndSec, Math.round(total * 0.56)));
  const fClickSend = Math.max(fTypeEnd + 4, useCueFrame(sendAtSec, Math.round(total * 0.62)));
  const fReplyStart = Math.max(fClickSend + 4, useCueFrame(replyAtSec, Math.round(total * 0.68)));

  const typeProgress = interpolate(frame, [fTypeStart, fTypeEnd], [0, promptText.length], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const visibleChars = Math.floor(typeProgress);
  const typedText = promptText.slice(0, visibleChars);
  const showCaret = frame >= fClickInput && frame < fClickSend && Math.floor(frame / 10) % 2 === 0;
  const sent = frame >= fClickSend;

  const inputX = isPortrait ? 380 : 560;
  const sendX = isPortrait ? 855 : 1215;
  const targetY = isPortrait ? 805 : 588;

  const curX = interpolate(
    frame,
    [0, fClickInput - 3, fClickInput + 4, fClickSend - 4],
    [isPortrait ? 780 : 1060, inputX, inputX, sendX],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const curY = interpolate(
    frame,
    [0, fClickInput - 3, fClickInput + 4, fClickSend - 4],
    [isPortrait ? 650 : 520, targetY, targetY, targetY],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const cursorOpacity = interpolate(frame, [fClickSend + 8, fClickSend + 18], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const inputRipple =
    frame >= fClickInput && frame <= fClickInput + 16
      ? interpolate(frame, [fClickInput, fClickInput + 16], [0.3, 1.5])
      : 0;
  const sendRipple =
    frame >= fClickSend && frame <= fClickSend + 16
      ? interpolate(frame, [fClickSend, fClickSend + 16], [0.3, 1.5])
      : 0;

  const keyFrames: number[] = [];
  const keyCount = Math.min(6, Math.max(2, Math.floor(promptText.length / 2)));
  for (let k = 0; k < keyCount; k++) {
    keyFrames.push(Math.round(fTypeStart + ((fTypeEnd - fTypeStart) * k) / keyCount));
  }

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: isPortrait ? '200px 48px 510px' : '90px 110px 132px',
        fontFamily: VISION_GLASS.fonts.sans,
      }}
    >
      <SfxAudio name="click.wav" fromFrame={fClickInput} durationFrames={8} volume={0.35} />
      {keyFrames.map((kf, idx) => (
        <SfxAudio key={idx} name="key.wav" fromFrame={kf} durationFrames={6} volume={0.22} />
      ))}
      <SfxAudio name="click.wav" fromFrame={fClickSend} durationFrames={8} volume={0.35} />
      <SfxAudio name="chime.wav" fromFrame={fReplyStart + 6} durationFrames={26} volume={0.28} />

      <GlassPanel
        strong
        highlighted
        tiltDeg={isPortrait ? undefined : { x: 1.4, y: -1.6 }}
        borderRadius={theme.panelRadius + 6}
        style={{
          width: isPortrait ? 960 : 1380,
          height: isPortrait ? 900 : 740,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
        }}
      >
        <div
          style={{
            height: isPortrait ? 70 : 62,
            padding: '0 28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: theme.border,
            background: theme.cardSubtleSurface,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 13, height: 13, borderRadius: '50%', background: '#FF5F57' }} />
            <span style={{ width: 13, height: 13, borderRadius: '50%', background: '#FEBC2E' }} />
            <span style={{ width: 13, height: 13, borderRadius: '50%', background: '#28C840' }} />
            <span style={{ marginLeft: 14, fontSize: isPortrait ? 24 : 22, fontWeight: 800, color: theme.inkPrimary }}>
              {appTitle}
            </span>
          </div>
          <div
            style={{
              padding: '6px 18px',
              borderRadius: VISION_GLASS.radii.pill,
              background: theme.accentSoft,
              color: theme.accent,
              fontSize: isPortrait ? 19 : 18,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            {sent && <CheckCircle2 size={20} color={theme.accent} />}
            <span>{sent ? statusDone : '等待输入大白话指令'}</span>
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', minHeight: 0, position: 'relative' }}>
          {!isPortrait && (
            <div
              style={{
                width: 240,
                borderRight: theme.border,
                background: theme.cardSubtleSurface,
                padding: '22px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 14,
                  background: theme.accentSoft,
                  border: `1px solid ${theme.accentBorder}`,
                  color: theme.accent,
                  fontSize: 17,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <MessageSquarePlus size={18} />
                <span>新建任务</span>
              </div>
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 12,
                  color: theme.inkSecondary,
                  fontSize: 16,
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <FolderKanban size={17} />
                <span>桌面目录已授权</span>
              </div>
              <div
                style={{
                  marginTop: 'auto',
                  padding: '12px 14px',
                  borderRadius: 14,
                  border: theme.border,
                  background: theme.cardFill,
                  fontSize: 15,
                  fontWeight: 600,
                  color: theme.inkMuted,
                  lineHeight: 1.45,
                }}
              >
                无需复杂提示词 · 直接说自然语言
              </div>
            </div>
          )}

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
            <SparkBurst fromFrame={fReplyStart} xPct={48} yPct={45} color={theme.accent} radius={170} />

            <div
              style={{
                flex: 1,
                padding: isPortrait ? '36px 34px 22px' : '30px 38px 20px',
                display: 'flex',
                flexDirection: 'column',
                gap: isPortrait ? 26 : 22,
                justifyContent: 'flex-start',
              }}
            >
              {!sent && (
                <div
                  style={{
                    padding: isPortrait ? '22px 26px' : '18px 24px',
                    borderRadius: 22,
                    background: theme.cardSubtleSurface,
                    border: theme.border,
                    color: theme.inkSecondary,
                    fontSize: isPortrait ? 27 : 22,
                    fontWeight: 600,
                    alignSelf: 'flex-start',
                  }}
                >
                  👋 你好！用大白话告诉我你现在想让 AI 帮你干点什么？
                </div>
              )}

              {sent && (
                <div
                  style={{
                    alignSelf: 'flex-end',
                    padding: isPortrait ? '20px 30px' : '18px 28px',
                    borderRadius: '24px 24px 6px 24px',
                    background: theme.accent,
                    color: '#FFFFFF',
                    fontSize: isPortrait ? 34 : 28,
                    fontWeight: 800,
                    boxShadow: `0 12px 30px ${theme.accentGlow}`,
                    transform: `scale(${spring({ frame: frame - fClickSend, fps, config: VISION_GLASS.spring.snappy })})`,
                  }}
                >
                  {promptText}
                </div>
              )}

              {frame >= fReplyStart && (
                <div
                  style={{
                    alignSelf: 'flex-start',
                    width: isPortrait ? '96%' : '92%',
                    padding: isPortrait ? '28px 32px' : '24px 30px',
                    borderRadius: 24,
                    background: theme.cardSubtleSurface,
                    border: `1.5px solid ${theme.accentBorder}`,
                    boxShadow: `0 16px 38px ${theme.accentGlow}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: isPortrait ? 18 : 15,
                    opacity: spring({ frame: frame - fReplyStart, fps, config: VISION_GLASS.spring.smooth }),
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: theme.accent, fontSize: isPortrait ? 26 : 22, fontWeight: 800 }}>
                    <Sparkles size={24} />
                    <span>AI 智能体已接收任务，正在执行：</span>
                  </div>

                  {aiSteps.map((step, idx) => {
                    const stepFrame = fReplyStart + 6 + idx * 8;
                    const stepProg = spring({
                      frame: Math.max(0, frame - stepFrame),
                      fps,
                      config: VISION_GLASS.spring.snappy,
                    });
                    return (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          fontSize: isPortrait ? 28 : 23,
                          fontWeight: 700,
                          color: theme.inkPrimary,
                          opacity: stepProg,
                          transform: `translateX(${interpolate(stepProg, [0, 1], [-18, 0])}px)`,
                        }}
                      >
                        <CheckCircle2 size={24} color={theme.accent} />
                        <span>{step}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ padding: isPortrait ? '0 34px 38px' : '0 38px 34px' }}>
              <div
                style={{
                  height: isPortrait ? 96 : 88,
                  padding: '0 20px 0 28px',
                  borderRadius: 24,
                  background: theme.cardSubtleSurface,
                  border: frame >= fClickInput && !sent ? `2px solid ${theme.accent}` : theme.border,
                  boxShadow: frame >= fClickInput && !sent ? `0 0 28px ${theme.accentGlow}` : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ fontSize: isPortrait ? 32 : 28, fontWeight: 700, color: sent ? theme.inkMuted : theme.inkPrimary }}>
                  {sent ? '指令已发送...' : typedText || '点击输入你想让 AI 帮忙做的事...'}
                  {showCaret && (
                    <span
                      style={{
                        display: 'inline-block',
                        width: 3,
                        height: 32,
                        background: theme.accent,
                        marginLeft: 4,
                        verticalAlign: 'middle',
                      }}
                    />
                  )}
                </div>

                <div
                  style={{
                    width: 62,
                    height: 62,
                    borderRadius: 18,
                    background: visibleChars > 0 && !sent ? theme.accent : theme.accentSoft,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: visibleChars > 0 && !sent ? '#FFFFFF' : theme.accent,
                  }}
                >
                  <Send size={28} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {inputRipple > 0 && (
          <div
            style={{
              position: 'absolute',
              left: inputX - 30,
              top: targetY - 30,
              width: 60,
              height: 60,
              borderRadius: '50%',
              border: `3px solid ${theme.accent}`,
              transform: `scale(${inputRipple})`,
              opacity: 1.5 - inputRipple,
              pointerEvents: 'none',
            }}
          />
        )}
        {sendRipple > 0 && (
          <div
            style={{
              position: 'absolute',
              left: sendX - 30,
              top: targetY - 30,
              width: 60,
              height: 60,
              borderRadius: '50%',
              border: `3px solid ${theme.accent}`,
              transform: `scale(${sendRipple})`,
              opacity: 1.5 - sendRipple,
              pointerEvents: 'none',
            }}
          />
        )}

        {cursorOpacity > 0 && (
          <svg
            width="44"
            height="44"
            viewBox="0 0 24 24"
            style={{
              position: 'absolute',
              left: curX,
              top: curY,
              opacity: cursorOpacity,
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
      </GlassPanel>
    </AbsoluteFill>
  );
};
