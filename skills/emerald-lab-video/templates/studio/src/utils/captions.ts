import { Caption } from '@remotion/captions';
import { CaptionItem } from '../types/storyboard';

/** Convert storyboard captions into standard @remotion/captions Caption[] entries. */
export function toRemotionCaptions(items: CaptionItem[]): Caption[] {
  return items.map((item) => ({
    text: item.text,
    startMs: Math.round(item.startSec * 1000),
    endMs: Math.round(item.endSec * 1000),
    timestampMs: Math.round(((item.startSec + item.endSec) / 2) * 1000),
    confidence: 1,
  }));
}
