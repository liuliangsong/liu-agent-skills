"""RTX 4060 Cycles OptiX Ray-Traced Pure-Light 3D Asset Generator for VisionGlass 8.0.

Dual-mode script:
- When executed by regular Python, discovers `blender.exe` and re-invokes itself via
  `blender --background --factory-startup --python gen_blender_3d.py -- ...`.
- When executed inside Blender (`import bpy` works), builds one of three pure-light
  VisionOS glass presets (`prism-orbit`, `glass-cards-wave`, `floating-core`), renders a
  deterministic PNG sequence on OptiX/CUDA/CPU Cycles with OpenImageDenoise, and muxes
  into an H.264 MP4 via ffmpeg.
"""

from __future__ import annotations

import argparse
import math
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path


def find_blender_executable(explicit_path: str | None = None) -> Path | None:
    """Locate Blender 4.x/5.x executable on Windows, macOS, or Linux."""
    if explicit_path:
        p = Path(explicit_path)
        if p.is_file():
            return p

    which = shutil.which("blender")
    if which:
        return Path(which)

    candidates: list[Path] = []
    local_tools = Path(__file__).resolve().parent.parent / "tools"
    if local_tools.is_dir():
        candidates.extend(sorted(local_tools.rglob("blender.exe" if os.name == "nt" else "blender"), reverse=True))
    if os.name == "nt":
        for root in [Path("C:/Program Files/Blender Foundation"), Path(os.environ.get("LOCALAPPDATA", "")) / "Programs/Blender Foundation"]:
            if root.is_dir():
                candidates.extend(sorted(root.glob("Blender*/blender.exe"), reverse=True))
        # Check common direct folders as well
        for extra in [Path("D:/Program Files/Blender Foundation"), Path("E:/Program Files/Blender Foundation")]:
            if extra.is_dir():
                candidates.extend(sorted(extra.glob("Blender*/blender.exe"), reverse=True))
    else:
        for cand in [
            Path("/Applications/Blender.app/Contents/MacOS/Blender"),
            Path("/usr/bin/blender"),
            Path("/usr/local/bin/blender"),
        ]:
            if cand.is_file():
                candidates.append(cand)

    for c in candidates:
        if c.is_file():
            return c
    return None


def find_ffmpeg_executable(explicit_ffmpeg: str | None = None) -> Path | None:
    """Find ffmpeg binary from explicit path, PATH, or Remotion compositor bundle."""
    if explicit_ffmpeg and Path(explicit_ffmpeg).is_file():
        return Path(explicit_ffmpeg)
    which = shutil.which("ffmpeg")
    if which:
        return Path(which)
    script_dir = Path(__file__).resolve().parent
    search_roots = [
        script_dir.parent / "studio" / "node_modules",
        Path("E:/ai自媒体/studio/node_modules"),
    ]
    for root in search_roots:
        if not root.is_dir():
            continue
        for hit in root.rglob("ffmpeg.exe" if os.name == "nt" else "ffmpeg"):
            if "compositor" in str(hit):
                return hit
    return None


