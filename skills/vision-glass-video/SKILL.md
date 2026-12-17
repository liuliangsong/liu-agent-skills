---
name: vision-glass-video
description: >-
  Apple VisionOS Spatial Liquid Glass 8.1 Studio Pro Master Engine (RTX 4060 Blender Cycles OptiX prismatic dispersion 3D B-roll, InfiniteStage continuous 3D camera flight + SVG directional motion blur, Cinema Audio Emotion Engine with BGM silence drop + riser/sub-drop, DaVinci FCPXML & JianYing draft exporter, GLSL Liquid Silk shader, optical Three.js glass, Split-Text mask reveal, Screen-Studio 3D Pop-out Loupe, RTX 4060 Depth Anything V2 2.5D parallax, matter-js rigid-body physics, @remotion/rive, Playwright auto-recording) with Step 0 auto environment check/installer. Use for 方案7、方案8、液态玻璃模板、VisionGlass、口播精剪、AI自媒体视频.
---

# Apple VisionOS 空间液态玻璃风 · VisionGlass 8.1 Studio Pro (`theme: "vision-glass"`)

All 7 theme skills run on the **same unified VisionGlass 8.1 Studio Pro Multi-Engine Pipeline**, while each template enforces its own **independent architectural design system** (`ThemeStyleProfile`: bespoke card chrome, typography family, layout alignment, backdrop geometry, subtitle chrome, and transition style) locked to `theme: "vision-glass"` and `--theme vision-glass`:

- **8.1 P1 · RTX 4060 Blender Cycles OptiX Prismatic 3D (`scripts/gen_blender_3d.py --theme vision-glass`)**: headless `bpy` script renders 3-channel RGB dispersion crystal glass, titanium bezels, camera-invisible contrast flags/strips, and cyclorama floors tuned natively to `vision-glass`.
- **8.1 P2 · `InfiniteStageScene` + Velocity SVG Directional Motion Blur (`whip-pan`, `match-zoom`)**: continuous 3D spatial camera flight with AE anticipation/overshoot curves, depth-layered parallax shards, and peripheral DoF.
- **8.1 P3 · Cinema Audio Emotion Engine (`CinematicAudioLayer` + `scripts/gen_sfx.py`)**: auto-ducks ambient BGM into `0.40s` dramatic silence pockets ahead of `dramaticDrop` / `kinetic-typo` beats, paired with `riser.wav`, `sub_drop.wav`, `shimmer_glass.wav`, and `typing_mech.wav`.
- **8.1 P4 · Hybrid NLE Hand-off (`scripts/export_nle.py`)**: exports **FCPXML 1.10** (`timeline.fcpxml` for DaVinci Resolve / Final Cut) and **JianYing Pro Draft JSON** preserving cut beats, camera cues, chapters, and captions.
- **7.0 Core Engine Included**: Theme-adaptive `LiquidSilkShader` GLSL backdrop, optical `ThreeHeroAccent`, `SplitTextReveal` choreography, Screen-Studio 3D `loupe` Pop-out Magnifier + Bezier trail cursor, RTX GPU `DepthParallaxPlate` (`scripts/gen_depth.py`), deterministic `matter-js` physics, `@remotion/rive` `RiveBadge`, and Playwright `record_browser.py` / `capture_window.py`.

Locked Remotion theme ID: **`vision-glass`** (set `"theme": "vision-glass"` in `storyboard.json` `meta`).

- Design concept reference: [skin_7_vision_glass.png](./resources/skin_7_vision_glass.png)
- Verified 8.1 Remotion render preview: [render_7_vision_glass.png](./resources/render_7_vision_glass.png)
- 6-second 8.1 Showcase Demo Video (with SFX): [demo_7_vision_glass.mp4](./resources/demo_7_vision_glass.mp4)

![8.1 动态演示预览](./resources/demo_7_vision_glass.gif)

## Step 0: Environment Preflight & Smart One-Click Bootstrap

```powershell
python ./scripts/setup_env.py --check --workspace <workspace> --json
```

- If `ready` is `true`, proceed to **Steps 1–5**.
- If `ready` is `false`, confirm with the user and run `python ./scripts/setup_env.py --install --workspace <workspace>` (detects NVIDIA CUDA vs lightweight CPU, sets up `.venv`, `studio/node_modules`, and `public/sfx`).

## Steps 1–5: Production Workflow

1. **Generate Theme-Matched 3D B-Roll, Depth Maps & Real Captures**:
   - RTX Cycles 3D B-roll: `<venv-python> ./scripts/gen_blender_3d.py --preset prism-orbit --theme vision-glass --out <out.mp4>`
   - Browser walkthrough MP4 + DOM `focusCues`: `<venv-python> ./scripts/record_browser.py ...`
   - Desktop app capture with privacy mask: `<venv-python> ./scripts/capture_window.py ...`
   - 2.5D depth maps on RTX GPU: `<venv-python> ./scripts/gen_depth.py --input plate.jpg --output plate_depth.png`
2. **Transcribe (`scripts/transcribe.py`)**: RTX GPU `faster-whisper` (`large-v3-turbo`).
3. **Cut Flubs & Sidechain BGM (`scripts/cut_audio.py`, `scripts/mix_audio.py`)**: produce `clean.wav`, `aligned_captions.json`, and `mixed_master.wav`.
4. **Author 8.1 `storyboard.json` (`theme: "vision-glass"`) + Export NLE Project**: see [storyboard-schema.md](./references/storyboard-schema.md) and [design-tokens.md](./references/design-tokens.md); run `export_nle.py` for DaVinci / JianYing hand-off.
5. **Typecheck, Visual Audit & Render**: `pnpm run typecheck`, inspect preview stills via `read_file`, then render `Vertical9x16`, `Master16x9`, and `Cover3x4`.
