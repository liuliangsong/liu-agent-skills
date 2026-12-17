# Storyboard & EDL JSON Schemas

## 1. `edl.json` (Input to `pipeline/cut_audio.py`)
```json
{
  "keep": [
    {
      "segment_id": 1,
      "start": 4.2,
      "end": 7.85,
      "text": "轻盈通透的玻璃质感，小红书和抖音极其吸睛",
      "highlight": ["轻盈通透的玻璃质感"]
    }
  ]
}
```
- You can supply `keep_segment_ids: [1, 3, 5]` directly from `transcript.json`, OR supply explicit `keep` objects to override cleaned text and specify `highlight` keywords.

## 2. `render_props.json` (Passed to Remotion `--props`)
Remotion expects `{ "data": StoryboardData }`:

```json
{
  "data": {
    "meta": {
      "title": "Episode Title",
      "verticalHookLine1": "AI 全自动视频模板",
      "verticalHookLine2": "录音丢进去，直接出成片",
      "episodeTag": "EP.01 · VisionGlass",
      "fps": 30,
      "audioSrc": "episodes/ep01/clean.wav"
    },
    "chapters": [
      { "id": "ch1", "number": "01", "title": "核心架构", "startSec": 0, "endSec": 12 }
    ],
    "scenes": [
      {
        "id": "s1",
        "chapterId": "ch1",
        "startSec": 0,
        "endSec": 3.5,
        "type": "hero-hook",
        "props": {
          "badge": "Apple VisionOS 空间液态玻璃",
          "title": "口播录完，动画自动对齐",
          "highlight": "自动对齐",
          "subtitle": "一句话副标题",
          "pills": ["标签1", "标签2"]
        }
      },
      {
        "id": "s2",
        "chapterId": "ch1",
        "startSec": 3.5,
        "endSec": 8.0,
        "type": "workflow-flow",
        "props": {
          "heading": "自动化流程",
          "nodes": [
            { "id": "n1", "label": "原始口播", "sublabel": "直接重说", "icon": "mic" },
            { "id": "n2", "label": "AI精剪", "sublabel": "去重与气口", "icon": "scissors", "active": true },
            { "id": "n3", "label": "动画成片", "sublabel": "多平台导出", "icon": "film" }
          ],
          "footerNote": "可选底部说明"
        }
      },
      {
        "id": "s3",
        "chapterId": "ch1",
        "startSec": 8.0,
        "endSec": 12.0,
        "type": "asset-showcase",
        "props": {
          "windowTitle": "窗口标题",
          "mediaType": "image",
          "assetSrc": "episodes/ep01/screenshot.png",
          "captionTag": "真实实测",
          "focusBox": { "xPct": 10, "yPct": 25, "wPct": 60, "hPct": 30, "label": "重点区域" },
          "zoomScale": 1.08
        }
      }
    ],
    "captions": [
      {
        "startSec": 0.1,
        "endSec": 3.4,
        "text": "合并 aligned_captions.json 中的字幕条目",
        "highlight": ["aligned_captions.json"]
      }
    ]
  }
}
```
Note: `asset-showcase` supports `mediaType: "image" | "video" | "mockup"`, and `metric-compare` / `chapter-card` are also supported (`src/types/storyboard.ts`).
