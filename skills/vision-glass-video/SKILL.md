---
name: vision-glass-video
description: >-
  Apple VisionOS Spatial Liquid Glass 7.0 Pure-Light Master Engine (GLSL Liquid Silk shader, optical Three.js glass solids, Split-Text mask reveal, Screen-Studio 3D Pop-out Loupe Magnifier + Bezier cursor trail, RTX 4060 Depth Anything V2 2.5D depth parallax, matter-js rigid-body physics, @remotion/rive & AI video B-roll slot, Playwright auto-recording) with Step 0 auto environment check/installer. Use for 方案7、液态玻璃模板、VisionGlass、口播精剪、AI自媒体视频.
---

# Apple VisionOS 空间液态玻璃风 · VisionGlass 7.0 Pure-Light Master Skill (`theme: "vision-glass"`)

Self-contained **7.0 Pure-Light Cinema Engine** maintaining cohesive airy Apple VisionOS pearl-mist aesthetics across every frame (no jarring dark/black flips), paired with **Step 0 automated environment preflight**, Python audio rough-cut + sidechain BGM + Playwright web recorder + RTX 4060 Depth Anything V2 pipeline (`./scripts/`), and the bundled 7-theme Remotion 4 template (`./templates/studio/`):

- **P0 · Pure-Light GLSL Liquid Silk + Optical 3D Glass + Motion Choreography**: deterministic WebGL domain-warped FBM liquid silk backdrop (`LiquidSilkShader`), Three.js `MeshPhysicalMaterial` refractive glass solids (`ThreeHeroAccent`), and staggered `SplitTextReveal` mask typography.
- **P1 · Screen-Studio 3D Pop-out Loupe + Bezier Trail Cursor**: `AssetShowcaseScene` dynamically tilts in 3D space toward `focusCues`, extracts a **2.1× zoomed floating glass Loupe Magnifier** linked by an animated SVG curve + Rough.js box, and glides a Bezier-arc pointer with click press & ripple.
- **P2 · RTX 4060 2.5D Depth Parallax + `matter-js` Rigid-Body Physics**: `scripts/gen_depth.py` runs `Depth-Anything-V2-Small-hf` on RTX CUDA to drive `DepthParallaxPlate` stereoscopic GLSL UV displacement; `DesktopTidyScene` pre-bakes deterministic `matter-js` gravity collisions before magnetic folder fly-in.
- **P3 · `@remotion/rive` Vector Runtime + Dynamic AI Video B-Roll Slot**: `RiveBadge` embeds `.riv` state-machine art; `VisualStoryScene` supports `mediaType: "image" | "depth-2.5d" | "video"` (`<OffthreadVideo>` for Wan 2.1 / Kling / Seedance plates).

Locked Remotion theme ID: **`vision-glass`** (keep `surface: "light"` uniformly for pure light VisionOS consistency).

- Design concept reference: [skin_7_vision_glass.png](./resources/skin_7_vision_glass.png)
- Verified Remotion render reference: [render_7_vision_glass.png](./resources/render_7_vision_glass.png)

## Step 0: Environment Preflight & Smart One-Click Bootstrap

```powershell
python ./scripts/setup_env.py --check --workspace <workspace> --json
```

If `ready` is `false`, confirm with the user and run `python ./scripts/setup_env.py --install --workspace <workspace>`.

## Steps 1–5: Production Workflow

1. **Generate Plates, Depth Maps & Real Captures**:
   - Browser walkthrough MP4 + DOM `focusCues`: `<venv-python> ./scripts/record_browser.py ...`
   - Desktop app capture with privacy mask: `<venv-python> ./scripts/capture_window.py ...`
   - 2.5D depth maps on RTX GPU: `<venv-python> ./scripts/gen_depth.py --input plate.jpg --output plate_depth.png`
2. **Transcribe (`scripts/transcribe.py`)**: RTX GPU `faster-whisper` (`large-v3-turbo`).
3. **Cut Flubs & Sidechain BGM (`scripts/cut_audio.py`, `scripts/mix_audio.py`)**: produce `clean.wav`, `aligned_captions.json`, and `mixed_master.wav`.
4. **Author 7.0 `storyboard.json`**: see [storyboard-schema.md](./references/storyboard-schema.md) and [design-tokens.md](./references/design-tokens.md). Keep `"surface": "light"` coherent; wire `depthMapSrc`, `loupe: true`, and `physicsDrop: true`.
5. **Typecheck, Benchmark Audit & Render**: `pnpm run typecheck`, inspect preview stills / short benchmark clip via `read_file`, then render `Vertical9x16`, `Master16x9`, and `Cover3x4`.
