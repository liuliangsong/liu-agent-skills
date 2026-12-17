# Scheme 7: Apple VisionOS Spatial Liquid Glass Design Tokens

All video outputs MUST strictly adhere to these locked visual tokens (`E:\ai自媒体\studio\src\theme\visionGlass.ts`).

## 1. Color Palette
- **Atmospheric Mist Backdrop Base:** `#EEF2F9`
- **Soft Floating Mesh Orbs:**
  - Cool Silver-Blue: `#D6E4FA`
  - Pale Pearl Lavender: `#E6E1FA`
  - Misty Aqua-White: `#DCF2F4`
- **Frosted Liquid-Glass Surfaces:**
  - Standard Glass Fill: `linear-gradient(135deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.44) 100%)`
  - Strong Glass Fill: `linear-gradient(135deg, rgba(255,255,255,0.84) 0%, rgba(255,255,255,0.58) 100%)`
  - Backdrop Blur: `blur(28px) saturate(165%)`
  - Specular Rim Border: `1.5px solid rgba(255,255,255,0.92)`
  - Spatial Shadow: `0 28px 64px rgba(31, 45, 76, 0.11), 0 10px 24px rgba(31, 45, 76, 0.06), inset 0 1.5px 0 rgba(255,255,255,0.95)`
- **Typography & Accents:**
  - Primary Ink: `#1A1D26` (high-contrast deep charcoal)
  - Secondary Ink: `#525B70`
  - **Signature Accent (Sapphire Blue):** `#2563EB` (used ONLY for active numbers, chapter badges, spotlight borders, progress bar, and highlighted subtitle keywords)

## 2. Layout & Platform Safe Zones
- **Master 16:9 (`1920x1080`, 30fps):**
  - Top 3–4px progress line + top-left `ChapterPill` (`top: 34, left: 44`).
  - Centered stage padding: `90px 110px 135px` so cards never collide with the top chapter pill or bottom `SubtitleBar`.
- **Vertical 9:16 (`1080x1920`, 30fps):**
  - Top hook title sits at `top: 235px` (clears top platform search/status bar).
  - Embedded 16:9 rounded glass stage (`976x549`) sits at `top: 595px`.
  - Frosted `SubtitleBar` sits directly below stage at `top: 1205px`, leaving the bottom 18% (`>1575px`) and right edge completely clear of Douyin/Xiaohongshu/Channels UI overlays.
- **Cover 3:4 (`1080x1440`):**
  - Same pastel mist + tilted floating glass chapter summary card + sapphire hook headline.

## 3. Pacing & Motion Rules
- Use damped Apple-style spring physics (`damping: 18, stiffness: 120, mass: 0.9`).
- Never use harsh neon cyberpunk glows or solid black caption boxes; keep everything luminous, airy, specular, and ultra-legible.
