"""Export VisionGlass Storyboard JSON to DaVinci Resolve / FCPX FCPXML 1.10 and JianYing Pro Draft JSON."""

from __future__ import annotations

import argparse
import json
import time
import uuid
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any


def _sec_to_rational(sec: float, fps: int = 30) -> str:
    frames = max(0, round(sec * fps))
    if frames == 0:
        return "0s"
    return f"{frames * 100}/{fps * 100}s"


def _sec_to_us(sec: float) -> int:
    return max(0, round(sec * 1_000_000))


def _scene_label(scene: dict[str, Any]) -> str:
    stype = scene.get("type", "scene")
    props = scene.get("props") or {}
    title = (
        props.get("title")
        or props.get("headline")
        or props.get("heading")
        or props.get("windowTitle")
        or (props.get("lines") or [""])[0]
        or scene.get("id", stype)
    )
    return f"[{stype}] {title}"


def export_fcpxml(
    sb: dict[str, Any],
    out_xml: Path,
    video_path: Path | None = None,
    audio_path: Path | None = None,
) -> Path:
    """Write a valid FCPXML 1.10 project importable by DaVinci Resolve / Final Cut Pro."""
    meta = sb.get("meta") or {}
    fps = int(meta.get("fps") or 30)
    scenes = sb.get("scenes") or []
    chapters = sb.get("chapters") or []
    captions = sb.get("captions") or []
    total_sec = max(
        [float(s.get("endSec") or 0) for s in scenes]
        + [float(c.get("endSec") or 0) for c in captions]
        + [1.0]
    )
    total_dur = _sec_to_rational(total_sec, fps)

    root = ET.Element("fcpxml", version="1.10")
    resources = ET.SubElement(root, "resources")
    ET.SubElement(
        resources,
        "format",
        id="r1",
        name=f"FFVideoFormat1080x1920p{fps}",
        frameDuration=f"100/{fps * 100}s",
        width="1080",
        height="1920",
        colorSpace="1-1-1 (Rec. 709)",
    )

    vid_uri = video_path.resolve().as_uri() if video_path and video_path.exists() else "file:///E:/ai%E8%87%AA%E5%AA%92%E4%BD%93/episodes/ep01/output/vertical_9x16.mp4"
    ET.SubElement(
        resources,
        "asset",
        id="r2",
        name=video_path.name if video_path else "vertical_9x16.mp4",
        src=vid_uri,
        start="0s",
        duration=total_dur,
        hasVideo="1",
        format="r1",
        hasAudio="1",
        audioSources="1",
        audioChannels="2",
        audioRate="48000",
    )

    has_sep_audio = bool(audio_path and audio_path.exists())
    if has_sep_audio and audio_path is not None:
        ET.SubElement(
            resources,
            "asset",
            id="r3",
            name=audio_path.name,
            src=audio_path.resolve().as_uri(),
            start="0s",
            duration=total_dur,
            hasVideo="0",
            hasAudio="1",
            audioSources="1",
            audioChannels="2",
            audioRate="48000",
        )

    lib = ET.SubElement(root, "library")
    event = ET.SubElement(lib, "event", name="VisionGlass 8.0 Studio")
    proj = ET.SubElement(event, "project", name=str(meta.get("title") or "VisionGlass Episode"))
    seq = ET.SubElement(
        proj,
        "sequence",
        format="r1",
        duration=total_dur,
        tcStart="0s",
        tcFormat="NDF",
        audioLayout="stereo",
        audioRate="48k",
    )
    spine = ET.SubElement(seq, "spine")

    # Place segmented clips per scene so DaVinci shows exact cut beats + markers
    for idx, sc in enumerate(scenes):
        st = float(sc.get("startSec") or 0)
        ed = float(sc.get("endSec") or st + 1.0)
        dur = max(0.1, ed - st)
        clip = ET.SubElement(
            spine,
            "asset-clip",
            ref="r2",
            offset=_sec_to_rational(st, fps),
            name=f"{idx + 1:02d}_{sc.get('id', 'scene')}",
            start=_sec_to_rational(st, fps),
            duration=_sec_to_rational(dur, fps),
            format="r1",
        )
        note_parts = [f"type={sc.get('type')}", f"transition={sc.get('transition', 'auto')}"]
        if sc.get("dramaticDrop"):
            note_parts.append("dramaticDrop=true")
        ET.SubElement(
            clip,
            "marker",
            start=_sec_to_rational(st, fps),
            duration="100/3000s",
            value=_scene_label(sc),
            note=", ".join(note_parts),
        )
        for cue in sc.get("cameraCues") or []:
            at_sec = float(cue.get("atSec") or st)
            ET.SubElement(
                clip,
                "marker",
                start=_sec_to_rational(at_sec, fps),
                duration="100/3000s",
                value=f"CamCue x{cue.get('scale', 1.0)} ({cue.get('xPct', 50)}%, {cue.get('yPct', 50)}%)",
                completed="0",
            )

    # Attach chapter markers & caption markers on the first clip (or sequence gap anchor)
    anchor = spine.find("asset-clip")
    if anchor is not None:
        for ch in chapters:
            ET.SubElement(
                anchor,
                "chapter-marker",
                start=_sec_to_rational(float(ch.get("startSec") or 0), fps),
                duration="100/3000s",
                value=f"{ch.get('number', '')} {ch.get('title', '')}".strip(),
                posterOffset="0s",
            )
        for cap in captions:
            ET.SubElement(
                anchor,
                "keyword",
                start=_sec_to_rational(float(cap.get("startSec") or 0), fps),
                duration=_sec_to_rational(max(0.1, float(cap.get("endSec") or 0.5) - float(cap.get("startSec") or 0)), fps),
                value=str(cap.get("text") or ""),
            )
        if has_sep_audio:
            ET.SubElement(
                anchor,
                "asset-clip",
                ref="r3",
                lane="-1",
                offset="0s",
                name=audio_path.name if audio_path else "voiceover",
                start="0s",
                duration=total_dur,
                role="dialogue",
            )

    ET.indent(root, space="  ")
    out_xml.parent.mkdir(parents=True, exist_ok=True)
    xml_bytes = ET.tostring(root, encoding="utf-8", xml_declaration=True)
    out_xml.write_bytes(xml_bytes)
    return out_xml


