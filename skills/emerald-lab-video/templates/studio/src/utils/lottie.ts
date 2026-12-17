import type { LottieAnimationData } from '@remotion/lottie';
import activityJson from '../assets/lottie/activity.json';
import alertCircleJson from '../assets/lottie/alert-circle.json';
import alertTriangleJson from '../assets/lottie/alert-triangle.json';
import checkCircleJson from '../assets/lottie/check-circle.json';
import checkmarkJson from '../assets/lottie/checkmark.json';
import downloadJson from '../assets/lottie/download.json';
import exploreJson from '../assets/lottie/explore.json';
import folderJson from '../assets/lottie/folder.json';
import starJson from '../assets/lottie/star.json';
import thumbUpJson from '../assets/lottie/thumb-up.json';

export type LottieIconName =
  | 'activity'
  | 'alert-circle'
  | 'alert-triangle'
  | 'check-circle'
  | 'checkmark'
  | 'download'
  | 'explore'
  | 'folder'
  | 'star'
  | 'thumb-up';

export const LOTTIE_ASSETS: Record<LottieIconName, LottieAnimationData> = {
  activity: activityJson as unknown as LottieAnimationData,
  'alert-circle': alertCircleJson as unknown as LottieAnimationData,
  'alert-triangle': alertTriangleJson as unknown as LottieAnimationData,
  'check-circle': checkCircleJson as unknown as LottieAnimationData,
  checkmark: checkmarkJson as unknown as LottieAnimationData,
  download: downloadJson as unknown as LottieAnimationData,
  explore: exploreJson as unknown as LottieAnimationData,
  folder: folderJson as unknown as LottieAnimationData,
  star: starJson as unknown as LottieAnimationData,
  'thumb-up': thumbUpJson as unknown as LottieAnimationData,
};

function hexToRgba01(hex: string): [number, number, number, number] {
  const cleaned = hex.replace('#', '').trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : cleaned;
  const num = Number.parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(num)) {
    return [0.145, 0.388, 0.922, 1];
  }
  const r = ((num >> 16) & 255) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;
  return [r, g, b, 1];
}

function patchColorsInNode(node: unknown, rgba: [number, number, number, number]): void {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) patchColorsInNode(item, rgba);
    return;
  }
  const obj = node as Record<string, unknown>;
  if ((obj.ty === 'st' || obj.ty === 'fl') && obj.c && typeof obj.c === 'object') {
    const colorProp = obj.c as Record<string, unknown>;
    if (colorProp.a === 0 && Array.isArray(colorProp.k)) {
      colorProp.k = [...rgba];
    } else if (colorProp.a === 1 && Array.isArray(colorProp.k)) {
      for (const kf of colorProp.k) {
        if (kf && typeof kf === 'object') {
          const kfObj = kf as Record<string, unknown>;
          if (Array.isArray(kfObj.s)) kfObj.s = [...rgba];
          if (Array.isArray(kfObj.e)) kfObj.e = [...rgba];
        }
      }
    }
  }
  for (const val of Object.values(obj)) {
    if (val && typeof val === 'object') {
      patchColorsInNode(val, rgba);
    }
  }
}

/**
 * Deep-clone a Lottie animation and recolor strokes/fills to match the active theme color.
 */
export function recolorLottie(data: LottieAnimationData, hexColor?: string): LottieAnimationData {
  if (!hexColor) return data;
  const cloned = JSON.parse(JSON.stringify(data)) as LottieAnimationData;
  patchColorsInNode(cloned.layers, hexToRgba01(hexColor));
  return cloned;
}
