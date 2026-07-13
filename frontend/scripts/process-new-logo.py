from PIL import Image
import numpy as np

SRC = r"C:\Users\ianmw\OneDrive\Desktop\Web projects\cabs\frontend\public\logo.jpg"
OUT_MARK = r"C:\Users\ianmw\OneDrive\Desktop\Web projects\cabs\frontend\public\logo-mark.png"
OUT_FULL = r"C:\Users\ianmw\OneDrive\Desktop\Web projects\cabs\frontend\public\logo-full.png"
OUT_FAVICON_16 = r"C:\Users\ianmw\OneDrive\Desktop\Web projects\cabs\frontend\public\favicon-16.png"
OUT_FAVICON_32 = r"C:\Users\ianmw\OneDrive\Desktop\Web projects\cabs\frontend\public\favicon-32.png"
OUT_FAVICON_180 = r"C:\Users\ianmw\OneDrive\Desktop\Web projects\cabs\frontend\public\favicon-180.png"

img = Image.open(SRC).convert("RGB")
arr = np.array(img).astype(np.int32)
h, w, _ = arr.shape

r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
# "Content" = gold/white/black linework and shapes, distinctly brighter or
# darker than the deep-green gradient background (this logo's background is
# intentional art, not a flat backdrop to remove, so we only use this mask
# to find crop boundaries -- never to cut transparency).
content_mask = ((r > 90) | (g > 90) | (b > 90)) & ~((r < 30) & (g < 60) & (b < 40))

row_has_content = content_mask.any(axis=1)
content_rows = np.where(row_has_content)[0]
top, bottom = content_rows[0], content_rows[-1]

# Find horizontal gaps (fully empty rows) within the content band to split
# the circular emblem (top) from the wordmark text (below it). Take runs of
# consecutive empty rows (min length filters out incidental 1-2px gaps
# between design elements, e.g. between birds/clouds in the emblem itself)
# rather than cutting at an arbitrary content-midpoint, which can fall past
# the true gap and silently land mid-glyph in the wordmark text below.
band = row_has_content[top:bottom + 1]
gap_rows = np.where(~band)[0] + top

def gap_runs(rows, min_len):
    if not len(rows):
        return []
    runs = np.split(rows, np.where(np.diff(rows) != 1)[0] + 1)
    return [run for run in runs if len(run) >= min_len]

emblem_gaps = gap_runs(gap_rows, min_len=8)
emblem_bottom = emblem_gaps[0][0] if emblem_gaps else (top + bottom) // 2
# End of that same gap run -- the crop can safely extend down to here (with
# a small safety margin) without touching the wordmark text that follows.
emblem_gap_end = emblem_gaps[0][-1] if emblem_gaps else emblem_bottom

# Wordmark ends before the trailing decorative sparkle: find the last gap
# that still leaves meaningful content below the "SAFARIS" line, by taking
# the first gap of size > 20px after the emblem.
lower_gaps = gap_rows[gap_rows > emblem_bottom]
wordmark_runs = gap_runs(lower_gaps, min_len=20)
wordmark_end = wordmark_runs[0][0] if wordmark_runs else bottom

cols_has_content = content_mask.any(axis=0)
content_cols = np.where(cols_has_content)[0]
left, right = content_cols[0], content_cols[-1]

pad = 24
mark_pad = 60  # generous breathing room so the ring never looks clipped

# --- logo-mark.png: circular emblem only, square crop, native background kept ---
# Use the emblem's OWN bounding box (rows top..emblem_bottom only), not the
# whole image's content bounds -- the wordmark text below is narrower/wider
# than the ring itself and would throw off centering and sizing, clipping
# the ring's left/right edges.
emblem_row_mask = content_mask[top:emblem_bottom + 1, :]
emblem_cols_has = emblem_row_mask.any(axis=0)
emblem_cols = np.where(emblem_cols_has)[0]
emblem_left, emblem_right = emblem_cols[0], emblem_cols[-1]
emblem_center_x = (emblem_left + emblem_right) // 2

# The crop's bottom must never pass the end of the emblem/wordmark gap, or
# the wordmark text below starts bleeding in -- so cap it there instead of
# blindly adding mark_pad, which can easily overshoot a short gap. If the
# square needs to be taller than the emblem's own height, grow the TOP
# upward (more sky above the ring) rather than pushing the bottom down.
mark_bot = min(h, emblem_bottom + mark_pad, emblem_gap_end - 4)
square_size = max(mark_bot - max(0, top - mark_pad), emblem_right - emblem_left + 2 * mark_pad)
mark_top = max(0, mark_bot - square_size)

half = square_size // 2
mark_left = emblem_center_x - half
mark_right = emblem_center_x + half
if mark_left < 0:
    mark_right -= mark_left
    mark_left = 0
if mark_right > w:
    mark_left -= (mark_right - w)
    mark_right = w

mark = img.crop((max(0, mark_left), mark_top, min(w, mark_right), mark_bot))
mark.save(OUT_MARK)
print("logo-mark.png", mark.size, "emblem width", emblem_right - emblem_left, "emblem height", emblem_bottom - top)

# --- logo-full.png: emblem + full wordmark, sparkle trimmed off ---
full_top = max(0, top - pad)
full_bottom = min(h, wordmark_end + pad)
full = img.crop((max(0, left - pad), full_top, min(w, right + pad), full_bottom))
full.save(OUT_FULL)
print("logo-full.png", full.size)

# --- favicons: pad the (non-square) mark onto a square canvas using the
# background green, then resize down. The ring is wider than it is tall, so
# a true square crop of the ring alone would either clip its sides or bleed
# into the wordmark below -- padding instead of clipping keeps it intact.
mw, mh = mark.size
square_len = max(mw, mh)
bg_color = mark.getpixel((2, 2))
square_canvas = Image.new("RGB", (square_len, square_len), bg_color)
square_canvas.paste(mark, ((square_len - mw) // 2, (square_len - mh) // 2))

for size, out in ((16, OUT_FAVICON_16), (32, OUT_FAVICON_32), (180, OUT_FAVICON_180)):
    favicon = square_canvas.resize((size, size), Image.LANCZOS)
    favicon.save(out)
    print(out.split("\\")[-1], favicon.size)
