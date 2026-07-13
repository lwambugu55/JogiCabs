from PIL import Image
import numpy as np
from collections import deque

SRC = r"C:\Users\ianmw\OneDrive\Desktop\Web projects\cabs\frontend\public\logo.jpg"
OUT_FULL = r"C:\Users\ianmw\OneDrive\Desktop\Web projects\cabs\frontend\public\logo-full.png"
OUT_MARK = r"C:\Users\ianmw\OneDrive\Desktop\Web projects\cabs\frontend\public\logo-mark.png"

img = Image.open(SRC).convert("RGB")
arr = np.array(img).astype(np.int32)
h, w, _ = arr.shape

brightness = arr.max(axis=2)  # 0..255
bg_candidate = brightness < 45

# Flood fill from the border to find the connected background region only
# (keeps small internal black shapes, like the roof-light checker squares, opaque).
visited = np.zeros((h, w), dtype=bool)
q = deque()
for x in range(w):
    for y in (0, h - 1):
        if bg_candidate[y, x] and not visited[y, x]:
            visited[y, x] = True
            q.append((y, x))
for y in range(h):
    for x in (0, w - 1):
        if bg_candidate[y, x] and not visited[y, x]:
            visited[y, x] = True
            q.append((y, x))

while q:
    y, x = q.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and bg_candidate[ny, nx]:
            visited[ny, nx] = True
            q.append((ny, nx))

is_bg = visited
alpha = np.where(is_bg, np.clip((brightness / 45.0) * 255, 0, 255), 255).astype(np.uint8)

rgba = np.dstack([arr.astype(np.uint8), alpha])
out = Image.fromarray(rgba, mode="RGBA")

# Crop tightly to non-transparent content, with a small padding.
alpha_mask = alpha > 10
rows = np.any(alpha_mask, axis=1)
cols = np.any(alpha_mask, axis=0)
top, bottom = np.where(rows)[0][[0, -1]]
left, right = np.where(cols)[0][[0, -1]]
pad = 8
top = max(0, top - pad)
left = max(0, left - pad)
bottom = min(h - 1, bottom + pad)
right = min(w - 1, right + pad)

full_crop = out.crop((left, top, right + 1, bottom + 1))
full_crop.save(OUT_FULL)
print("full", full_crop.size)

# Find the row gap between the wordmark and the tagline line to make a
# mark-only crop (icon + "JogiCabs" wordmark, no tagline) for compact spots.
row_has_content = np.array([np.any(alpha_mask[y, left:right + 1]) for y in range(top, bottom + 1)])
gap_rows = np.where(~row_has_content)[0]
# find gaps in the lower half of the cropped image (between wordmark and tagline)
mid = len(row_has_content) // 2
lower_gaps = gap_rows[gap_rows > mid]
if len(lower_gaps):
    # take the first row of the first sizeable gap in the lower half
    split_at = lower_gaps[0]
    mark_crop = out.crop((left, top, right + 1, top + split_at + pad))
else:
    mark_crop = full_crop

mark_crop.save(OUT_MARK)
print("mark", mark_crop.size)
