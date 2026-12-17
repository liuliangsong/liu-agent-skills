# Storyboard & EDL JSON Schemas (6.0 Native Full-Bleed Portrait Edition)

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
      "verticalHookLine1": "普通人从零学 AI",
      "verticalHookLine2": "装好 WorkBuddy 整理桌面",
      "episodeTag": "EP.01 · 从零学 AI",
      "fps": 30,
      "theme": "vision-glass",
      "audioSrc": "episodes/ep01/mixed_master.wav",
      "voiceAudioSrc": "episodes/ep01/clean.wav",
      "bgmVolume": 0,
      "enableSfx": true,
      "subtitleStyle": "dark-pill"
    },
    "chapters": [
      { "id": "ch1", "number": "01", "title": "告别焦虑", "startSec": 0, "endSec": 15 }
    ],
    "scenes": [
      {
        "id": "s1a",
        "chapterId": "ch1",
        "startSec": 0,
        "endSec": 7.5,
        "surface": "light",
        "transition": "zoom-whip",
        "type": "visual-story",
        "props": {
          "imageSrc": "episodes/ep01/plate_1_anxiety.jpg",
          "kicker": "EP.01 · 从零学 AI",
          "headline": "刷到 AI 工具别焦虑！",
          "highlight": "别焦虑",
          "subcopy": "普通人也能一步步轻松上手",
          "kenBurns": "zoom-in",
          "chips": [
            { "label": "告别专业术语", "sublabel": "全程只讲大白话", "triggerSec": 1.2, "tone": "accent" }
          ]
        }
      },
      {
        "id": "s1b",
        "chapterId": "ch1",
        "startSec": 7.5,
        "endSec": 15.0,
        "surface": "midnight",
        "transition": "cube",
        "type": "kinetic-typo",
        "props": {
          "kicker": "新手痛点",
          "lines": ["满屏专业名词", "越看越一头雾水？"],
          "emphasisWord": "一头雾水",
          "subnote": "不知道从哪里下手很正常",
          "mood": "alert"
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

## 3. Supported 6.0 Capabilities
- **Native Full-Bleed Compositions**: `Master16x9` (`1920×1080`) & `Vertical9x16` (`1080×1920`) adapt every scene layout dynamically (`height > width`).
- **Surface Contrast (`SceneItem.surface`)**: `'light' | 'midnight' | 'crimson'`.
- **Scene Transitions (`SceneItem.transition`)**: `'zoom-whip' | 'cube' | 'flip' | 'wipe' | 'iris' | 'slide' | 'fade'`.
- **10 Scene Types**: `visual-story`, `hero-hook`, `workflow-flow`, `asset-showcase`, `metric-compare`, `chapter-card`, `kinetic-typo`, `chat-typing`, `desktop-tidy`, `card-carousel`.
- **Modifiers**: `cameraCues`, `callouts` (`stamp | pill | circle` with `rough` & `burst`).
