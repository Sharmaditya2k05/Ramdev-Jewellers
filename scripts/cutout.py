"""Cut a gold piece out of a showroom tray photo (teal velvet) into a transparent image for the virtual shop.

  python scripts/cutout.py jobs.json public/img/vs

jobs.json is a list of { "src": photo, "out": name, "box": [x0, y0, x1, y1] as fractions of the photo,
"rot": 90 if the photo is sideways (optional), "keep": polygon in photo fractions when two pieces share a tray (optional) }.
It writes <name>.png; convert to .webp (about 640 px) before committing, then add the piece to src/virtual.js.
Needs opencv-python and numpy.
"""
import sys, cv2, numpy as np
def cut(src, out, box, rot=0, keep=None, drop_white=True, maxside=760):
    im = cv2.imread(src)
    if rot: im = np.rot90(im, k=rot//90).copy()   # k=1 → 90° counter-clockwise
    H, W = im.shape[:2]
    x0, y0, x1, y1 = [int(v) for v in (box[0]*W, box[1]*H, box[2]*W, box[3]*H)]
    km = None
    if keep is not None:
        km = np.zeros((H, W), np.uint8); cv2.fillPoly(km, [np.array([[int(px*W), int(py*H)] for px, py in keep])], 1); km = km[y0:y1, x0:x1]
    im = im[y0:y1, x0:x1]
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); h, s, v = cv2.split(hsv)
    gold = ((h >= 10) & (h <= 36) & (s > 95) & (v > 120))
    red = (((h < 8) | (h > 165)) & (s > 110) & (v > 90))
    white = ((s < 55) & (v > 175))
    teal = ((h > 80) & (h < 118) & (s > 70))
    k = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
    big_white = cv2.morphologyEx(((s < 95) & (v > 135)).astype(np.uint8), cv2.MORPH_OPEN, k(27))   # paper tags, not small stones
    big_white = cv2.dilate(big_white, k(17)) > 0
    fg = (gold | red | (white & ~big_white))
    fg = cv2.morphologyEx(fg.astype(np.uint8), cv2.MORPH_CLOSE, k(5))
    # keep only blobs near the main piece
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(fg, k(21)))
    areas = st[1:, cv2.CC_STAT_AREA]
    main = 1 + int(np.argmax(areas))
    near = (lab == main)
    if km is not None: near &= km > 0
    sure = (fg > 0) & near
    gc = np.full(fg.shape, cv2.GC_PR_BGD, np.uint8)
    gc[cv2.dilate(sure.astype(np.uint8), k(7)) > 0] = cv2.GC_PR_FGD
    gc[cv2.erode(sure.astype(np.uint8), k(3)) > 0] = cv2.GC_FGD
    gc[(teal & ~(cv2.dilate(sure.astype(np.uint8), k(5)) > 0))] = cv2.GC_BGD
    gc[~(cv2.dilate(sure.astype(np.uint8), k(13)) > 0)] = cv2.GC_BGD
    if drop_white: gc[big_white] = cv2.GC_BGD
    cv2.grabCut(im, gc, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    a = ((gc == cv2.GC_FGD) | (gc == cv2.GC_PR_FGD)).astype(np.uint8)
    a &= (~teal).astype(np.uint8)
    a &= (~((v < 62) & ~gold)).astype(np.uint8)       # deep shadow between links
    a &= (~((s < 60) & (v < 170) & ~gold)).astype(np.uint8)   # grey glare on the velvet                      # velvet seen through open work stays transparent
    a = cv2.morphologyEx(a, cv2.MORPH_OPEN, k(3))
    n, lab, st, _ = cv2.connectedComponentsWithStats(a)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < 30: a[lab == i] = 0
    alpha = cv2.GaussianBlur(a.astype(np.float32) * 255, (0, 0), 0.8)
    # pull teal spill out of edge pixels, lift the gold a little
    b, g, r = cv2.split(im.astype(np.float32))
    edge = (alpha < 250) & (alpha > 0)
    b[edge] = np.minimum(b[edge], g[edge] * 0.62)
    rgb = cv2.merge([b, g, r]); rgb = np.clip(rgb * 1.06 + 4, 0, 255)
    ys, xs = np.where(alpha > 12)
    X0, X1, Y0, Y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    rgba = np.dstack([rgb, alpha]).astype(np.uint8)[Y0:Y1, X0:X1]
    sc = maxside / max(rgba.shape[:2])
    if sc < 1: rgba = cv2.resize(rgba, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA)
    cv2.imwrite(out, rgba, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    return rgba.shape
if __name__ == '__main__':
    import json
    jobs = json.load(open(sys.argv[1])); outdir = sys.argv[2]
    for j in jobs:
        print(j['out'], cut(j['src'], outdir + '/' + j['out'] + '.png', j['box'], j.get('rot', 0), j.get('keep')))
