import { ThemeId } from '../theme/themes';
import { LottieIconName } from '../utils/lottie';

export type SubtitleStyleMode = 'dark-pill' | 'light-glass' | 'minimal';

export type SurfaceTone = 'light' | 'midnight' | 'crimson';

export type SceneTransitionKind =
  | 'zoom-whip'
  | 'whip-pan'
  | 'match-zoom'
  | 'cube'
  | 'flip'
  | 'wipe'
  | 'iris'
  | 'slide'
  | 'fade';

export interface AudioBeatCue {
  atSec: number;
  kind: 'drop' | 'riser' | 'shimmer';
}

export interface StoryboardMeta {
  title: string;
  verticalHookLine1: string;
  verticalHookLine2: string;
  episodeTag: string;
  fps: number;
  theme?: ThemeId;
  audioSrc?: string;
  /** Pure voice track (without BGM) used for clean FFT voice-waveform visuals */
  voiceAudioSrc?: string;
  bgmVolume?: number;
  enableSfx?: boolean;
  subtitleStyle?: SubtitleStyleMode;
  audioBeats?: AudioBeatCue[];
}

export interface ChapterItem {
  id: string;
  number: string;
  title: string;
  startSec: number;
  endSec: number;
}

export interface CameraCue {
  atSec: number;
  scale: number;
  /** Target horizontal focus center in percentage (0-100, default 50) */
  xPct?: number;
  /** Target vertical focus center in percentage (0-100, default 50) */
  yPct?: number;
  /** Use anticipation pullback curve before snapping to target */
  anticipation?: boolean;
}

export interface VoiceCallout {
  atSec: number;
  durationSec?: number;
  kind: 'stamp' | 'pill' | 'circle';
  text: string;
  tone?: 'accent' | 'alert';
  xPct?: number;
  yPct?: number;
  lottie?: LottieIconName;
  sfx?: 'pop.wav' | 'hit.wav' | 'chime.wav' | 'click.wav';
  /** Use authentic hand-drawn Rough.js stroke when kind === 'circle' */
  rough?: boolean;
  /** Trigger celebratory radial particle burst on entry */
  burst?: boolean;
}

export interface HeroHookProps {
  badge?: string;
  title: string;
  highlight?: string;
  subtitle: string;
  pills?: string[];
  /** Show subtle 3D optical refractive glass solids behind the hero card */
  show3D?: boolean;
  /** Optional local or remote Rive .riv animation accent */
  riveSrc?: string;
}

export interface VisualStoryChip {
  label: string;
  sublabel?: string;
  triggerSec?: number;
  tone?: 'accent' | 'alert';
}

export interface VisualStoryProps {
  imageSrc: string;
  /** Plate rendering mode: static image with Ken Burns, RTX 2.5D depth parallax, or dynamic AI I2V video */
  mediaType?: 'image' | 'depth-2.5d' | 'video';
  depthMapSrc?: string;
  videoSrc?: string;
  parallaxStrength?: number;
  kicker?: string;
  headline: string;
  highlight?: string;
  subcopy?: string;
  chips?: VisualStoryChip[];
  surface?: SurfaceTone;
  kenBurns?: 'zoom-in' | 'zoom-out' | 'pan-up';
}

export interface WorkflowNode {
  id: string;
  label: string;
  sublabel?: string;
  icon?: 'mic' | 'sparkles' | 'scissors' | 'film' | 'layers' | 'cpu';
  lottie?: LottieIconName;
  riveSrc?: string;
  active?: boolean;
  triggerSec?: number;
}

export interface WorkflowFlowProps {
  heading?: string;
  nodes: WorkflowNode[];
  footerNote?: string;
}

export interface FocusBox {
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  label?: string;
}

export interface FocusCue extends FocusBox {
  atSec: number;
  zoomScale?: number;
  clickRipple?: boolean;
  roughOutline?: boolean;
  /** Pop out an isolated 3D frosted magnifier card over the active UI target */
  loupe?: boolean;
  loupeZoom?: number;
}

export interface AssetShowcaseProps {
  windowTitle: string;
  assetSrc?: string;
  mediaType?: 'image' | 'video' | 'mockup';
  captionTag?: string;
  focusBox?: FocusBox;
  focusCues?: FocusCue[];
  focusTriggerSec?: number;
  highlightRowIndex?: number;
  zoomScale?: number;
  mockupLines?: string[];
  lineTriggerSecs?: number[];
  mockupHeader?: string;
  mockupStatus?: string;
  mockupStyle?: 'timeline' | 'cards';
}

