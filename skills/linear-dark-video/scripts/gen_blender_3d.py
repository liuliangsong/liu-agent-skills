"""RTX 4060 Cycles OptiX Ray-Traced Pure-Light 3D Sculpture Generator for VisionGlass 8.1.

Commercial Apple VisionOS product-grade Cycles renderer featuring:
- True 3-channel RGB prismatic dispersion crystal glass (IOR 1.45 / 1.48 / 1.52)
- Anodized brushed-titanium precision hardware bezels & collar rings
- Camera-invisible studio contrast flags + colored light-box strips (visible_camera=False)
- Seamless glossy pearl cyclorama sweep floor casting soft caustics & contact shadows
- Three sculpted presets: prism-orbit, glass-cards-wave, floating-core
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
        for root in [
            Path("C:/Program Files/Blender Foundation"),
            Path(os.environ.get("LOCALAPPDATA", "")) / "Programs/Blender Foundation",
            Path("D:/Program Files/Blender Foundation"),
            Path("E:/Program Files/Blender Foundation"),
        ]:
            if root.is_dir():
                candidates.extend(sorted(root.glob("Blender*/blender.exe"), reverse=True))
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


BLENDER_THEME_PALETTES = {
    "vision-glass": {
        "world_low": (0.86, 0.91, 1.0, 1.0),
        "world_high": (0.985, 0.992, 1.0, 1.0),
        "world_strength": 1.45,
        "exposure": 0.12,
        "floor": (0.94, 0.965, 1.0, 1.0),
        "collar": (0.76, 0.82, 0.92, 1.0),
        "core": (0.14, 0.28, 0.68, 1.0),
        "ring_primary": (0.16, 0.48, 1.0, 1.0),
        "ring_secondary": (0.12, 0.82, 0.98, 1.0),
        "strips": [
            (0.14, 0.42, 1.0, 1.0),
            (0.06, 0.78, 0.96, 1.0),
            (0.58, 0.34, 0.98, 1.0),
            (1.0, 0.90, 0.76, 1.0),
        ],
    },
    "linear-dark": {
        "world_low": (0.02, 0.025, 0.04, 1.0),
        "world_high": (0.06, 0.075, 0.13, 1.0),
        "world_strength": 0.85,
        "exposure": 0.05,
        "floor": (0.03, 0.038, 0.06, 1.0),
        "collar": (0.36, 0.42, 0.56, 1.0),
        "core": (0.22, 0.58, 0.98, 1.0),
        "ring_primary": (0.22, 0.74, 0.98, 1.0),
        "ring_secondary": (0.37, 0.42, 0.82, 1.0),
        "strips": [
            (0.22, 0.74, 0.98, 1.0),
            (0.37, 0.42, 0.85, 1.0),
            (0.12, 0.48, 0.95, 1.0),
            (0.85, 0.93, 1.0, 1.0),
        ],
    },
    "apple-light": {
        "world_low": (0.90, 0.91, 0.93, 1.0),
        "world_high": (0.98, 0.985, 0.99, 1.0),
        "world_strength": 1.4,
        "exposure": 0.10,
        "floor": (0.95, 0.955, 0.97, 1.0),
        "collar": (0.82, 0.84, 0.88, 1.0),
        "core": (0.0, 0.40, 0.80, 1.0),
        "ring_primary": (0.0, 0.40, 0.82, 1.0),
        "ring_secondary": (0.22, 0.74, 0.98, 1.0),
        "strips": [
            (0.0, 0.40, 0.85, 1.0),
            (0.22, 0.74, 0.98, 1.0),
            (0.75, 0.82, 0.94, 1.0),
            (1.0, 0.98, 0.95, 1.0),
        ],
    },
    "warm-graphite": {
        "world_low": (0.05, 0.048, 0.044, 1.0),
        "world_high": (0.10, 0.095, 0.085, 1.0),
        "world_strength": 0.90,
        "exposure": 0.08,
        "floor": (0.06, 0.055, 0.05, 1.0),
        "collar": (0.48, 0.42, 0.34, 1.0),
        "core": (0.96, 0.62, 0.04, 1.0),
        "ring_primary": (0.96, 0.62, 0.06, 1.0),
        "ring_secondary": (0.98, 0.75, 0.14, 1.0),
        "strips": [
            (0.96, 0.62, 0.06, 1.0),
            (0.98, 0.78, 0.28, 1.0),
            (0.85, 0.46, 0.04, 1.0),
            (1.0, 0.92, 0.78, 1.0),
        ],
    },
    "ivory-editorial": {
        "world_low": (0.94, 0.91, 0.85, 1.0),
        "world_high": (0.99, 0.98, 0.95, 1.0),
        "world_strength": 1.38,
        "exposure": 0.10,
        "floor": (0.96, 0.94, 0.89, 1.0),
        "collar": (0.28, 0.27, 0.25, 1.0),
        "core": (0.88, 0.30, 0.16, 1.0),
        "ring_primary": (0.88, 0.30, 0.16, 1.0),
        "ring_secondary": (0.92, 0.48, 0.22, 1.0),
        "strips": [
            (0.88, 0.30, 0.16, 1.0),
            (0.94, 0.56, 0.32, 1.0),
            (0.18, 0.18, 0.20, 1.0),
            (1.0, 0.94, 0.82, 1.0),
        ],
    },
    "monochrome-vercel": {
        "world_low": (0.008, 0.008, 0.01, 1.0),
        "world_high": (0.035, 0.035, 0.042, 1.0),
        "world_strength": 0.80,
        "exposure": 0.05,
        "floor": (0.012, 0.012, 0.015, 1.0),
        "collar": (0.82, 0.84, 0.88, 1.0),
        "core": (0.94, 0.26, 0.26, 1.0),
        "ring_primary": (0.94, 0.26, 0.26, 1.0),
        "ring_secondary": (0.96, 0.96, 0.98, 1.0),
        "strips": [
            (0.94, 0.26, 0.26, 1.0),
            (1.0, 1.0, 1.0, 1.0),
            (0.65, 0.68, 0.75, 1.0),
            (0.98, 0.44, 0.44, 1.0),
        ],
    },
    "emerald-lab": {
        "world_low": (0.015, 0.035, 0.028, 1.0),
        "world_high": (0.04, 0.095, 0.075, 1.0),
        "world_strength": 0.88,
        "exposure": 0.06,
        "floor": (0.02, 0.05, 0.04, 1.0),
        "collar": (0.42, 0.64, 0.56, 1.0),
        "core": (0.20, 0.82, 0.60, 1.0),
        "ring_primary": (0.20, 0.82, 0.60, 1.0),
        "ring_secondary": (0.06, 0.72, 0.50, 1.0),
        "strips": [
            (0.20, 0.82, 0.60, 1.0),
            (0.06, 0.72, 0.50, 1.0),
            (0.18, 0.85, 0.88, 1.0),
            (0.90, 0.98, 0.95, 1.0),
        ],
    },
}


def parse_cli_args(argv: list[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Render multi-theme ray-traced 3D prismatic sculptures via Blender Cycles.")
    parser.add_argument(
        "--preset",
        choices=["prism-orbit", "glass-cards-wave", "floating-core"],
        default="prism-orbit",
        help="3D architectural glass sculpture preset",
    )
    parser.add_argument(
        "--theme",
        choices=list(BLENDER_THEME_PALETTES.keys()),
        default="vision-glass",
        help="Theme palette matching Remotion studio themes",
    )
    parser.add_argument("--out", required=True, help="Output MP4 path")
    parser.add_argument("--width", type=int, default=1080)
    parser.add_argument("--height", type=int, default=1920)
    parser.add_argument("--frames", type=int, default=75)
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
            "Could not locate blender.exe. Install Blender 4.x/5.x or pass --blender <path>."
        )

    ffmpeg_exe = find_ffmpeg_executable(args.ffmpeg)
    passthrough = [
        "--preset", args.preset,
        "--theme", args.theme,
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

    scene.cycles.samples = max(12, int(args.samples))
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.03
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPTIX" if compute_mode == "OPTIX" else "OPENIMAGEDENOISE"
    except Exception:
        pass
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 5
    scene.cycles.transmission_bounces = 8
    scene.cycles.transparent_max_bounces = 4
    scene.cycles.sample_clamp_indirect = 10.0

    scene.render.resolution_x = int(args.width)
    scene.render.resolution_y = int(args.height)
    scene.render.resolution_percentage = 100
    scene.render.fps = int(args.fps)
    scene.frame_start = 1
    frames = max(2, int(args.frames))
    scene.frame_end = frames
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
    pal = BLENDER_THEME_PALETTES.get(args.theme, BLENDER_THEME_PALETTES["vision-glass"])
    scene.view_settings.exposure = pal["exposure"]

    # Theme-Matched Studio World Gradient
    world = bpy.data.worlds.new(f"World_{args.theme}")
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
    ramp.color_ramp.elements[0].position = 0.12
    ramp.color_ramp.elements[0].color = pal["world_low"]
    ramp.color_ramp.elements[1].position = 0.85
    ramp.color_ramp.elements[1].color = pal["world_high"]
    bg_node.inputs["Strength"].default_value = pal["world_strength"]
    wlinks.new(tex_coord.outputs["Generated"], sep_xyz.inputs["Vector"])
    wlinks.new(sep_xyz.outputs["Z"], ramp.inputs["Fac"])
    wlinks.new(ramp.outputs["Color"], bg_node.inputs["Color"])
    wlinks.new(bg_node.outputs["Background"], out_node.inputs["Surface"])

    def set_bsdf(bsdf, name: str, value) -> None:
        if name in bsdf.inputs:
            bsdf.inputs[name].default_value = value

    def make_prismatic_glass_mat(name: str, rough: float = 0.024):
        """True 3-channel RGB dispersion crystal glass shader."""
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        nodes = mat.node_tree.nodes
        links = mat.node_tree.links
        nodes.clear()

        out = nodes.new("ShaderNodeOutputMaterial")
        g_r = nodes.new("ShaderNodeBsdfGlass")
        g_g = nodes.new("ShaderNodeBsdfGlass")
        g_b = nodes.new("ShaderNodeBsdfGlass")
        g_r.inputs["Color"].default_value = (0.45, 0.04, 0.06, 1.0)
        g_g.inputs["Color"].default_value = (0.04, 0.45, 0.12, 1.0)
        g_b.inputs["Color"].default_value = (0.06, 0.18, 0.54, 1.0)
        g_r.inputs["IOR"].default_value = 1.445
        g_g.inputs["IOR"].default_value = 1.482
        g_b.inputs["IOR"].default_value = 1.522
        for g in (g_r, g_g, g_b):
            g.inputs["Roughness"].default_value = rough

        add1 = nodes.new("ShaderNodeAddShader")
        add2 = nodes.new("ShaderNodeAddShader")
        coat = nodes.new("ShaderNodeBsdfGlossy")
        coat.inputs["Color"].default_value = (0.96, 0.985, 1.0, 1.0)
        coat.inputs["Roughness"].default_value = 0.018

        mix = nodes.new("ShaderNodeMixShader")
        mix.inputs["Fac"].default_value = 0.14

        links.new(g_r.outputs["BSDF"], add1.inputs[0])
        links.new(g_g.outputs["BSDF"], add1.inputs[1])
        links.new(add1.outputs["Shader"], add2.inputs[0])
        links.new(g_b.outputs["BSDF"], add2.inputs[1])
        links.new(add2.outputs["Shader"], mix.inputs[1])
        links.new(coat.outputs["BSDF"], mix.inputs[2])
        links.new(mix.outputs["Shader"], out.inputs["Surface"])
        return mat

    def make_frosted_slab_mat(name: str):
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        set_bsdf(bsdf, "Base Color", (0.93, 0.96, 1.0, 1.0))
        set_bsdf(bsdf, "Roughness", 0.18)
        set_bsdf(bsdf, "IOR", 1.46)
        set_bsdf(bsdf, "Transmission Weight", 0.78)
        set_bsdf(bsdf, "Coat Weight", 1.0)
        set_bsdf(bsdf, "Coat Roughness", 0.025)
        set_bsdf(bsdf, "Specular IOR Level", 0.85)
        return mat

    def make_brushed_titanium_mat(name: str, color=(0.76, 0.82, 0.91, 1.0), rough: float = 0.18):
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        set_bsdf(bsdf, "Base Color", color)
        set_bsdf(bsdf, "Metallic", 0.95)
        set_bsdf(bsdf, "Roughness", rough)
        set_bsdf(bsdf, "Coat Weight", 0.35)
        return mat

    def make_emission_mat(name: str, color, strength: float):
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        set_bsdf(bsdf, "Base Color", color)
        set_bsdf(bsdf, "Emission Color", color)
        set_bsdf(bsdf, "Emission Strength", strength)
        return mat

    def make_contrast_flag_mat(name: str, color=(0.06, 0.12, 0.28, 1.0)):
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        set_bsdf(bsdf, "Base Color", color)
        set_bsdf(bsdf, "Roughness", 0.85)
        return mat

    def add_bevel_smooth(obj, width: float = 0.045, segments: int = 4, subsurf_levels: int = 0) -> None:
        if subsurf_levels > 0:
            sub = obj.modifiers.new(name="Subsurf", type="SUBSURF")
            sub.levels = subsurf_levels
            sub.render_levels = subsurf_levels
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

    def add_invisible_reflector(name: str, loc, rot_deg, scale, mat) -> None:
        """Camera-invisible reflector strip or contrast flag for jewel-like glass edges."""
        bpy.ops.mesh.primitive_plane_add(size=1.0, location=loc)
        p = bpy.context.active_object
        p.name = name
        p.rotation_euler = tuple(math.radians(a) for a in rot_deg)
        p.scale = scale
        p.data.materials.append(mat)
        p.visible_camera = False
        p.visible_shadow = False

    # Seamless Glossy Pearl Cyclorama Floor (soft shadows & colored caustics)
    bpy.ops.mesh.primitive_plane_add(size=36.0, location=(0.0, 0.0, -2.55))
    floor = bpy.context.active_object
    floor.name = "PearlCycloramaFloor"
    floor_mat = bpy.data.materials.new("PearlFloorMat")
    floor_mat.use_nodes = True
    f_bsdf = floor_mat.node_tree.nodes.get("Principled BSDF")
    set_bsdf(f_bsdf, "Base Color", pal["floor"])
    set_bsdf(f_bsdf, "Roughness", 0.16)
    set_bsdf(f_bsdf, "Specular IOR Level", 0.65)
    set_bsdf(f_bsdf, "Coat Weight", 0.45)
    set_bsdf(f_bsdf, "Coat Roughness", 0.08)
    floor.data.materials.append(floor_mat)

    # Studio Lighting + Invisible Contrast Flags + Colorful Specular Ribbons
    add_area_light("KeySoftbox", (5.5, -6.2, 5.8), (52, 14, 38), energy=1850, size=4.8, color=(1.0, 0.985, 0.96))
    add_area_light("CoolOverhead", (0.0, -0.5, 8.2), (8, 0, 0), energy=920, size=9.5, color=(0.94, 0.97, 1.0))
    add_area_light("RimAccent", (-6.2, 4.2, 2.5), (102, -12, -48), energy=1350, size=3.4, color=pal["ring_primary"][:3])

    s_cols = pal["strips"]
    sapphire_strip = make_emission_mat("StripPrimary", s_cols[0], 8.5)
    cyan_strip = make_emission_mat("StripSecondary", s_cols[1], 7.2)
    amethyst_strip = make_emission_mat("StripTertiary", s_cols[2], 6.8)
    champagne_strip = make_emission_mat("StripQuaternary", s_cols[3], 5.5)
    navy_flag = make_contrast_flag_mat("ContrastFlag", (0.04, 0.08, 0.18, 1.0))

    # Surround hero sculpt off-camera so edges refract saturated Apple-keynote colors
    add_invisible_reflector("ReflectSapphireL", (-4.8, -1.2, 1.2), (76, 0, 68), (1.4, 7.5, 1.0), sapphire_strip)
    add_invisible_reflector("ReflectCyanR", (4.9, 1.8, 1.4), (78, 0, -112), (1.2, 7.0, 1.0), cyan_strip)
    add_invisible_reflector("ReflectAmethystB", (-1.8, 5.4, 2.2), (68, 0, 165), (1.6, 7.5, 1.0), amethyst_strip)
    add_invisible_reflector("ReflectChampagneTop", (2.6, -4.4, 4.2), (48, 0, -35), (1.2, 6.0, 1.0), champagne_strip)
    add_invisible_reflector("ContrastFlagL", (-5.4, -3.5, 0.5), (84, 0, 48), (3.8, 7.0, 1.0), navy_flag)
    add_invisible_reflector("ContrastFlagR", (5.6, -2.8, 0.6), (82, 0, -52), (3.6, 7.0, 1.0), navy_flag)

    target = bpy.data.objects.new("HeroTarget", None)
    scene.collection.objects.link(target)
    target.location = (0.0, 0.0, 0.15)

    prismatic_mat = make_prismatic_glass_mat("PrismaticCrystalGlass", rough=0.024)
    frosted_mat = make_frosted_slab_mat("FrostedGlassDeck")
    titanium_mat = make_brushed_titanium_mat("BrushedTitanium", color=pal["collar"], rough=0.18)
    sapphire_glow = make_emission_mat("PrimaryOpticGlow", pal["ring_primary"], 4.6)
    cyan_glow = make_emission_mat("SecondaryOpticGlow", pal["ring_secondary"], 3.4)

    if args.preset == "prism-orbit":
        # 1. Precision Faceted Octagonal Crystal Optical Monolith
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=1.28, depth=2.15, location=(0.0, 0.0, 0.18))
        hero = bpy.context.active_object
        hero.name = "OpticalFacetMonolith"
        hero.rotation_euler = (math.radians(22), math.radians(-18), math.radians(12))
        add_bevel_smooth(hero, width=0.075, segments=5)
        hero.data.materials.append(prismatic_mat)

        # 2. Inner Brushed-Titanium Gimbal Collar + Faceted Diamond Core
        bpy.ops.mesh.primitive_torus_add(
            major_radius=1.52, minor_radius=0.045, major_segments=128, minor_segments=24, location=(0.0, 0.0, 0.18)
        )
        collar = bpy.context.active_object
        collar.name = "TitaniumCollar"
        bpy.ops.object.shade_smooth()
        collar.data.materials.append(titanium_mat)

        # Metallic theme-tinted core so prismatic glass reveals crisp internal contrast facets
        deep_core_mat = make_brushed_titanium_mat("ThemeCoreMetal", color=pal["core"], rough=0.14)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.46, location=(0.0, 0.0, 0.18))
        diamond = bpy.context.active_object
        diamond.name = "FacetedDiamondCore"
        add_bevel_smooth(diamond, width=0.015, segments=2)
        diamond.data.materials.append(deep_core_mat)

        # 3. Thin Concentric Luminous Optical Rings
        bpy.ops.mesh.primitive_torus_add(
            major_radius=1.84, minor_radius=0.016, major_segments=128, minor_segments=16, location=(0.0, 0.0, 0.18)
        )
        ring_outer = bpy.context.active_object
        bpy.ops.object.shade_smooth()
        ring_outer.data.materials.append(sapphire_glow)

        bpy.ops.mesh.primitive_torus_add(
            major_radius=1.18, minor_radius=0.014, major_segments=128, minor_segments=16, location=(0.0, 0.0, 0.18)
        )
        ring_inner = bpy.context.active_object
        bpy.ops.object.shade_smooth()
        ring_inner.data.materials.append(cyan_glow)

        # 4. 3 Sleek Rounded Frosted VisionOS Glass Cards + Titanium Bezels
        cards = []
        card_frames = []
        for idx in range(3):
            ang0 = idx * (math.pi * 2.0 / 3.0) + 0.45
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(math.cos(ang0) * 2.35, math.sin(ang0) * 2.35, 0.2 + (idx - 1) * 0.42))
            c = bpy.context.active_object
            c.name = f"GlassDeck_{idx}"
            c.scale = (0.045, 0.92, 0.62)
            add_bevel_smooth(c, width=0.04, segments=4)
            c.data.materials.append(frosted_mat)
            cards.append((c, ang0, idx))

            # Glowing accent indicator pill inside/on top of each frosted deck
            bpy.ops.mesh.primitive_cube_add(size=1.0)
            bar = bpy.context.active_object
            bar.scale = (0.02, 0.34, 0.035)
            bar.parent = c
            bar.location = (0.55, 0.0, 0.32)
            bar.data.materials.append(sapphire_glow if idx % 2 == 0 else cyan_glow)
            card_frames.append(bar)

        # 5. 10 Micro Refractive Crystal Pearls orbiting gracefully
        pearls = []
        for p_idx in range(10):
            ang_p = p_idx * (math.pi * 2.0 / 10.0)
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.075 + (p_idx % 3) * 0.02, segments=24, ring_count=16)
            prl = bpy.context.active_object
            bpy.ops.object.shade_smooth()
            prl.data.materials.append(prismatic_mat if p_idx % 2 == 0 else titanium_mat)
            pearls.append((prl, ang_p, p_idx))

        for f in range(1, frames + 1):
            u = (f - 1) / max(1, frames - 1)
            hero.rotation_euler = (
                math.radians(20 + math.sin(u * math.pi * 2) * 8),
                math.radians(-16 + u * 45),
                math.radians(10 + u * 55),
            )
            hero.keyframe_insert(data_path="rotation_euler", frame=f)
            diamond.rotation_euler = (u * math.pi * 0.6, -u * math.pi * 0.8, 0.0)
            diamond.keyframe_insert(data_path="rotation_euler", frame=f)

            collar.rotation_euler = (math.radians(62 + math.sin(u * math.pi * 2) * 7), math.radians(-14 + u * 28), u * math.pi * 0.65)
            collar.keyframe_insert(data_path="rotation_euler", frame=f)

            ring_outer.rotation_euler = (math.radians(68 - math.sin(u * math.pi * 2) * 9), math.radians(22), -u * math.pi * 0.9)
            ring_outer.keyframe_insert(data_path="rotation_euler", frame=f)
            ring_inner.rotation_euler = (math.radians(108), math.radians(-24 + u * 45), u * math.pi * 1.1)
            ring_inner.keyframe_insert(data_path="rotation_euler", frame=f)

            for c, ang0, idx in cards:
                ang = ang0 + u * math.pi * 0.42
                z_off = 0.2 + (idx - 1) * 0.38 + math.sin(u * math.pi * 2 + idx * 1.3) * 0.14
                c.location = (math.cos(ang) * 1.92, math.sin(ang) * 1.92, z_off)
                c.rotation_euler = (math.radians(5), math.radians(-8), ang + math.radians(8))
                c.keyframe_insert(data_path="location", frame=f)
                c.keyframe_insert(data_path="rotation_euler", frame=f)

            for prl, ang_p, p_idx in pearls:
                a = ang_p + u * math.pi * 0.75
                rad = 2.15 + math.sin(u * math.pi * 2 + p_idx) * 0.14
                prl.location = (math.cos(a) * rad, math.sin(a) * rad, 0.15 + math.sin(a * 2 + p_idx) * 0.65)
                prl.keyframe_insert(data_path="location", frame=f)

    elif args.preset == "glass-cards-wave":
        decks = []
        for idx in range(5):
            bpy.ops.mesh.primitive_cube_add(size=1.0)
            card = bpy.context.active_object
            card.scale = (0.05, 1.35, 1.95)
            add_bevel_smooth(card, width=0.035, segments=4)
            card.data.materials.append(prismatic_mat if idx == 2 else frosted_mat)
            decks.append((card, idx))

            bpy.ops.mesh.primitive_cube_add(size=1.0)
            trim = bpy.context.active_object
            trim.scale = (0.055, 0.06, 1.96)
            trim.parent = card
            trim.location = (0.0, -0.52, 0.0)
            trim.data.materials.append(titanium_mat if idx != 2 else sapphire_glow)

        for f in range(1, frames + 1):
            u = (f - 1) / max(1, frames - 1)
            for card, idx in decks:
                phase = u * math.pi * 2 + idx * 0.7
                card.location = ((idx - 2) * 0.92, (idx - 2) * 0.36 + math.sin(phase) * 0.14, 0.25 + math.cos(phase) * 0.22)
                card.rotation_euler = (math.radians(8), math.radians(-16 + math.sin(phase) * 7), math.radians(26 + u * 16))
                card.keyframe_insert(data_path="location", frame=f)
                card.keyframe_insert(data_path="rotation_euler", frame=f)

    else:  # floating-core
        bpy.ops.mesh.primitive_torus_add(
            major_radius=1.35, minor_radius=0.36, major_segments=128, minor_segments=40, location=(0.0, 0.0, 0.18)
        )
        torus = bpy.context.active_object
        tex = bpy.data.textures.new("LiquidRipple", type="CLOUDS")
        tex.noise_scale = 0.85
        disp = torus.modifiers.new(name="LiquidDisp", type="DISPLACE")
        disp.texture = tex
        disp.strength = 0.11
        add_bevel_smooth(torus, width=0.015, segments=2, subsurf_levels=1)
        torus.data.materials.append(prismatic_mat)

        bpy.ops.mesh.primitive_torus_add(
            major_radius=0.92, minor_radius=0.04, major_segments=128, minor_segments=20, location=(0.0, 0.0, 0.18)
        )
        gimbal = bpy.context.active_object
        bpy.ops.object.shade_smooth()
        gimbal.data.materials.append(titanium_mat)

        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.45, segments=48, ring_count=24, location=(0.0, 0.0, 0.18))
        inner = bpy.context.active_object
        bpy.ops.object.shade_smooth()
        inner.data.materials.append(sapphire_glow)

        sats = []
        for idx in range(10):
            ang0 = idx * (math.pi * 2 / 10)
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.11 + (idx % 3) * 0.03, segments=24, ring_count=16)
            sat = bpy.context.active_object
            bpy.ops.object.shade_smooth()
            sat.data.materials.append(prismatic_mat if idx % 2 == 0 else titanium_mat)
            sats.append((sat, ang0, idx))

        for f in range(1, frames + 1):
            u = (f - 1) / max(1, frames - 1)
            torus.rotation_euler = (math.radians(52 + math.sin(u * math.pi * 2) * 14), math.radians(18 + u * 65), u * math.pi * 0.5)
            torus.keyframe_insert(data_path="rotation_euler", frame=f)
            gimbal.rotation_euler = (-math.radians(40), math.radians(-22 + u * 90), -u * math.pi * 0.7)
            gimbal.keyframe_insert(data_path="rotation_euler", frame=f)
            for sat, ang0, idx in sats:
                a = ang0 + u * math.pi * 0.85
                r = 2.05 + math.sin(u * math.pi * 2 + idx) * 0.18
                sat.location = (math.cos(a) * r, math.sin(a) * r, 0.18 + math.sin(a * 2.0 + idx) * 0.55)
                sat.keyframe_insert(data_path="location", frame=f)

    # Cinema Camera with smooth f/2.4 shallow Depth-of-Field
    cam_data = bpy.data.cameras.new("CinemaCam")
    cam_data.lens = 52.0
    cam_data.dof.use_dof = True
    cam_data.dof.focus_object = target
    cam_data.dof.aperture_fstop = 2.4
    cam = bpy.data.objects.new("CinemaCam", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam

    track = cam.constraints.new(type="TRACK_TO")
    track.target = target
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"

    for f in range(1, frames + 1):
        u = (f - 1) / max(1, frames - 1)
        cam_angle = math.radians(-50 + math.sin(u * math.pi) * 26)
        radius = 8.9 - math.sin(u * math.pi) * 0.55
        cam.location = (math.cos(cam_angle) * radius, math.sin(cam_angle) * radius, 2.05 + math.sin(u * math.pi * 2) * 0.32)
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
