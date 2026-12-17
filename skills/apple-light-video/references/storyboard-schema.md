# Storyboard & EDL JSON Schemas (4.0 Voice-Locked Motion + Lottie Edition)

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
      "audioSrc": "episodes/ep01/mixed_master.wav",
      "voiceAudioSrc": "episodes/ep01/clean.wav",
      "bgmVolume": 0,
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
        "endSec": 4.0,
        "type": "hero-hook",
        "props": {
          "badge": "Apple VisionOS 空间液态玻璃",
          "title": "口播录完，动画自动对齐",
          "highlight": "自动对齐",
          "subtitle": "一句话副标题",
          "pills": ["标签1", "标签2"]
        },
        "callouts": [
          {
            "atSec": 2.1,
            "durationSec": 2.0,
            "kind": "stamp",
            "text": "核心亮点",
            "tone": "accent",
            "xPct": 78,
            "yPct": 18,
            "lottie": "star",
            "sfx": "pop.wav"
          }
        ]
      },
      {
        "id": "s2",
        "chapterId": "ch1",
        "startSec": 4.0,
        "endSec": 9.5,
        "type": "card-carousel",
        "props": {
          "heading": "3 步避坑指南",
          "cards": [
            {
              "id": "c1",
              "tag": "01 · 官网渠道",
              "title": "认准官方安装包",
              "body": "核对对应系统版本",
              "tone": "accent",
              "lottie": "check-circle",
              "focusAtSec": 4.1
            },
            {
              "id": "c2",
              "tag": "02 · 安全警告",
              "title": "谨防第三方捆绑软件",
              "body": "切勿从陌生下载站获取",
              "tone": "alert",
              "lottie": "alert-triangle",
              "focusAtSec": 6.8
            }
          ]
        }
      },
      {
        "id": "s3",
        "chapterId": "ch1",
        "startSec": 9.5,
        "endSec": 15.0,
        "type": "asset-showcase",
        "props": {
          "windowTitle": "WorkBuddy 实机导览",
          "mediaType": "image",
          "assetSrc": "episodes/ep01/workbuddy_main.png",
          "focusCues": [
            { "atSec": 10.2, "xPct": 10, "yPct": 10, "wPct": 18.5, "hPct": 29, "label": "功能菜单", "zoomScale": 1.15 },
            { "atSec": 12.6, "xPct": 31, "yPct": 76.5, "wPct": 57, "hPct": 18.5, "label": "主对话输入框", "zoomScale": 1.24 }
          ]
        },
        "cameraCues": [
          { "atSec": 12.6, "scale": 1.08, "xPct": 55, "yPct": 68 }
        ]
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

## 3. Supported 4.0 Scene Types & Capabilities
All 9 scene types in `studio/src/types/storyboard.ts`:
- `hero-hook`
- `workflow-flow` (supports `node.triggerSec` & `node.lottie`)
- `asset-showcase` (`mediaType: "image" | "video" | "mockup"`, `mockupStyle: "timeline" | "cards"`, `lineTriggerSecs[]`, `focusCues[]`)
- `metric-compare` (supports `leftTriggerSec`, `rightTriggerSec`, `badgeTriggerSec`, `left.lottie`, `right.lottie`)
- `chapter-card`
- `kinetic-typo` (`@remotion/motion-blur` `<Trail>` + `@remotion/paths` underline)
- `chat-typing` (supports `clickInputAtSec`, `typeStartSec`, `typeEndSec`, `sendAtSec`, `replyAtSec`)
- `desktop-tidy` (supports `scanStartSec`, `flyStartSec`, `doneAtSec` + Lottie checkmark)
- `card-carousel` (3D tilted frosted glass cards with depth-of-field blur & `focusAtSec` voice sync)

Scene-level modifiers on any `SceneItem`:
- `cameraCues`: `[{ atSec, scale, xPct, yPct }]`
- `callouts`: `[{ atSec, durationSec, kind: "stamp" | "pill" | "circle", text, tone: "accent" | "alert", xPct, yPct, lottie, sfx }]`

Bundled MIT `LottieIconName` icons (`src/assets/lottie/`):
`activity`, `alert-circle`, `alert-triangle`, `check-circle`, `checkmark`, `download`, `explore`, `folder`, `star`, `thumb-up`.