export interface MetricItem {
  label: string;
  value: string;
  note?: string;
  accent?: boolean;
  lottie?: LottieIconName;
}

export interface MetricCompareProps {
  heading: string;
  left: MetricItem;
  right: MetricItem;
  bottomBadge?: string;
  leftTriggerSec?: number;
  rightTriggerSec?: number;
  badgeTriggerSec?: number;
}

export interface ChapterCardProps {
  number: string;
  title: string;
  subtitle?: string;
}

export interface KineticTypoProps {
  kicker?: string;
  lines: string[];
  emphasisWord?: string;
  subnote?: string;
  mood?: 'accent' | 'alert';
}

export interface ChatTypingProps {
  appTitle: string;
  promptText: string;
  aiSteps: string[];
  statusDone?: string;
  clickInputAtSec?: number;
  typeStartSec?: number;
  typeEndSec?: number;
  sendAtSec?: number;
  replyAtSec?: number;
}

export interface TidyFileItem {
  name: string;
  category: 0 | 1 | 2;
  ext: string;
}

export interface DesktopTidyProps {
  heading: string;
  files: TidyFileItem[];
  folders: [string, string, string];
  doneBadge: string;
  scanStartSec?: number;
  flyStartSec?: number;
  doneAtSec?: number;
  /** Enable deterministic matter-js rigid-body drop physics before magnetic tidy */
  physicsDrop?: boolean;
}

export interface CardCarouselItem {
  id: string;
  tag?: string;
  title: string;
  body: string;
  tone?: 'accent' | 'alert' | 'neutral';
  lottie?: LottieIconName;
  focusAtSec?: number;
}

export interface CardCarouselProps {
  heading: string;
  cards: CardCarouselItem[];
  footerNote?: string;
}

export interface InfiniteStageNode {
  id: string;
  /** World-space coordinate in pixels relative to stage center */
  x: number;
  y: number;
  z?: number;
  rotateY?: number;
  badge?: string;
  title: string;
  highlight?: string;
  body: string;
  metric?: string;
  tone?: 'accent' | 'alert' | 'neutral';
  icon?: 'sparkles' | 'cpu' | 'layers' | 'zap' | 'shield' | 'film';
  focusAtSec?: number;
}

export interface InfiniteStageProps {
  kicker?: string;
  heading?: string;
  nodes: InfiniteStageNode[];
  footerNote?: string;
}

export type SceneType =
  | { type: 'hero-hook'; props: HeroHookProps }
  | { type: 'visual-story'; props: VisualStoryProps }
  | { type: 'workflow-flow'; props: WorkflowFlowProps }
  | { type: 'asset-showcase'; props: AssetShowcaseProps }
  | { type: 'metric-compare'; props: MetricCompareProps }
  | { type: 'chapter-card'; props: ChapterCardProps }
  | { type: 'kinetic-typo'; props: KineticTypoProps }
  | { type: 'chat-typing'; props: ChatTypingProps }
  | { type: 'desktop-tidy'; props: DesktopTidyProps }
  | { type: 'card-carousel'; props: CardCarouselProps }
  | { type: 'infinite-stage'; props: InfiniteStageProps };

export type SceneItem = SceneType & {
  id: string;
  chapterId: string;
  startSec: number;
  endSec: number;
  surface?: SurfaceTone;
  transition?: SceneTransitionKind;
  cameraCues?: CameraCue[];
  callouts?: VoiceCallout[];
  takeaway?: string;
  takeawayTag?: string;
  /** Trigger dramatic BGM silence drop + riser + sub_drop impact at scene entry */
  dramaticDrop?: boolean;
};

export interface WordTiming {
  word: string;
  startSec: number;
  endSec: number;
}

export interface CaptionItem {
  startSec: number;
  endSec: number;
  text: string;
  highlight?: string[];
  words?: WordTiming[];
}

export interface StoryboardData {
  meta: StoryboardMeta;
  chapters: ChapterItem[];
  scenes: SceneItem[];
  captions: CaptionItem[];
}
