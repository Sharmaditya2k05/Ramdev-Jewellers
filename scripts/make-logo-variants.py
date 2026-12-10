"""
Regenerate every logo variant from brand/logo-source.png.

    python3 scripts/make-logo-variants.py

Needs Pillow + numpy (pip install pillow numpy).

Outputs
  public/brand/logo-gold.png       transparent, tuned for dark/velvet backgrounds
  public/brand/logo-on-ivory.jpg   paper flattened to pure white (use with mix-blend-mode: multiply)
  public/brand/monogram-gold.png   R + lotus crop for dark backgrounds
  public/brand/monogram-ivory.png  R + lotus crop for light backgrounds
  public/favicon.png               monogram on velvet, 128x128
  brand/logo-transparent.png       general-purpose transparent logo
"""
import os
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "brand", "logo-source.png")
PUB = os.path.join(ROOT, "public", "brand")
VELVET = (23, 10, 14, 255)
MONO_BOX = (440, 110, 1070, 570)  # R + lotus emblem in source pixel space (1536x1024)


def flatten_paper(img):
    """Divide out the cream paper so the background becomes pure white."""
    a = np.asarray(img.convert("RGB")).astype(np.float32)
    h, w, _ = a.shape
    bs = 32
    gh, gw = h // bs, w // bs
    lum = a.mean(2)
    bg = np.zeros((gh, gw, 3), np.float32)
    for y in range(gh):
        for x in range(gw):
            blk = a[y * bs:(y + 1) * bs, x * bs:(x + 1) * bs].reshape(-1, 3)
            L = lum[y * bs:(y + 1) * bs, x * bs:(x + 1) * bs].reshape(-1)
            bg[y, x] = blk[L >= np.percentile(L, 80)].mean(0)
    bgi = (Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8))
           .filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(2))
           .resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(20)))
    n = np.clip(a / np.maximum(np.asarray(bgi).astype(np.float32), 1) * 255, 0, 255)
    n[n.min(2) > 232] = 255
    return n


def alpha_light(n):
    """Transparent version that keeps soft emboss shadows (best on light backgrounds)."""
    alpha = np.clip((252 - n.min(2)) / 110, 0, 1)
    alpha = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6))).astype(np.float32) / 255
    c = np.clip((n - (1 - alpha[..., None]) * 255) / np.maximum(alpha[..., None], 1e-3), 0, 255)
    return Image.fromarray(np.dstack([c, alpha * 255]).astype(np.uint8), "RGBA")


def alpha_dark(n):
    """Transparent version keyed on gold saturation, so pale shadows don't glow on dark backgrounds."""
    mx, mn = n.max(2), n.min(2)
    sat = (mx - mn) / np.maximum(mx, 1)
    a = np.maximum(np.clip((sat - .32) / .14, 0, 1), np.clip((160 - mn) / 60, 0, 1))
    a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7))).astype(np.float32) / 255
    # semi-transparent edge pixels are pale paper/shadow: pull them toward deep gold so no light halo shows
    c = n * (0.5 + 0.5 * a[..., None])
    return Image.fromarray(np.dstack([c, a * 255]).astype(np.uint8), "RGBA")


def main():
    os.makedirs(PUB, exist_ok=True)
    n = flatten_paper(Image.open(SRC))
    Image.fromarray(n.astype(np.uint8)).resize((1400, 933), Image.LANCZOS).save(os.path.join(PUB, "logo-on-ivory.jpg"), quality=88)

    light = alpha_light(n)
    light.resize((1200, 800), Image.LANCZOS).save(os.path.join(ROOT, "brand", "logo-transparent.png"), optimize=True)
    light.resize((1200, 800), Image.LANCZOS).save(os.path.join(PUB, "logo-light.png"), optimize=True)
    light.crop(MONO_BOX).resize((315, 230), Image.LANCZOS).save(os.path.join(PUB, "monogram-ivory.png"), optimize=True)

    dark = alpha_dark(n)
    dark.resize((1200, 800), Image.LANCZOS).save(os.path.join(PUB, "logo-gold.png"), optimize=True)
    mono = dark.crop(MONO_BOX).resize((492, 360), Image.LANCZOS)
    mono.save(os.path.join(PUB, "monogram-gold.png"), optimize=True)

    fav = Image.new("RGBA", (128, 128), VELVET)
    m = mono.copy()
    m.thumbnail((112, 112), Image.LANCZOS)
    fav.alpha_composite(m, ((128 - m.width) // 2, (128 - m.height) // 2))
    fav.save(os.path.join(ROOT, "public", "favicon.png"))
    print("Logo variants written to public/brand and brand/")


if __name__ == "__main__":
    main()
