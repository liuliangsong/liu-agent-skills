---
name: vision-glass-video
description: >-
  Apple VisionOS Spatial Liquid Glass 6.0 flagship video template (native full-bleed 9:16 portrait & 16:9 landscape, Light/Midnight/Crimson contrast rhythm, bespoke 3D VisionOS plates via VisualStoryScene, @remotion/three, @remotion/light-leaks, roughjs, @remotion/lottie, FFT VoiceVisualizer, 3D CardCarousel, Playwright auto-recording) with Step 0 auto environment check/installer. Use for 方案7、液态玻璃模板、VisionGlass、口播精剪、AI自媒体视频.
---

# Apple VisionOS 空间液态玻璃风 · VisionGlass 6.0 Native Full-Bleed Cinema Skill (`theme: "vision-glass"`)

Self-contained **6.0 Native Full-Bleed Cinema + Bespoke 3D Visuals + Browser Recorder** video skill with **Step 0 automated environment preflight & smart CUDA/CPU bootstrap**, Python audio rough-cut + sidechain BGM + Playwright/FFmpeg capture pipeline (`./scripts/`), and the bundled 7-theme Remotion 4 template (`./templates/studio/`) featuring:
- **Native Full-Bleed `9:16` Portrait Engine**: `Vertical9x16` renders all scenes natively at `1080×1920` edge-to-edge (no shrunk 16:9 box, no redundant frozen header/footer) with floating 4-segment chapter progress bar, clean high-contrast `dark-pill` subtitles, and FFT speech waveform
- **Light / Midnight / Crimson Contrast Rhythm**: `SceneSurfaceBackdrop` dynamically flips full-bleed dark sapphire (`midnight`) or crimson (`crimson`) backdrops for kinetic impact & chapter bumpers while keeping `vision-glass` airy pearl-mist (`light`) for clean workflows
- **`VisualStoryScene` + Bespoke 3D Visual Plates**: generate text-free Apple VisionOS 3D illustrations paired with directional contrast scrims, Ken Burns motion, Rough.js highlighters, and cue-illuminated floating glass chips
- **Zero-Blank Cue Illumination + Screen-Studio Pan/Zoom**: `MetricCompare`, `WorkflowFlow`, and `VisualStory` render all cards immediately in clean preview and illuminate them on exact spoken `triggerSec` timestamps; `AssetShowcase` pans & zooms full-width onto real `record_browser.py` / `capture_window.py` UI captures

Locked Remotion theme ID: **`vision-glass`** (set `"theme": "vision-glass"` inside `meta` of `storyboard.json`).

- Design concept reference: [skin_7_vision_glass.png](./resources/skin_7_vision_glass.png)
- Verified Remotion render reference: [render_7_vision_glass.png](./resources/render_7_vision_glass.png)

## Step 0: Environment Preflight & Smart One-Click Bootstrap

Before running transcription or rendering, **always run a read-only check first** against the target workspace:

```powershell
python ./scripts/setup_env.py --check --workspace <workspace> --json
```

- If `ready` is `true`, proceed to **Step 1**.
- If `ready` is `false`, confirm with the user and run `python ./scripts/setup_env.py --install --workspace <workspace>`.

## Steps 1–5: Production Workflow

1. **Prepare Assets & Real Captures (`scripts/record_browser.py`, `scripts/capture_window.py`)**: generate 3–4 bespoke text-free 3D editorial plates (`9:16` / `16:9`) + record real website/app walkthroughs into `<workspace>/studio/public/episodes/<slug>/`.
2. **Transcribe (`scripts/transcribe.py`)**: RTX GPU `faster-whisper` (`large-v3-turbo`) or CPU fallback.
3. **Cut Flubs & Sidechain BGM Mix (`scripts/cut_audio.py`, `scripts/mix_audio.py`)**: produce `clean.wav`, `aligned_captions.json` (preserving `words[]`), and `mixed_master.wav`.
4. **Author 6.0 `storyboard.json` (`theme: "vision-glass"`)**: read [design-tokens.md](./references/design-tokens.md) and [storyboard-schema.md](./references/storyboard-schema.md). Alternate `surface: "light" | "midnight" | "crimson"` across all 10 scene types (`visual-story`, `hero-hook`, `workflow-flow`, `asset-showcase`, `metric-compare`, `chapter-card`, `kinetic-typo`, `chat-typing`, `desktop-tidy`, `card-carousel`).
5. **Render & Audit**: run `pnpm run typecheck`, render key stills with `remotion still` and inspect visually, then render `Vertical9x16`, `Master16x9`, and `Cover3x4`.
