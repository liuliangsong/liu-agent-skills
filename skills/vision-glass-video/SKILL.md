---
name: vision-glass-video
description: >-
  Apple VisionOS Spatial Liquid Glass 5.0 flagship video template (#EEF2F9 pastel mist, 3D floor grid, Conic Border Beam, @remotion/three, @remotion/light-leaks, roughjs hand-drawn highlights, @remotion/lottie MIT micro-animations, FFT VoiceVisualizer, 3D CardCarousel, Playwright auto-recording with Screen-Studio focusCues, 9:16 bottom chapter/takeaway dock) with Step 0 auto environment check/installer. Use for 方案7、液态玻璃模板、VisionGlass、口播精剪、AI自媒体视频.
---

# Apple VisionOS 空间液态玻璃风 · VisionGlass 5.0 Cinema VFX & Browser Recorder Skill (`theme: "vision-glass"`)

Self-contained **5.0 Cinema VFX + Automated Browser Recording** video skill with **Step 0 automated environment preflight & smart CUDA/CPU bootstrap**, Python audio rough-cut + sidechain BGM + Playwright/FFmpeg capture pipeline (`./scripts/`), and the bundled 7-theme Remotion 4 template (`./templates/studio/`) featuring:
- **Cinema Transitions & WebGL Atmosphere**: `@remotion/transitions` (`zoom-whip`, `cube`, `flip`, `iris`, `wipe`) + `@remotion/light-leaks` + `@remotion/three` 3D floating geometry (`ThreeHeroAccent`) + 3D perspective floor grid (`SpatialBackground`)
- **Hand-Drawn & Particle VFX**: `roughjs` + `@remotion/paths` (`RoughAnnotation` highlighter, red circles, boxes), radial celebration particles (`SparkBurst`), Conic Border Beam & Glass Sheen (`GlassPanel`)
- **Lottie & Voice-Locked Motion**: `@remotion/lottie` + MIT `react-useanimations` (`src/assets/lottie/*.json`), FFT `VoiceVisualizer`, 3D `CardCarouselScene`, `CameraRig` `cameraCues`, per-element `triggerSec` cues, and timed `VoiceCalloutOverlay`
- **9:16 Bottom Editorial Dock**: live 4-chapter stepper + dynamic frosted `takeaway` card + overall progress track (eliminating empty vertical void while keeping clear of Douyin/XHS platform UI)
- **Automated Web & App Capture (`scripts/record_browser.py`, `scripts/capture_window.py`)**: Playwright automated browser walkthrough recorder exporting frame-accurate H.264 MP4s + exact DOM `focusCues` coordinates for Screen-Studio pointer glide & spotlight zoom

Locked Remotion theme ID: **`vision-glass`** (set `"theme": "vision-glass"` inside `meta` of `storyboard.json`).

- Design concept reference: [skin_7_vision_glass.png](./resources/skin_7_vision_glass.png)
- Verified Remotion render reference: [render_7_vision_glass.png](./resources/render_7_vision_glass.png)

## Step 0: Environment Preflight & Smart One-Click Bootstrap

Before running transcription or rendering, **always run a read-only check first** against the target workspace (use `E:\ai自媒体` if present, otherwise `./ai-video-workspace`):

```powershell
python ./scripts/setup_env.py --check --workspace <workspace> --json
```

- If `ready` is `true`, skip installation and proceed to **Step 1**.
- If `ready` is `false`:
  1. Tell the user clearly which items in `missing` will be installed and the detected profile (`gpu-cuda124` ~2.6 GB if an NVIDIA GPU is present, or `cpu-lightweight` ~250 MB if no NVIDIA GPU is detected).
  2. Confirm with the user, then run `python ./scripts/setup_env.py --install --workspace <workspace>`.

## Steps 1–5: Production Workflow

### Step 1: Prepare Episode Workspace & Automated Web/App Recordings
Create `<workspace>/episodes/<slug>/` with `raw/`, `assets/`, and `output/`.
- **Web walkthrough recording (`scripts/record_browser.py`)** using local Chrome/Edge + Playwright (auto-exports MP4 + normalized `focusCues` DOM bounding boxes):
  ```powershell
  <venv-python> ./scripts/record_browser.py --script <actions.json> --output-video <workspace>/episodes/<slug>/assets/web_demo.mp4 --output-events <workspace>/episodes/<slug>/assets/web_events.json --screenshots-dir <workspace>/episodes/<slug>/assets
  ```
- **Desktop app screenshot / recording (`scripts/capture_window.py`)** with optional privacy mask:
  ```powershell
  <venv-python> ./scripts/capture_window.py --process WorkBuddy --mode screenshot --mask 52,766,115,34 --output <workspace>/studio/public/episodes/<slug>/app_main.png
  ```

### Step 2: Smart Voiceover Transcription (`scripts/transcribe.py`)
```powershell
<venv-python> ./scripts/transcribe.py --input <workspace>/episodes/<slug>/raw/voice.wav --output <workspace>/episodes/<slug>/output/transcript.json
```

### Step 3: Retake Removal, Splicing & Sidechain BGM Mixing (`scripts/cut_audio.py` + `scripts/mix_audio.py`)
Inspect `transcript.txt`, drop retakes/flubs/filler words/long silences into `edl.json`, confirm with the user, and run:
```powershell
<venv-python> ./scripts/cut_audio.py --input <workspace>/episodes/<slug>/raw/voice.wav --edl <workspace>/episodes/<slug>/output/edl.json --transcript <workspace>/episodes/<slug>/output/transcript.json --output-audio <workspace>/episodes/<slug>/output/clean.wav --output-captions <workspace>/episodes/<slug>/output/aligned_captions.json
```
Optional true voice-ducked BGM mix (`mixed_master.wav`, set `bgmVolume: 0` when pre-mixed, and point `voiceAudioSrc` to `episodes/<slug>/clean.wav`):
```powershell
<venv-python> ./scripts/mix_audio.py --voice <workspace>/episodes/<slug>/output/clean.wav --bgm <workspace>/studio/public/sfx/bgm_ambient.mp3 --output <workspace>/episodes/<slug>/output/mixed_master.wav
```

### Step 4: Author 5.0 `storyboard.json` (`theme: "vision-glass"`)
Read [design-tokens.md](./references/design-tokens.md) and [storyboard-schema.md](./references/storyboard-schema.md).
- Preserve `words[]` on captions and bind exact `startSec` timestamps to `triggerSec`, `focusAtSec`, `focusCues` (`clickRipple`, `roughOutline`), `cameraCues`, and `callouts` (`rough`, `burst`).
- Populate concise `takeawayTag` & `takeaway` on every scene so the 9:16 bottom editorial dock stays informative and cohesive.

### Step 5: Render Multi-Platform Outputs
Inside `<workspace>/studio`:
```powershell
pnpm run typecheck
pnpm exec remotion render Vertical9x16 ../episodes/<slug>/output/vertical_9x16.mp4 --props=../episodes/<slug>/output/render_props.json
pnpm exec remotion render Master16x9 ../episodes/<slug>/output/master_16x9.mp4 --props=../episodes/<slug>/output/render_props.json
pnpm exec remotion still Cover3x4 ../episodes/<slug>/output/cover_3x4.png --props=../episodes/<slug>/output/render_props.json
```
