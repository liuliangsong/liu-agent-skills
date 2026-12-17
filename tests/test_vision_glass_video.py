import json
import re
import sys
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SKILLS_ROOT = REPO_ROOT / "skills"
SCRIPTS_DIR = SKILLS_ROOT / "vision-glass-video" / "scripts"
DOCS_IMG_DIR = REPO_ROOT / "docs" / "vision-glass-video"

sys.dont_write_bytecode = True
sys.path.insert(0, str(SCRIPTS_DIR))
import cut_audio  # noqa: E402
import setup_env  # noqa: E402

VIDEO_SKILLS = {
    "linear-dark-video": "linear-dark",
    "apple-light-video": "apple-light",
    "warm-graphite-video": "warm-graphite",
    "ivory-editorial-video": "ivory-editorial",
    "monochrome-vercel-video": "monochrome-vercel",
    "vision-glass-video": "vision-glass",
    "emerald-lab-video": "emerald-lab",
}


class VisionGlassSkillTests(unittest.TestCase):
    def test_all_seven_video_skills_and_frontmatter(self) -> None:
        for slug, theme_id in VIDEO_SKILLS.items():
            s_dir = SKILLS_ROOT / slug
            skill_md = s_dir / "SKILL.md"
            self.assertTrue(skill_md.is_file(), f"SKILL.md must exist for {slug}")
            text = skill_md.read_text(encoding="utf-8")
            self.assertTrue(text.startswith("---\n"), f"YAML frontmatter missing in {slug}")
            self.assertIn(f"name: {slug}", text)
            self.assertIn("description:", text)
            self.assertIn("setup_env.py", text)
            self.assertIn(theme_id, text)
            self.assertIn("8.1 Studio Pro", text)
            self.assertIn("gen_blender_3d.py", text)
            self.assertIn("export_nle.py", text)
            self.assertIn("InfiniteStageScene", text)
            self.assertNotIn("VisionGlass 2.0", text)

            for rel in [
                "references/design-tokens.md",
                "references/storyboard-schema.md",
                "scripts/setup_env.py",
                "scripts/transcribe.py",
                "scripts/cut_audio.py",
                "scripts/requirements.txt",
                "templates/studio/package.json",
                "templates/studio/src/Root.tsx",
            ]:
                target = s_dir / rel
                self.assertTrue(target.is_file(), f"Missing required skill file in {slug}: {rel}")
                self.assertGreater(target.stat().st_size, 0)
            self.assertFalse((s_dir / "scripts" / "__pycache__").exists(), f"Stray __pycache__ in {slug}")
            for pyf in (s_dir / "scripts").glob("*.py"):
                compile(pyf.read_text(encoding="utf-8"), str(pyf), "exec")

            res_mp4s = list((s_dir / "resources").glob("demo_*.mp4"))
            self.assertGreaterEqual(len(res_mp4s), 1, f"Missing 8.1 demo MP4 in {slug}/resources")
            self.assertGreater(res_mp4s[0].stat().st_size, 100_000)

            res_gifs = list((s_dir / "resources").glob("demo_*.gif"))
            self.assertGreaterEqual(len(res_gifs), 1, f"Missing 8.1 demo GIF in {slug}/resources")
            self.assertGreater(res_gifs[0].stat().st_size, 50_000)
            self.assertLess(res_gifs[0].stat().st_size, 4_500_000)

            reqs = (s_dir / "scripts" / "requirements.txt").read_text(encoding="utf-8")
            self.assertIn("transformers", reqs)
            self.assertIn("pillow", reqs)

            for match in re.findall(r"\]\((\./[^)]+)\)", text):
                self.assertTrue((s_dir / match).exists(), f"Broken link {match} in {slug}/SKILL.md")

        studio_root = SKILLS_ROOT / "vision-glass-video" / "templates" / "studio"
        themes_ts = (studio_root / "src" / "theme" / "themes.ts").read_text(encoding="utf-8")
        for theme_id in VIDEO_SKILLS.values():
            self.assertIn(f"'{theme_id}'", themes_ts)

        pkg = json.loads((studio_root / "package.json").read_text(encoding="utf-8"))
        for dep in ["@remotion/lottie", "@remotion/light-leaks", "@remotion/three", "@remotion/rive", "roughjs", "matter-js"]:
            self.assertIn(dep, pkg.get("dependencies", {}))
        for rel_v7 in [
            "src/components/LottieBadge.tsx",
            "src/components/VoiceVisualizer.tsx",
            "src/components/VoiceCalloutOverlay.tsx",
            "src/components/SceneTimingContext.tsx",
            "src/components/SceneSurfaceBackdrop.tsx",
            "src/components/RoughAnnotation.tsx",
            "src/components/SparkBurst.tsx",
            "src/components/ThreeHeroAccent.tsx",
            "src/components/LiquidSilkShader.tsx",
            "src/components/SplitTextReveal.tsx",
            "src/components/DepthParallaxPlate.tsx",
            "src/components/RiveBadge.tsx",
            "src/components/CinematicAudioLayer.tsx",
            "src/utils/transitions.tsx",
            "src/components/scenes/CardCarouselScene.tsx",
            "src/components/scenes/VisualStoryScene.tsx",
            "src/components/scenes/InfiniteStageScene.tsx",
            "src/assets/lottie/checkmark.json",
            "src/assets/lottie/alert-triangle.json",
            "public/sfx/riser.wav",
            "public/sfx/sub_drop.wav",
            "public/sfx/shimmer_glass.wav",
            "public/sfx/typing_mech.wav",
        ]:
            self.assertTrue((studio_root / rel_v7).is_file(), f"Missing 7.0/8.0 artifact: {rel_v7}")
        for script_name in ["record_browser.py", "capture_window.py", "gen_depth.py", "gen_blender_3d.py", "export_nle.py"]:
            self.assertTrue((SCRIPTS_DIR / script_name).is_file(), f"Missing script: {script_name}")

    def test_setup_env_device_routing(self) -> None:
        cuda_plan = setup_env.resolve_device_plan({"present": True, "name": "RTX 4060"}, "auto")
        self.assertEqual(cuda_plan["device"], "cuda")
        self.assertEqual(cuda_plan["compute_type"], "float16")

        cpu_plan = setup_env.resolve_device_plan({"present": False, "name": None}, "auto")
        self.assertEqual(cpu_plan["device"], "cpu")
        self.assertEqual(cpu_plan["compute_type"], "int8")

        report = setup_env.detect_environment(REPO_ROOT)
        self.assertIn("ready", report)
        self.assertIn("missing", report)

    def test_showcase_and_render_images_exist(self) -> None:
        expected = [
            DOCS_IMG_DIR / "render_16x9.png",
            DOCS_IMG_DIR / "render_9x16.png",
            DOCS_IMG_DIR / "render_cover_3x4.png",
            DOCS_IMG_DIR / "skin_7_vision_glass.png",
            DOCS_IMG_DIR / "themes" / "skin_1_linear_dark.png",
            DOCS_IMG_DIR / "themes" / "skin_2_apple_light.png",
            DOCS_IMG_DIR / "themes" / "skin_3_warm_graphite.png",
            DOCS_IMG_DIR / "themes" / "skin_4_vertical_9x16.png",
            DOCS_IMG_DIR / "themes" / "skin_5_ivory_editorial.png",
            DOCS_IMG_DIR / "themes" / "skin_6_monochrome_vercel.png",
            DOCS_IMG_DIR / "themes" / "skin_8_emerald_lab.png",
            DOCS_IMG_DIR / "renders" / "render_1_linear_dark.png",
            DOCS_IMG_DIR / "renders" / "render_2_apple_light.png",
            DOCS_IMG_DIR / "renders" / "render_3_warm_graphite.png",
            DOCS_IMG_DIR / "renders" / "render_5_ivory_editorial.png",
            DOCS_IMG_DIR / "renders" / "render_6_monochrome_vercel.png",
            DOCS_IMG_DIR / "renders" / "render_7_vision_glass.png",
            DOCS_IMG_DIR / "renders" / "render_8_emerald_lab.png",
            DOCS_IMG_DIR / "renders" / "render_vertical_9x16.png",
            DOCS_IMG_DIR / "renders" / "render_vertical_dark_9x16.png",
            DOCS_IMG_DIR / "renders" / "render_cover_3x4.png",
        ]
        for img in expected:
            self.assertTrue(img.is_file(), f"Missing showcase image: {img}")
            self.assertGreater(img.stat().st_size, 1024, f"Unexpectedly small image: {img}")

    def test_demo_storyboard_schema_valid(self) -> None:
        sb_path = (
            SKILLS_ROOT
            / "vision-glass-video"
            / "templates"
            / "studio"
            / "src"
            / "data"
            / "demo-storyboard.json"
        )
        data = json.loads(sb_path.read_text(encoding="utf-8"))
        self.assertIn("meta", data)
        self.assertIn("chapters", data)
        self.assertIn("scenes", data)
        self.assertIn("captions", data)
        self.assertGreaterEqual(len(data["scenes"]), 5)

    def test_cut_audio_resolve_and_filter_builder(self) -> None:
        transcript = {
            "duration": 5.0,
            "segments": [
                {"id": 0, "start": 0.2, "end": 1.2, "text": "重说测试", "words": []},
                {"id": 1, "start": 1.5, "end": 2.8, "text": "第一句", "words": []},
                {"id": 2, "start": 3.0, "end": 4.2, "text": "第二句", "words": []},
            ],
        }
        edl = {"keep": [{"segment_id": 1, "highlight": ["第一句"]}, {"segment_id": 2}]}
        segments = cut_audio.resolve_keep_items(edl, transcript, duration=5.0, pad_sec=0.05)
        self.assertEqual(len(segments), 2)
        self.assertEqual(segments[0]["text"], "第一句")
        self.assertEqual(segments[0]["highlight"], ["第一句"])

        flt, timeline = cut_audio.build_ffmpeg_filter(segments, crossfade_sec=0.02, denoise=True)
        self.assertIn("acrossfade", flt)
        self.assertIn("loudnorm", flt)
        self.assertEqual(len(timeline), 2)
        self.assertAlmostEqual(timeline[0][0], 0.0, places=3)
        self.assertLess(timeline[1][0], timeline[0][1])


if __name__ == "__main__":
    unittest.main()
