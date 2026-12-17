---
name: vision-glass-video
description: >-
  Apple VisionOS Spatial Liquid Glass 8.0 Studio Pro Master Engine (RTX 4060 Blender Cycles OptiX ray-traced 3D glass B-roll, InfiniteStage continuous 3D camera flight + SVG directional motion blur, Cinema Audio Emotion Engine with BGM silence drop + riser/sub-drop, DaVinci FCPXML & JianYing draft exporter, GLSL Liquid Silk shader, optical Three.js glass, Split-Text mask reveal, Screen-Studio 3D Pop-out Loupe, RTX 4060 Depth Anything V2 2.5D parallax, matter-js rigid-body physics, @remotion/rive, Playwright auto-recording) with Step 0 auto environment check/installer. Use for 方案7、方案8、液态玻璃模板、VisionGlass、口播精剪、AI自媒体视频.
---

# Apple VisionOS 空间液态玻璃风 · VisionGlass 8.0 Studio Pro (`theme: "vision-glass"`)

Self-contained **8.0 Studio Pro Pure-Light Hybrid Engine** uniting automated React/WebGL compositing with local offline RTX 4060 ray-traced 3D, cinema sound design, continuous spatial camera flights, and DaVinci Resolve / JianYing NLE hand-off — strictly preserving airy pure-light Apple VisionOS pearl-mist aesthetics across every frame (no dark/black contrast cutaways):

- **8.0 P1 · Local RTX 4060 Blender Cycles OptiX Ray-Traced 3D B-Roll (`scripts/gen_blender_3d.py`)**: zero-cost headless `bpy` script renders **8.1 Apple hardware-grade 3-channel RGB prismatic dispersion crystal glass**, brushed-titanium bezels, camera-invisible colored studio reflector flags, and seamless pearl cyclorama sweeps (`prism-orbit`, `glass-cards-wave`, `floating-core`) for `VisualStoryScene` `mediaType: "video"`.
- **8.0 P2 · `InfiniteStageScene` + Velocity-Coupled SVG Directional Motion Blur (`whip-pan`, `match-zoom`)**: continuous 3D world-space camera flights with AE-style anticipation/overshoot curves, dynamic perimeter depth-of-field, and zero-overhead directional SVG smear.
- **8.0 P3 · Cinema Audio Emotion Engine (`CinematicAudioLayer` + `scripts/gen_sfx.py`)**: auto-ducks ambient BGM into `0.40s` dramatic silence pockets ahead of `dramaticDrop` / `kinetic-typo` punchlines, paired with procedural `riser.wav`, `sub_drop.wav`, `shimmer_glass.wav`, and `typing_mech.wav`.
- **8.0 P4 · Hybrid NLE Pro Hand-off (`scripts/export_nle.py`)**: exports **FCPXML 1.10** (`timeline.fcpxml` for DaVinci Resolve / Final Cut) and **JianYing Pro Draft JSON** (`draft_content.json` / `draft_meta_info.json`) preserving cut beats, camera cues, chapters, and captions.
- **7.0 Foundation Retained**: GLSL `LiquidSilkShader`, optical `ThreeHeroAccent`, `SplitTextReveal` mask typography, Screen-Studio 3D `loupe` Pop-out Magnifier + Bezier cursor trail, RTX GPU `DepthParallaxPlate` (`scripts/gen_depth.py`), deterministic `matter-js` drop physics, `@remotion/rive` `RiveBadge`, and `record_browser.py` / `capture_window.py`.

Locked Remotion theme ID: **`vision-glass`** (keep `surface: "light"` uniformly for pure light VisionOS consistency).

- Design concept reference: [skin_7_vision_glass.png](./resources/skin_7_vision_glass.png)
- Verified Remotion render reference: [render_7_vision_glass.png](./resources/render_7_vision_glass.png)

## Step 0: Environment Preflight & Smart One-Click Bootstrap

```powershell
python ./scripts/setup_env.py --check --workspace <workspace> --json
```

If `ready` is `false`, confirm with the user and run `python ./scripts/setup_env.py --install --workspace <workspace>`.

## Steps 1–5: Production Workflow

1. **Generate RTX Ray-Traced 3D B-Roll, Depth Maps & Real Captures**:
   - Ray-traced 3D pure-light glass loop: `<venv-python> ./scripts/gen_blender_3d.py --preset prism-orbit --out <out.mp4>`
   - Browser walkthrough MP4 + DOM `focusCues`: `<venv-python> ./scripts/record_browser.py ...`
   - Desktop app capture with privacy mask: `<venv-python> ./scripts/capture_window.py ...`
   - 2.5D depth maps on RTX GPU: `<venv-python> ./scripts/gen_depth.py --input plate.jpg --output plate_depth.png`
2. **Transcribe (`scripts/transcribe.py`)**: RTX GPU `faster-whisper` (`large-v3-turbo`).
3. **Cut Flubs & Sidechain BGM (`scripts/cut_audio.py`, `scripts/mix_audio.py`)**: produce `clean.wav`, `aligned_captions.json`, and `mixed_master.wav`.
4. **Author 8.0 `storyboard.json` + Export NLE Project**: see [storyboard-schema.md](./references/storyboard-schema.md). Use `infinite-stage`, `whip-pan`, `match-zoom`, `dramaticDrop: true`, and `export_nle.py` for DaVinci/JianYing hand-off.
5. **Typecheck, Benchmark Audit & Render**: `pnpm run typecheck`, inspect preview stills / short benchmark clip via `read_file`, then render `Vertical9x16`, `Master16x9`, and `Cover3x4`.
