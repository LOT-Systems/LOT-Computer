"""lotctl snap: the camera dump parser."""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "tools"))
from lotctl import parse_dump
good = ["boot noise\n", "PGM 3 2\r\n", "000102\r\n", "fdfeff\r\n", "OK camdump\r\n"]
assert parse_dump(good) == (3, 2, bytes([0, 1, 2, 253, 254, 255]))
for bad in (good[:3], ["ERR cam: no answer\n"], [], ["PGM 3 2\n", "0001\n", "fdfeff\n"], ["PGM 3 2\n", "0001zz\n", "fdfeff\n"]):
    try:
        parse_dump(bad)
    except ValueError:
        continue
    raise SystemExit(f"accepted: {bad}")
print("6 tests passed")
