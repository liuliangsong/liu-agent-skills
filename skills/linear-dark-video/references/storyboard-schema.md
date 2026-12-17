# Storyboard & EDL JSON Schemas (2.0 Motion + Sound Edition)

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
      "theme": "vision-glass",
      "audioSrc": "episodes/ep01/clean.wav",
      "bgmVolume": 0.12,
      "enableSfx": true,
      "subtitleStyle": "dark-pill"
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
        "endSec": 7.0,
        "type": "kinetic-typo",
        "props": {
          "kicker": "重点提醒",
          "lines": ["安装软件时", "千万别装到 C 盘！"],
          "emphasisWord": "C 盘",
          "subnote": "避免系统盘爆满卡顿",
          "mood": "alert"
        }
      },
      {
        "id": "s3",
        "chapterId": "ch1",
        "startSec": 7.0,
        "endSec": 11.5,
        "type": "chat-typing",
        "props": {
          "appTitle": "WorkBuddy",
          "promptText": "帮我整理电脑桌面",
          "aiSteps": ["扫描桌面文件", "按类型自动归档"],
          "statusDone": "已自动执行 ✓"
        }
      },
      {
        "id": "s4",
        "chapterId": "ch1",
        "startSec": 11.5,
        "endSec": 16.0,
        "type": "desktop-tidy",
        "props": {
          "heading": "凌乱桌面自动归类演示",
          "files": [
            { "name": "工作汇报", "category": 0, "ext": "DOCX" },
            { "name": "桌面截图", "category": 1, "ext": "PNG" },
            { "name": "安装包", "category": 2, "ext": "EXE" }
          ],
          "folders": ["文档资料", "图片截图", "安装包工具"],
          "doneBadge": "桌面已整理完成 ✓"
        }
      }
    ],
    "captions": [
      {
        "startSec": 0.1,
        "endSec": 3.4,
        "text": "合并 aligned_captions.json 中的字幕条目",
        "highlight": ["aligned_captions.json"],
        "words": [
          { "word": "合并", "startSec": 0.1, "endSec": 0.45 }
        ]
      }
    ]
  }
}
```
All 8 scene types supported in `studio/src/types/storyboard.ts`:
`hero-hook`, `workflow-flow`, `asset-showcase` (`mediaType: "image" | "video" | "mockup"`, `mockupStyle: "timeline" | "cards"`), `metric-compare`, `chapter-card`, `kinetic-typo`, `chat-typing`, `desktop-tidy`.
