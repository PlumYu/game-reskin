import argparse
from pathlib import Path
from PIL import Image


def iter_pngs(root: Path):
    for path in root.rglob("*.png"):
        if path.is_file():
            yield path


def rgba_bytes(path: Path):
    with Image.open(path) as image:
        if getattr(image, "is_animated", False):
            return None
        rgba = image.convert("RGBA")
        return rgba.size, rgba.tobytes()


def optimize_png(path: Path) -> tuple[bool, int]:
    original_size = path.stat().st_size
    original_pixels = rgba_bytes(path)
    if original_pixels is None:
        return False, 0

    with Image.open(path) as image:
        temp_path = path.with_name(f"{path.name}.opt.tmp.png")
        try:
            image.save(temp_path, format="PNG", optimize=True, compress_level=9)
            if temp_path.stat().st_size >= original_size:
                return False, 0
            optimized_pixels = rgba_bytes(temp_path)
            if optimized_pixels != original_pixels:
                raise RuntimeError(f"pixel mismatch after PNG optimize: {path}")
            saved = original_size - temp_path.stat().st_size
            temp_path.replace(path)
            return True, saved
        finally:
            if temp_path.exists():
                temp_path.unlink()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--package", required=True, help="Build package directory")
    args = parser.parse_args()

    package_dir = Path(args.package).resolve()
    if not package_dir.exists() or not package_dir.is_dir():
        raise SystemExit(f"package directory does not exist: {package_dir}")

    scanned = 0
    changed = 0
    saved_total = 0
    for path in iter_pngs(package_dir):
        scanned += 1
        did_change, saved = optimize_png(path)
        if did_change:
            changed += 1
            saved_total += saved

    print(f"png lossless optimize: scanned {scanned}, changed {changed}, saved {saved_total} bytes")


if __name__ == "__main__":
    main()
