import json
import sys
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SKILL_ROOT = REPO_ROOT / "skills" / "vision-glass-video"
SCRIPTS_DIR = SKILL_ROOT / "scripts"
DOCS_IMG_DIR = REPO_ROOT / "docs" / "vision-glass-video"

sys.path.insert(0, str(SCRIPTS_DIR))
import cut_audio  # noqa: E402


class VisionGlassSkillTests(unittest.TestCase):
    def test_skill_frontmatter_and_required_files(self) -> None:
        skill_md = SKILL_ROOT / "SKILL.md"
        self.assertTrue(skill_md.is_file(), "SKILL.md must exist")
        text = skill_md.read_text(encoding="utf-8")
        self.assertTrue(text.startswith("---\n"), "SKILL.md must start with YAML frontmatter")
        self.assertIn("name: vision-glass-video", text)
        self.assertIn("description:", text)

        for rel in [
            "references/design-tokens.md",
            "references/storyboard-schema.md",
            "resources/skin_7_vision_glass.png",
            "scripts/transcribe.py",
            "scripts/cut_audio.py",
            "scripts/requirements.txt",
            "templates/studio/package.json",
            "templates/studio/src/Root.tsx",
        ]:
            target = SKILL_ROOT / rel
            self.assertTrue(target.is_file(), f"Missing required skill file: {rel}")
            self.assertGreater(target.stat().st_size, 0, f"Empty skill file: {rel}")

    def test_showcase_images_exist(self) -> None:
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
        ]
        for img in expected:
            self.assertTrue(img.is_file(), f"Missing showcase image: {img}")
            self.assertGreater(img.stat().st_size, 1024, f"Unexpectedly small image: {img}")

    def test_demo_storyboard_schema_valid(self) -> None:
        sb_path = SKILL_ROOT / "templates" / "studio" / "src" / "data" / "demo-storyboard.json"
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
