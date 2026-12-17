import { ThemeId } from '../theme/themes';

export interface StoryboardMeta {
  title: string;
  verticalHookLine1: string;
  verticalHookLine2: string;
  episodeTag: string;
  fps: number;
  theme?: ThemeId;
  audioSrc?: string;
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

export type SceneType =
  | { type: 'hero-hook'; props: HeroHookProps }
  | { type: 'workflow-flow'; props: WorkflowFlowProps }
  | { type: 'asset-showcase'; props: AssetShowcaseProps }
  | { type: 'metric-compare'; props: MetricCompareProps }
  | { type: 'chapter-card'; props: ChapterCardProps };

export type SceneItem = SceneType & {
  id: string;
  chapterId: string;
  startSec: number;
  endSec: number;
};

export interface CaptionItem {
  startSec: number;
  endSec: number;
  text: string;
  highlight?: string[];
}

export interface StoryboardData {
  meta: StoryboardMeta;
  chapters: ChapterItem[];
  scenes: SceneItem[];
  captions: CaptionItem[];
}
