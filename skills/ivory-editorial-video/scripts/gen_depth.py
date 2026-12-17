"""Local GPU Depth Map Generator for 2.5D Stereoscopic Parallax in Remotion.

Runs HuggingFace Depth Anything V2 (e.g. depth-anything/Depth-Anything-V2-Small-hf)
on RTX GPU (or CPU fallback) to turn static 3D illustrations into smoothed
grayscale depth maps consumed by DepthParallaxPlate.tsx.
"""

from __future__ import annotations

import argparse
import os
from pathlib import Path

os.environ.setdefault("HF_ENDPOINT", "https://hf-mirror.com")

import numpy as np  # noqa: E402
import torch  # noqa: E402
import torch.nn.functional as F  # noqa: E402
from PIL import Image, ImageFilter  # noqa: E402
from transformers import AutoImageProcessor, AutoModelForDepthEstimation  # noqa: E402


def resolve_device(requested: str = "auto") -> str:
    if requested != "auto":
        return requested
    return "cuda" if torch.cuda.is_available() else "cpu"


def generate_depth_map(
    input_path: Path,
    output_path: Path,
    model_id: str = "depth-anything/Depth-Anything-V2-Small-hf",
    device: str = "auto",
    blur_radius: float = 2.0,
) -> Path:
    dev = resolve_device(device)
    img = Image.open(input_path).convert("RGB")
    orig_w, orig_h = img.size

    processor = AutoImageProcessor.from_pretrained(model_id)
    model = AutoModelForDepthEstimation.from_pretrained(model_id).to(dev)
    model.eval()

    inputs = processor(images=img, return_tensors="pt")
    inputs = {k: v.to(dev) for k, v in inputs.items()}

    with torch.no_grad():
        outputs = model(**inputs)
        predicted = outputs.predicted_depth

    interp = F.interpolate(
        predicted.unsqueeze(1),
        size=(orig_h, orig_w),
        mode="bicubic",
        align_corners=False,
    ).squeeze()

    depth_np = interp.detach().float().cpu().numpy()
    lo, hi = np.percentile(depth_np, (2.0, 98.0))
    if hi - lo < 1e-6:
        norm = np.zeros_like(depth_np, dtype=np.uint8)
    else:
        scaled = np.clip((depth_np - lo) / (hi - lo), 0.0, 1.0)
        norm = (scaled * 255.0).astype(np.uint8)

    depth_img = Image.fromarray(norm, mode="L")
    if blur_radius > 0:
        depth_img = depth_img.filter(ImageFilter.GaussianBlur(radius=blur_radius))

    output_path.parent.mkdir(parents=True, exist_ok=True)
    depth_img.save(output_path, format="PNG")
    return output_path


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate smoothed 2.5D depth map using Depth Anything V2")
    parser.add_argument("--input", required=True, help="Source image path")
    parser.add_argument("--output", required=True, help="Output PNG depth map path")
    parser.add_argument(
        "--model",
        default="depth-anything/Depth-Anything-V2-Small-hf",
        help="HuggingFace model id",
    )
    parser.add_argument("--device", default="auto", choices=["auto", "cuda", "cpu"])
    parser.add_argument("--blur", type=float, default=2.0, help="Gaussian blur radius for smooth parallax edges")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    out = generate_depth_map(
        input_path=Path(args.input),
        output_path=Path(args.output),
        model_id=args.model,
        device=args.device,
        blur_radius=args.blur,
    )
    print(f"Generated depth map -> {out} (device={resolve_device(args.device)})")


if __name__ == "__main__":
    main()
