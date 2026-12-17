import { ThemeId } from '../theme/themes';

export type SubtitleStyleMode = 'dark-pill' | 'light-glass' | 'minimal';

export interface StoryboardMeta {
  title: string;
  verticalHookLine1: string;
  verticalHookLine2: string;
  episodeTag: string;
  fps: number;
  theme?: ThemeId;
  audioSrc?: string;
  bgmVolume?: number;
  enableSfx?: boolean;
  subtitleStyle?: SubtitleStyleMode;
}

export interface ChapterItem {
  id: string;
  number: string;
  title: string;
  startSec: number;
  endSec: number;
}

export interface HeroHookProps {
  badge?: string;
  title: string;
  highlight?: string;
  subtitle: string;
  pills?: string[];
}

export interface WorkflowNode {
  id: string;
  label: string;
  sublabel?: string;
  icon?: 'mic' | 'sparkles' | 'scissors' | 'film' | 'layers' | 'cpu';
  active?: boolean;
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

export interface AssetShowcaseProps {
  windowTitle: string;
  assetSrc?: string;
  mediaType?: 'image' | 'video' | 'mockup';
  captionTag?: string;
  focusBox?: FocusBox;
  zoomScale?: number;
  mockupLines?: string[];
  mockupHeader?: string;
  mockupStatus?: string;
  mockupStyle?: 'timeline' | 'cards';
}

export interface MetricItem {
  label: string;
  value: string;
  note?: string;
  accent?: boolean;
}

export interface MetricCompareProps {
  heading: string;
  left: MetricItem;
  right: MetricItem;
  bottomBadge?: string;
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
}

export type SceneType =
  | { type: 'hero-hook'; props: HeroHookProps }
  | { type: 'workflow-flow'; props: WorkflowFlowProps }
  | { type: 'asset-showcase'; props: AssetShowcaseProps }
  | { type: 'metric-compare'; props: MetricCompareProps }
  | { type: 'chapter-card'; props: ChapterCardProps }
  | { type: 'kinetic-typo'; props: KineticTypoProps }
  | { type: 'chat-typing'; props: ChatTypingProps }
  | { type: 'desktop-tidy'; props: DesktopTidyProps };

export type SceneItem = SceneType & {
  id: string;
  chapterId: string;
  startSec: number;
  endSec: number;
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
