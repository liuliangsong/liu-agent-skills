---
name: monochrome-vercel-video
description: >-
  Vercel / Nothing Tech monochrome minimalist 2.0 video template (pure black #000000, crosshair grid, signal red #EF4444, SFX/BGM, transitions, karaoke captions) with Step 0 auto environment check/installer. Use for 极致黑白风、Vercel风、强对比短平快观点视频.
---

# Vercel / Nothing 极致黑白风 · VisionGlass 2.0 AI Video Skill (`theme: "monochrome-vercel"`)

Self-contained 8.0 Studio Pro Hybrid VFX video skill with **Step 0 automated environment preflight & smart CUDA/CPU bootstrap**, Python audio rough-cut pipeline (`./scripts/`), procedural SFX & ambient BGM (`./scripts/gen_sfx.py`), and the bundled 7-theme Remotion 4 template (`./templates/studio/`) featuring `@remotion/transitions`, `CameraRig`, word-level karaoke captions, and 8 interactive scene components.

Locked Remotion theme ID: **`monochrome-vercel`** (set `"theme": "monochrome-vercel"` inside `meta` of `storyboard.json`).

- Design concept reference: [skin_6_monochrome_vercel.png](./resources/skin_6_monochrome_vercel.png)
- Verified Remotion render reference: [render_6_monochrome_vercel.png](./resources/render_6_monochrome_vercel.png)

## Step 0: Environment Preflight & Smart One-Click Bootstrap

Before running transcription or rendering, **always run a read-only check first** against the target workspace (use `E:\ai自媒体` if present, otherwise `./ai-video-workspace`):

```powershell
python ./scripts/setup_env.py --check --workspace <workspace> --json
```

- If `ready` is `true`, skip installation and proceed to **Step 1**.
- If `ready` is `false`:
  1. Tell the user clearly which items in `missing` will be installed and the detected profile (`gpu-cuda124` ~2.6 GB if an NVIDIA GPU is present, or `cpu-lightweight` ~250 MB if no NVIDIA GPU is detected).
  2. Confirm with the user, then run `python ./scripts/setup_env.py --install --workspace <workspace>`. This installs missing FFmpeg/Python/Node/pnpm, creates `.venv`, installs CUDA or CPU `faster-whisper`, scaffolds `<workspace>/studio`, runs `pnpm install`, and generates `public/sfx/` sound effects.

## Steps 1–5: Production Workflow

### Step 1: Prepare Episode Workspace
Create `<workspace>/episodes/<slug>/` with `raw/`, `assets/`, and `output/`. Place raw voiceover audio in `raw/` and screenshots/recordings in `assets/`.

### Step 2: Smart Voiceover Transcription (`scripts/transcribe.py`)
```powershell
<venv-python> ./scripts/transcribe.py --input <workspace>/episodes/<slug>/raw/voice.wav --output <workspace>/episodes/<slug>/output/transcript.json
```

### Step 3: Retake Removal, Splicing & Sidechain BGM Mixing (`scripts/cut_audio.py` + `scripts/mix_audio.py`)
Inspect `transcript.txt`, drop retakes/flubs/filler words/long silences into `edl.json`, confirm with the user, and run:
```powershell
<venv-python> ./scripts/cut_audio.py --input <workspace>/episodes/<slug>/raw/voice.wav --edl <workspace>/episodes/<slug>/output/edl.json --transcript <workspace>/episodes/<slug>/output/transcript.json --output-audio <workspace>/episodes/<slug>/output/clean.wav --output-captions <workspace>/episodes/<slug>/output/aligned_captions.json
```

Optional true voice-ducked BGM mix (`mixed_master.wav`, set `bgmVolume: 0` when pre-mixed):
```powershell
<venv-python> ./scripts/mix_audio.py --voice <workspace>/episodes/<slug>/output/clean.wav --bgm <workspace>/studio/public/sfx/bgm_ambient.mp3 --output <workspace>/episodes/<slug>/output/mixed_master.wav
```

### Step 4: Author 8.0 `storyboard.json` (`Noto Sans SC` + `@remotion/motion-blur` + `@remotion/paths` + `@remotion/noise`) (`theme: "monochrome-vercel"`)
Read [design-tokens.md](./references/design-tokens.md) and [storyboard-schema.md](./references/storyboard-schema.md).
- Preserve `words[]` on every caption in `aligned_captions.json` for word-by-word karaoke tracking.
- Mix interactive 2.0 scenes (`kinetic-typo`, `chat-typing`, `desktop-tidy`) with `hero-hook`, `workflow-flow`, `asset-showcase`, `metric-compare`, and `chapter-card` (change scene every 3–8 seconds; set `"theme": "monochrome-vercel"`, `"bgmVolume": 0.12`, `"enableSfx": true`).

### Step 5: Render Multi-Platform Outputs
Inside `<workspace>/studio`:
```powershell
pnpm run typecheck
pnpm exec remotion render Master16x9 ../episodes/<slug>/output/master_16x9.mp4 --props=../episodes/<slug>/output/render_props.json
pnpm exec remotion render Vertical9x16 ../episodes/<slug>/output/vertical_9x16.mp4 --props=../episodes/<slug>/output/render_props.json
pnpm exec remotion still Cover3x4 ../episodes/<slug>/output/cover_3x4.png --props=../episodes/<slug>/output/render_props.json
```


### 4.0 Voice-Locked Motion & `@remotion/lottie` Capabilities
- `@remotion/lottie` + MIT `react-useanimations` icons bundled under `templates/studio/src/assets/lottie/`
- Audio-reactive FFT `VoiceVisualizer` via `@remotion/media-utils` (`meta.voiceAudioSrc`)
- Cue-point `triggerSec`, keyframe `cameraCues`, 3D `card-carousel`, and timed `VoiceCalloutOverlay` (`stamp` / `pill` / `circle`)


### 5.0 Cinema VFX & Automated Recording Capabilities
- `@remotion/three` 3D floating geometry + `SpatialBackground` 3D floor grid + Conic Border Beam & Glass Sheen
- `@remotion/light-leaks` atmospheric overlay + `roughjs` hand-drawn circles/highlighters + `SparkBurst` particle bursts
- Curated `@remotion/transitions` (`zoom-whip`, `cube`, `flip`, `iris`, `wipe`) + 9:16 bottom chapter & takeaway dock
- Automated browser & app capture scripts: `scripts/record_browser.py` & `scripts/capture_window.py`


### 6.0 Native Full-Bleed Portrait & Visual Story Capabilities
- Native `1080×1920` full-bleed `Vertical9x16` layout (`VisualStoryScene` + Light/Midnight/Crimson `SceneSurfaceBackdrop`)
- Zero-blank cue illumination across `MetricCompareScene`, `WorkflowFlowScene`, and `VisualStoryScene`


### 8.0 Studio Pro Hybrid VFX Capabilities
- GLSL Liquid Silk Shader (`LiquidSilkShader.tsx`), Optical 3D Glass (`MeshPhysicalMaterial`), and `SplitTextReveal` choreography
- Screen-Studio 3D Pop-out Loupe Magnifier (`loupe: true`) + Bezier cursor trail
- RTX GPU Depth Anything V2 2.5D Parallax (`gen_depth.py` + `DepthParallaxPlate.tsx`), deterministic `matter-js` physics, and `@remotion/rive` (`RiveBadge.tsx`)


### 8.0 Studio Pro Hybrid VFX Capabilities
- Headless RTX 4060 Blender Cycles OptiX ray-traced 3D glass B-roll (`gen_blender_3d.py`)
- `InfiniteStageScene` continuous 3D camera flights + velocity-coupled SVG directional motion blur (`whip-pan`, `match-zoom`)
- `CinematicAudioLayer` dramatic BGM silence drop + `riser.wav` / `sub_drop.wav` / `shimmer_glass.wav` + DaVinci FCPXML / JianYing exporter (`export_nle.py`)
