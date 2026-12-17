# Storyboard & EDL JSON Schemas (7.0 Pure-Light Master Edition)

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
          "mediaType": "depth-2.5d",
          "depthMapSrc": "episodes/ep01/plate_1_anxiety_depth.png",
          "parallaxStrength": 0.04,
          "kicker": "EP.01 · 从零学 AI",
          "headline": "静态 3D 底图，秒变真立体空间",
          "highlight": "真立体空间",
          "subcopy": "Depth Anything V2 实时推算景深，前景玻璃与背景产生真实视差",
          "kenBurns": "zoom-in",
          "chips": [
            { "label": "告别专业术语", "sublabel": "全程只讲大白话", "triggerSec": 1.2, "tone": "accent" }
          ]
        }
      },
      {
        "id": "s4",
        "chapterId": "ch1",
        "startSec": 7.5,
        "endSec": 12.0,
        "surface": "light",
        "transition": "cube",
        "type": "asset-showcase",
        "props": {
          "windowTitle": "WorkBuddy 官网实录",
          "mediaType": "video",
          "assetSrc": "episodes/ep01/workbuddy_web.mp4",
          "focusCues": [
            {
              "atSec": 8.0,
              "xPct": 40.5,
              "yPct": 44.5,
              "wPct": 19.0,
              "hPct": 9.2,
              "label": "2.1x 立体抽离放大镜 · 立即下载",
              "zoomScale": 1.16,
              "clickRipple": true,
              "roughOutline": true,
              "loupe": true,
              "loupeZoom": 2.1
            }
          ]
        }
      },
      {
        "id": "s11",
        "chapterId": "ch1",
        "startSec": 12.0,
        "endSec": 16.0,
        "surface": "light",
        "transition": "flip",
        "type": "desktop-tidy",
        "props": {
          "heading": "Matter.js 刚体物理掉落 → 磁力归档",
          "physicsDrop": true,
          "files": [
            { "name": "工作方案", "category": 0, "ext": "DOCX" }
          ],
          "folders": ["文档资料", "图片截图", "安装包工具"],
          "doneBadge": "第一件小事 · 自动整理完成"
        }
      }
    ],
    "captions": []
  }
}
```

## 3. VisionGlass 7.0 Capabilities Reference
- **P0**: `LiquidSilkShader` (GLSL WebGL backdrop), `ThreeHeroAccent` (`MeshPhysicalMaterial` refractive glass), `SplitTextReveal` (staggered mask reveal + focus de-blur), unified pure-light aesthetic (`surface: "light"`).
- **P1**: `AssetShowcaseScene` 3D tilt, `loupe: true` (`loupeZoom`) 2.1× floating Pop-out Magnifier + curved SVG callout line, Bezier arc cursor with ghost trail & click press.
- **P2**: `DepthParallaxPlate` + `pipeline/gen_depth.py` (RTX GPU Depth Anything V2) for `mediaType: "depth-2.5d"`; `DesktopTidyScene` `physicsDrop: true` (`matter-js` deterministic collision pile).
- **P3**: `RiveBadge` (`@remotion/rive` `.riv` slot via `riveSrc`) + `VisualStoryScene` `mediaType: "video"` (`videoSrc` for AI I2V B-roll).