def export_jianying_draft(
    sb: dict[str, Any],
    draft_dir: Path,
    video_path: Path | None = None,
    audio_path: Path | None = None,
) -> tuple[Path, Path]:
    """Write JianYing Pro / CapCut compatible draft_content.json & draft_meta_info.json."""
    meta = sb.get("meta") or {}
    scenes = sb.get("scenes") or []
    captions = sb.get("captions") or []
    total_sec = max(
        [float(s.get("endSec") or 0) for s in scenes]
        + [float(c.get("endSec") or 0) for c in captions]
        + [1.0]
    )
    total_us = _sec_to_us(total_sec)
    draft_id = str(uuid.uuid4()).upper()
    now_us = int(time.time() * 1_000_000)

    vid_mat_id = str(uuid.uuid4()).upper()
    aud_mat_id = str(uuid.uuid4()).upper()
    vid_str = str(video_path.resolve()) if video_path else "vertical_9x16.mp4"
    aud_str = str(audio_path.resolve()) if audio_path else str(meta.get("audioSrc") or "")

    video_segments = []
    for sc in scenes:
        st = float(sc.get("startSec") or 0)
        ed = float(sc.get("endSec") or st + 1.0)
        st_us = _sec_to_us(st)
        dur_us = max(100_000, _sec_to_us(ed - st))
        video_segments.append(
            {
                "id": str(uuid.uuid4()).upper(),
                "material_id": vid_mat_id,
                "target_timerange": {"start": st_us, "duration": dur_us},
                "source_timerange": {"start": st_us, "duration": dur_us},
                "speed": 1.0,
                "volume": 1.0,
                "extra_material_refs": [],
                "visionglass_scene": {
                    "scene_id": sc.get("id"),
                    "type": sc.get("type"),
                    "transition": sc.get("transition"),
                    "dramaticDrop": bool(sc.get("dramaticDrop")),
                },
            }
        )

    text_materials = []
    text_segments = []
    for cap in captions:
        t_id = str(uuid.uuid4()).upper()
        st = float(cap.get("startSec") or 0)
        ed = float(cap.get("endSec") or st + 0.5)
        txt = str(cap.get("text") or "")
        text_materials.append(
            {
                "id": t_id,
                "type": "subtitle",
                "content": json.dumps({"text": txt, "styles": [{"fill": {"content": {"solid": {"color": [1.0, 1.0, 1.0]}}}}]}, ensure_ascii=False),
                "font_size": 8.0,
            }
        )
        text_segments.append(
            {
                "id": str(uuid.uuid4()).upper(),
                "material_id": t_id,
                "target_timerange": {"start": _sec_to_us(st), "duration": max(100_000, _sec_to_us(ed - st))},
                "render_index": 14000,
            }
        )

    tracks = [
        {"id": str(uuid.uuid4()).upper(), "type": "video", "attribute": 0, "segments": video_segments},
        {"id": str(uuid.uuid4()).upper(), "type": "text", "attribute": 0, "segments": text_segments},
    ]
    audios_mat = []
    if aud_str:
        audios_mat.append(
            {
                "id": aud_mat_id,
                "type": "extract_music",
                "path": aud_str,
                "name": Path(aud_str).name,
                "duration": total_us,
            }
        )
        tracks.append(
            {
                "id": str(uuid.uuid4()).upper(),
                "type": "audio",
                "attribute": 0,
                "segments": [
                    {
                        "id": str(uuid.uuid4()).upper(),
                        "material_id": aud_mat_id,
                        "target_timerange": {"start": 0, "duration": total_us},
                        "source_timerange": {"start": 0, "duration": total_us},
                        "volume": 1.0,
                    }
                ],
            }
        )

    draft_content = {
        "id": draft_id,
        "version": 360000,
        "name": str(meta.get("title") or "VisionGlass 8.0 Draft"),
        "fps": int(meta.get("fps") or 30),
        "duration": total_us,
        "canvas_config": {"width": 1080, "height": 1920, "ratio": "9:16"},
        "materials": {
            "videos": [
                {
                    "id": vid_mat_id,
                    "type": "video",
                    "path": vid_str,
                    "material_name": Path(vid_str).name,
                    "width": 1080,
                    "height": 1920,
                    "duration": total_us,
                }
            ],
            "audios": audios_mat,
            "texts": text_materials,
        },
        "tracks": tracks,
        "chapters": sb.get("chapters") or [],
    }

    draft_meta = {
        "draft_id": draft_id,
        "draft_name": str(meta.get("title") or "VisionGlass 8.0 Draft"),
        "tm_draft_create": now_us,
        "tm_draft_modified": now_us,
        "tm_duration": total_us,
        "draft_fold_path": str(draft_dir.resolve()),
    }

    draft_dir.mkdir(parents=True, exist_ok=True)
    content_path = draft_dir / "draft_content.json"
    meta_path = draft_dir / "draft_meta_info.json"
    content_path.write_text(json.dumps(draft_content, ensure_ascii=False, indent=2), encoding="utf-8")
    meta_path.write_text(json.dumps(draft_meta, ensure_ascii=False, indent=2), encoding="utf-8")
    return content_path, meta_path


def main() -> None:
    parser = argparse.ArgumentParser(description="Export VisionGlass storyboard to FCPXML 1.10 & JianYing draft.")
    parser.add_argument("--storyboard", required=True, help="Path to storyboard.json")
    parser.add_argument("--out-dir", required=True, help="Target NLE export directory")
    parser.add_argument("--video", default=None, help="Optional path to rendered MP4")
    parser.add_argument("--audio", default=None, help="Optional path to voiceover WAV")
    args = parser.parse_args()

    sb = json.loads(Path(args.storyboard).read_text(encoding="utf-8"))
    out_dir = Path(args.out_dir).resolve()
    vid = Path(args.video) if args.video else None
    aud = Path(args.audio) if args.audio else None

    xml_path = export_fcpxml(sb, out_dir / "timeline.fcpxml", video_path=vid, audio_path=aud)
    jy_content, jy_meta = export_jianying_draft(sb, out_dir / "jianying_draft", video_path=vid, audio_path=aud)
    print(f"Exported FCPXML -> {xml_path}")
    print(f"Exported JianYing Draft -> {jy_content} & {jy_meta}")


if __name__ == "__main__":
    main()
