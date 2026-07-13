from PIL import Image

SRC = r"C:\Users\ianmw\OneDrive\Desktop\Web projects\cabs\frontend\public\logo-full.png"
OUT_FULL = r"C:\Users\ianmw\OneDrive\Desktop\Web projects\cabs\frontend\public\logo-full.png"
OUT_MARK = r"C:\Users\ianmw\OneDrive\Desktop\Web projects\cabs\frontend\public\logo-mark.png"

img = Image.open(SRC)

pad = 12
left, right = 176 - pad, 1359 + pad
top_full, bottom_full = 164 - pad, 847 + pad
bottom_mark = 799 + pad

full_crop = img.crop((left, top_full, right, bottom_full))
full_crop.save(OUT_FULL)
print("full", full_crop.size)

mark_crop = img.crop((left, top_full, right, bottom_mark))
mark_crop.save(OUT_MARK)
print("mark", mark_crop.size)