def parse_cli_args(argv: list[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Render pure-light ray-traced 3D glass plates via Blender Cycles.")
    parser.add_argument(
        "--preset",
        choices=["prism-orbit", "glass-cards-wave", "floating-core"],
        default="prism-orbit",
        help="3D architectural glass preset",
    )
    parser.add_argument("--out", required=True, help="Output MP4 path")
    parser.add_argument("--width", type=int, default=1080)
    parser.add_argument("--height", type=int, default=1920)
    parser.add_argument("--frames", type=int, default=90)
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--samples", type=int, default=24)
    parser.add_argument("--blender", default=None, help="Optional path to blender executable")
    parser.add_argument("--ffmpeg", default=None, help="Optional path to ffmpeg executable")
    parser.add_argument("--midframe-png", default=None, help="Optional path to save mid-frame preview PNG")
    return parser.parse_args(argv)


def run_outside_blender(args: argparse.Namespace) -> None:
    blender_exe = find_blender_executable(args.blender)
    if not blender_exe:
        raise FileNotFoundError(
            "Could not locate blender.exe. Install Blender via `winget install --id BlenderFoundation.Blender` "
            "or pass --blender <path>."
        )

    ffmpeg_exe = find_ffmpeg_executable(args.ffmpeg)
    passthrough = [
        "--preset", args.preset,
        "--out", str(Path(args.out).resolve()),
        "--width", str(args.width),
        "--height", str(args.height),
        "--frames", str(args.frames),
        "--fps", str(args.fps),
        "--samples", str(args.samples),
    ]
    if ffmpeg_exe:
        passthrough.extend(["--ffmpeg", str(ffmpeg_exe)])
    if args.midframe_png:
        passthrough.extend(["--midframe-png", str(Path(args.midframe_png).resolve())])

    cmd = [
        str(blender_exe),
        "--background",
        "--factory-startup",
        "--python",
        str(Path(__file__).resolve()),
        "--",
        *passthrough,
    ]
    print(f"[gen_blender_3d] Launching Blender: {' '.join(cmd)}")
    subprocess.run(cmd, check=True)


# ---------------------------------------------------------------------------
# Internal Blender runtime (only imported/executed inside Blender Python)
# ---------------------------------------------------------------------------

def run_inside_blender(args: argparse.Namespace) -> None:
    import bpy  # type: ignore

    # Clear factory startup objects
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    # Configure Cycles RTX OptiX / CUDA / CPU safely for Blender 4.x & 5.x
    scene.render.engine = "CYCLES"
    compute_mode = "CPU"
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for dev_type in ("OPTIX", "CUDA"):
            try:
                prefs.compute_device_type = dev_type
                prefs.get_devices()
                gpu_devs = [d for d in prefs.devices if getattr(d, "type", "") in ("OPTIX", "CUDA")]
                if gpu_devs:
                    for d in prefs.devices:
                        d.use = getattr(d, "type", "") in ("OPTIX", "CUDA")
                    scene.cycles.device = "GPU"
                    compute_mode = dev_type
                    break
            except Exception:
                continue
        if compute_mode == "CPU":
            scene.cycles.device = "CPU"
    except Exception:
        scene.cycles.device = "CPU"

    print(f"[gen_blender_3d] Cycles device initialized: {compute_mode} ({scene.cycles.device})")

    scene.cycles.samples = max(8, int(args.samples))
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.04
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPTIX" if compute_mode == "OPTIX" else "OPENIMAGEDENOISE"
    except Exception:
        pass
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 6
    scene.cycles.transparent_max_bounces = 4
    scene.cycles.sample_clamp_indirect = 8.0

    scene.render.resolution_x = int(args.width)
    scene.render.resolution_y = int(args.height)
    scene.render.resolution_percentage = 100
    scene.render.fps = int(args.fps)
    scene.frame_start = 1
    scene.frame_end = max(2, int(args.frames))
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"

    try:
        scene.view_settings.view_transform = "AgX"
        scene.view_settings.look = "AgX - Medium Contrast"
    except Exception:
        try:
            scene.view_settings.view_transform = "Filmic"
        except Exception:
            pass
    scene.view_settings.exposure = 0.45

    # Luminous Pure-Light Apple Pearl-Mist World Lighting (never flat grey)
    world = bpy.data.worlds.new("VisionGlassPureLightWorld")
    scene.world = world
    world.use_nodes = True
    wnodes = world.node_tree.nodes
    wlinks = world.node_tree.links
    wnodes.clear()
    out_node = wnodes.new("ShaderNodeOutputWorld")
    bg_node = wnodes.new("ShaderNodeBackground")
    tex_coord = wnodes.new("ShaderNodeTexCoord")
    sep_xyz = wnodes.new("ShaderNodeSeparateXYZ")
    ramp = wnodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.10
    ramp.color_ramp.elements[0].color = (0.82, 0.89, 1.0, 1.0)
    ramp.color_ramp.elements[1].position = 0.85
    ramp.color_ramp.elements[1].color = (0.985, 0.992, 1.0, 1.0)
    bg_node.inputs["Strength"].default_value = 1.65
    wlinks.new(tex_coord.outputs["Generated"], sep_xyz.inputs["Vector"])
    wlinks.new(sep_xyz.outputs["Z"], ramp.inputs["Fac"])
    wlinks.new(ramp.outputs["Color"], bg_node.inputs["Color"])
    wlinks.new(bg_node.outputs["Background"], out_node.inputs["Surface"])

    # Helper to safely set Principled BSDF socket defaults across Blender 4/5
    def set_bsdf(bsdf, name: str, value) -> None:
        if name in bsdf.inputs:
            bsdf.inputs[name].default_value = value

    def make_crystal_glass_mat(name: str, tint=(0.93, 0.96, 1.0, 1.0), rough: float = 0.05, trans: float = 0.94):
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        set_bsdf(bsdf, "Base Color", tint)
        set_bsdf(bsdf, "Roughness", rough)
        set_bsdf(bsdf, "IOR", 1.48)
        set_bsdf(bsdf, "Transmission Weight", trans)
        set_bsdf(bsdf, "Coat Weight", 1.0)
        set_bsdf(bsdf, "Coat Roughness", 0.03)
        set_bsdf(bsdf, "Specular IOR Level", 0.72)
        return mat

    def make_frosted_slab_mat(name: str):
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        set_bsdf(bsdf, "Base Color", (0.96, 0.98, 1.0, 1.0))
        set_bsdf(bsdf, "Roughness", 0.22)
        set_bsdf(bsdf, "IOR", 1.45)
        set_bsdf(bsdf, "Transmission Weight", 0.72)
        set_bsdf(bsdf, "Coat Weight", 0.85)
        set_bsdf(bsdf, "Coat Roughness", 0.06)
        return mat

    def make_sapphire_glow_mat(name: str, color=(0.18, 0.44, 0.98, 1.0), strength: float = 3.2):
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        set_bsdf(bsdf, "Base Color", color)
        set_bsdf(bsdf, "Roughness", 0.14)
        set_bsdf(bsdf, "Emission Color", color)
        set_bsdf(bsdf, "Emission Strength", strength)
        return mat

    def add_bevel_and_smooth(obj, width: float = 0.06, segments: int = 4) -> None:
        bev = obj.modifiers.new(name="Bevel", type="BEVEL")
        bev.width = width
        bev.segments = segments
        bpy.context.view_layer.objects.active = obj
        obj.select_set(True)
        bpy.ops.object.shade_smooth()
        obj.select_set(False)

    def add_area_light(name: str, loc, rot_deg, energy: float, size: float, color=(1.0, 1.0, 1.0)):
        ldata = bpy.data.lights.new(name=name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = color
        lobj = bpy.data.objects.new(name=name, object_data=ldata)
        scene.collection.objects.link(lobj)
        lobj.location = loc
        lobj.rotation_euler = tuple(math.radians(a) for a in rot_deg)
        return lobj

    # High-Contrast Softbox + Iridescent Specular Strip Studio Rig
    add_area_light("KeySoftbox", (5.2, -5.8, 5.2), (54, 12, 38), energy=1500, size=5.5, color=(1.0, 0.99, 0.97))
    add_area_light("SapphireRim", (-5.6, 3.8, 2.8), (108, -16, -46), energy=1450, size=3.2, color=(0.24, 0.56, 1.0))
    add_area_light("VioletAccentRim", (4.8, 4.6, 2.2), (102, 18, 138), energy=950, size=3.0, color=(0.68, 0.52, 1.0))
    add_area_light("TopSkyFill", (0.0, 0.5, 7.6), (4, 0, 0), energy=650, size=10.0, color=(0.95, 0.975, 1.0))

    # Empty target at origin for smooth orbital camera tracking
    target = bpy.data.objects.new("HeroTarget", None)
    scene.collection.objects.link(target)
    target.location = (0.0, 0.0, 0.0)

    glass_mat = make_crystal_glass_mat("OpticalGlass", tint=(0.92, 0.96, 1.0, 1.0), rough=0.04, trans=0.95)
    frost_mat = make_frosted_slab_mat("FrostedVisionSlab")
    glow_mat = make_sapphire_glow_mat("SapphireEnergy", color=(0.18, 0.46, 0.98, 1.0), strength=3.4)
    coral_mat = make_sapphire_glow_mat("IridescentSky", color=(0.45, 0.72, 1.0, 1.0), strength=2.2)

    frames = max(2, int(args.frames))

    if args.preset == "prism-orbit":
        # Hero beveled crystal prism at center
        bpy.ops.mesh.primitive_cube_add(size=1.95, location=(0.0, 0.0, 0.0))
        hero = bpy.context.active_object
        hero.name = "CrystalHeroCube"
        hero.rotation_euler = (math.radians(24), math.radians(32), math.radians(15))
        add_bevel_and_smooth(hero, width=0.11, segments=5)
        hero.data.materials.append(glass_mat)

        # Inner luminous pearl core
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.52, segments=36, ring_count=20, location=(0.0, 0.0, 0.0))
        core = bpy.context.active_object
        core.name = "InnerCore"
        bpy.ops.object.shade_smooth()
        core.data.materials.append(coral_mat)

        # 4 orbiting VisionOS frosted glass UI panels
        for idx in range(4):
            angle0 = idx * (math.pi / 2.0) + math.pi / 4.0
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(math.cos(angle0) * 2.2, math.sin(angle0) * 2.2, (idx - 1.5) * 0.28))
            slab = bpy.context.active_object
            slab.name = f"OrbitSlab_{idx}"
            slab.scale = (0.07, 1.05, 0.72)
            add_bevel_and_smooth(slab, width=0.035, segments=3)
            slab.data.materials.append(frost_mat)
            for f in range(1, frames + 1):
                u = (f - 1) / max(1, frames - 1)
                ang = angle0 + u * math.pi * 0.48
                slab.location = (math.cos(ang) * 2.18, math.sin(ang) * 2.18, (idx - 1.5) * 0.25 + math.sin(u * math.pi * 2 + idx) * 0.16)
                slab.rotation_euler = (math.radians(6), math.radians(8), ang)
                slab.keyframe_insert(data_path="location", frame=f)
                slab.keyframe_insert(data_path="rotation_euler", frame=f)

        # Glowing sapphire orbital ring
        bpy.ops.mesh.primitive_torus_add(
            major_radius=1.82,
            minor_radius=0.026,
            major_segments=96,
            minor_segments=16,
            location=(0.0, 0.0, 0.0),
        )
        ring = bpy.context.active_object
        bpy.ops.object.shade_smooth()
        ring.data.materials.append(glow_mat)
        for f in range(1, frames + 1):
            u = (f - 1) / max(1, frames - 1)
            hero.rotation_euler = (
                math.radians(22 + math.sin(u * math.pi * 2) * 8),
                math.radians(30 + u * 55),
                math.radians(12 + u * 40),
            )
            hero.keyframe_insert(data_path="rotation_euler", frame=f)
            ring.rotation_euler = (
                math.radians(64 + math.sin(u * math.pi * 2) * 10),
                math.radians(-18 + u * 30),
                u * math.pi * 0.8,
            )
            ring.keyframe_insert(data_path="rotation_euler", frame=f)

    elif args.preset == "glass-cards-wave":
        for idx in range(5):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=((idx - 2) * 0.85, (idx - 2) * 0.32, 0.0))
            card = bpy.context.active_object
            card.scale = (0.06, 1.45, 2.05)
            add_bevel_and_smooth(card, width=0.03, segments=3)
            card.data.materials.append(glass_mat if idx == 2 else frost_mat)
            for f in range(1, frames + 1):
                u = (f - 1) / max(1, frames - 1)
                phase = u * math.pi * 2 + idx * 0.65
                card.location = ((idx - 2) * 0.82, (idx - 2) * 0.34 + math.sin(phase) * 0.14, math.cos(phase) * 0.24)
                card.rotation_euler = (math.radians(8), math.radians(-16 + math.sin(phase) * 7), math.radians(24 + u * 18))
                card.keyframe_insert(data_path="location", frame=f)
                card.keyframe_insert(data_path="rotation_euler", frame=f)

    else:  # floating-core
        bpy.ops.mesh.primitive_torus_add(major_radius=1.32, minor_radius=0.34, major_segments=96, minor_segments=32)
        torus = bpy.context.active_object
        add_bevel_and_smooth(torus, width=0.02, segments=2)
        torus.data.materials.append(glass_mat)

        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.58, segments=48, ring_count=24)
        inner = bpy.context.active_object
        bpy.ops.object.shade_smooth()
        inner.data.materials.append(glow_mat)

        for idx in range(8):
            ang0 = idx * (math.pi * 2 / 8)
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.14 + (idx % 3) * 0.04, segments=24, ring_count=16)
            sat = bpy.context.active_object
            sat.data.materials.append(frost_mat if idx % 2 else coral_mat)
            for f in range(1, frames + 1):
                u = (f - 1) / max(1, frames - 1)
                a = ang0 + u * math.pi * 0.9
                r = 1.95 + math.sin(u * math.pi * 2 + idx) * 0.18
                sat.location = (math.cos(a) * r, math.sin(a) * r, math.sin(a * 2.0 + idx) * 0.55)
                sat.keyframe_insert(data_path="location", frame=f)

        for f in range(1, frames + 1):
            u = (f - 1) / max(1, frames - 1)
            torus.rotation_euler = (math.radians(52 + math.sin(u * math.pi * 2) * 14), math.radians(18 + u * 70), u * math.pi * 0.5)
            torus.keyframe_insert(data_path="rotation_euler", frame=f)

    # Smooth Cinema Camera with real shallow Depth-of-Field (wider portrait framing)
    cam_data = bpy.data.cameras.new("CinemaCam")
    cam_data.lens = 50.0
    cam_data.dof.use_dof = True
    cam_data.dof.focus_object = target
    cam_data.dof.aperture_fstop = 2.8
    cam = bpy.data.objects.new("CinemaCam", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam

    track = cam.constraints.new(type="TRACK_TO")
    track.target = target
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"

    for f in range(1, frames + 1):
        u = (f - 1) / max(1, frames - 1)
        cam_angle = math.radians(-52 + math.sin(u * math.pi) * 24)
        radius = 9.4 - math.sin(u * math.pi) * 0.65
        cam.location = (math.cos(cam_angle) * radius, math.sin(cam_angle) * radius, 2.3 + math.sin(u * math.pi * 2) * 0.35)
        cam.keyframe_insert(data_path="location", frame=f)

    out_mp4 = Path(args.out).resolve()
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    tmp_dir = Path(tempfile.mkdtemp(prefix="visionglass_bpy_"))
    try:
        scene.render.filepath = str(tmp_dir / "frame_")
        bpy.ops.render.render(animation=True)

        if args.midframe_png:
            mid_idx = max(1, frames // 2)
            mid_src = tmp_dir / f"frame_{mid_idx:04d}.png"
            if mid_src.is_file():
                mid_dst = Path(args.midframe_png).resolve()
                mid_dst.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(mid_src, mid_dst)
                print(f"[gen_blender_3d] Saved mid-frame PNG preview -> {mid_dst}")

        ffmpeg_exe = find_ffmpeg_executable(args.ffmpeg)
        if not ffmpeg_exe:
            raise FileNotFoundError("ffmpeg executable not found to mux rendered PNG sequence into MP4.")

        mux_cmd = [
            str(ffmpeg_exe),
            "-y",
            "-framerate",
            str(int(args.fps)),
            "-i",
            str(tmp_dir / "frame_%04d.png"),
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-crf",
            "18",
            "-movflags",
            "+faststart",
            str(out_mp4),
        ]
        subprocess.run(mux_cmd, check=True, capture_output=True, text=True, encoding="utf-8")
        print(f"[gen_blender_3d] Rendered ray-traced MP4 ({compute_mode}) -> {out_mp4}")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


def main() -> None:
    if "--" in sys.argv:
        raw_argv = sys.argv[sys.argv.index("--") + 1 :]
    else:
        raw_argv = sys.argv[1:]
    args = parse_cli_args(raw_argv)

    try:
        import bpy  # type: ignore  # noqa: F401
        in_blender = True
    except ImportError:
        in_blender = False

    if in_blender:
        run_inside_blender(args)
    else:
        run_outside_blender(args)


if __name__ == "__main__":
    main()
