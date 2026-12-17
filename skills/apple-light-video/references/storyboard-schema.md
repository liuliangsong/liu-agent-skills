# Storyboard & EDL JSON Schemas (5.0 Cinema VFX + Browser Recorder Edition)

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
        "transition": "zoom-whip",
        "takeawayTag": "核心亮点",
        "takeaway": "口播自动精剪 + 3D 玻璃特效一步到位",
        "type": "hero-hook",
        "props": {
          "badge": "Apple VisionOS 空间液态玻璃",
          "title": "口播录完，动画自动对齐",
          "highlight": "自动对齐",
          "subtitle": "一句话副标题",
          "pills": ["标签1", "标签2"],
          "show3D": true
        },
        "callouts": [
          {
            "atSec": 2.1,
            "durationSec": 2.0,
            "kind": "circle",
            "rough": true,
            "burst": true,
            "text": "零基础也能学会",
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
        "endSec": 10.0,
        "transition": "cube",
        "takeawayTag": "官网实操",
        "takeaway": "Playwright 自动录屏 + Screen-Studio 追焦框选下载按钮",
        "type": "asset-showcase",
        "props": {
          "windowTitle": "WorkBuddy 官网实录",
          "mediaType": "video",
          "assetSrc": "episodes/ep01/workbuddy_web.mp4",
          "focusCues": [
            {
              "atSec": 5.5,
              "xPct": 40.5,
              "yPct": 44.5,
              "wPct": 19.0,
              "hPct": 9.2,
              "label": "点击立即下载电脑版",
              "zoomScale": 1.24,
              "clickRipple": true,
              "roughOutline": true
            }
          ]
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

## 3. Supported 5.0 Transitions, Scene Types & VFX Capabilities
- **Scene Transitions (`SceneItem.transition`)**: `'zoom-whip' | 'cube' | 'flip' | 'wipe' | 'iris' | 'slide' | 'fade'`
- **9 Scene Types**: `hero-hook` (`show3D`, Rough highlighter), `workflow-flow` (`triggerSec`, `lottie`), `asset-showcase` (`image | video | mockup`, `focusCues` with `clickRipple` & `roughOutline`), `metric-compare` (`leftTriggerSec`, `rightTriggerSec`, `badgeTriggerSec`, `lottie`), `chapter-card`, `kinetic-typo` (`@remotion/motion-blur` `<Trail>` + `@remotion/paths`), `chat-typing` (`typeStartSec`, `sendAtSec`, `replyAtSec`, `SparkBurst`), `desktop-tidy` (`flyStartSec`, `doneAtSec`, `SparkBurst` + Lottie checkmark), `card-carousel` (3D tilted perspective carousel with `focusAtSec`).
- **Scene Modifiers**: `cameraCues` (`{ atSec, scale, xPct, yPct }`), `callouts` (`stamp | pill | circle` with `rough` & `burst`), `takeawayTag` + `takeaway` (9:16 bottom editorial dock).
- **Bundled MIT `LottieIconName` icons**: `activity`, `alert-circle`, `alert-triangle`, `check-circle`, `checkmark`, `download`, `explore`, `folder`, `star`, `thumb-up`.
