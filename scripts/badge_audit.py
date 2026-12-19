#!/usr/bin/env python3
"""LOT badge audit — counts badge ids in src/client/utils/badges.ts. Unique ids, last definition wins."""
import re, collections, sys
src = sys.argv[1] if len(sys.argv) > 1 else 'src/client/utils/badges.ts'
s = open(src).read()
m = re.findall(r"^  ['\"]?([a-z0-9_]+)['\"]?:\s*\{\s*\n?[^}]*?category:\s*['\"](\w+)['\"]", s, re.M)
ids = {}
for i, c in m:
    ids[i] = c
print(f"RECORDS {len(m)}  UNIQUE {len(ids)}  DUPLICATE KEYS {len(m)-len(ids)}")
for c, n in sorted(collections.Counter(ids.values()).items(), key=lambda x: -x[1]):
    print(f"{c:<22}{n:>6}")
