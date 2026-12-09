#!/usr/bin/env python3
"""Imprime el numero del proximo episodio (3 digitos), leyendo videos.md, stories/ y videos/."""
import glob, os, re
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
nums = [0]
for f in glob.glob(os.path.join(root, "pipeline", "stories", "*.json")) + glob.glob(os.path.join(root, "videos", "*.mp4")):
    m = re.match(r"(\d{3})_", os.path.basename(f))
    if m: nums.append(int(m.group(1)))
try:
    for line in open(os.path.join(root, "videos.md"), encoding="utf-8"):
        m = re.match(r"\|\s*(\d{3})\s*\|", line)
        if m: nums.append(int(m.group(1)))
except FileNotFoundError:
    pass
print("%03d" % (max(nums) + 1))
