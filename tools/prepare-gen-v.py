from pathlib import Path
import json
import sys
import tempfile
import zlib

from PIL import Image

MAX_DIMENSION = 256
MAX_BYTES = 1024 * 1024
MAX_FRAMES = 256


def prepare(source: Path, destination: Path):
    if not source.is_dir():
        raise ValueError("POKEDEX_SPRITE_DIR must be a directory")
    destination.parent.mkdir(parents=True, exist_ok=True)
    stage = Path(tempfile.mkdtemp(prefix="black-white-import-", dir=destination.parent))
    entries = {}
    try:
        for species in range(1, 152):
            entry = {}
            for ext in ("gif", "png"):
                paths = [source / f"{species}.{ext}"]
                if ext == "gif":
                    paths.insert(0, source / "animated" / f"{species}.gif")
                original = next((path for path in paths if path.is_file()), None)
                if original is None:
                    continue
                output = stage / f"{species}.{ext}"
                try:
                    entry[ext] = import_sprite(original, output, ext, entry.get("gif"))
                except PermissionError:
                    raise
                except (OSError, ValueError, EOFError, SyntaxError) as error:
                    print(f"Skipped invalid sprite {original.name}: {error}", file=sys.stderr)
            if entry:
                if "gif" in entry:
                    # Match the animated canvas and artwork in the picker and idle state.
                    with Image.open(stage / f"{species}.gif") as animation:
                        animation.seek(0)
                        still = animation.convert("RGBA")
                        still_path = stage / f"{species}.png"
                        still.save(still_path, format="PNG")
                        entry["png"] = [still.width, still.height,
                                        zlib.adler32(still_path.read_bytes())]
                entries[species] = entry

        (stage / "index.json").write_text(
            json.dumps({"version": 1, "species": entries}, separators=(",", ":")) + "\n",
            encoding="utf-8",
        )
        if destination.exists():
            # Preserve the previous asset pack outside the managed mod folder.
            backup_root = destination.parent.parent.parent / "backups" / "herdr-pokedex"
            backup_root.mkdir(parents=True, exist_ok=True)
            backup = Path(tempfile.mkdtemp(prefix="assets-", dir=backup_root)) / destination.name
            destination.rename(backup)
            try:
                stage.rename(destination)
            except OSError:
                backup.rename(destination)
                raise
            print(f"Previous sprite pack: {backup}")
        else:
            stage.rename(destination)
    finally:
        if stage.exists():
            for item in stage.iterdir():
                item.unlink()
            stage.rmdir()

    stills = sum("png" in entry for entry in entries.values())
    animations = sum("gif" in entry for entry in entries.values())
    print(f"Black/White sprite coverage: {stills}/151 PNG, {animations}/151 GIF")


def import_sprite(original: Path, output: Path, ext: str, animation):
    if original.stat().st_size > MAX_BYTES:
        raise ValueError("file too large")
    with Image.open(original, formats=[ext.upper()]) as sprite:
        width, height = sprite.size
        if not (0 < width <= MAX_DIMENSION and 0 < height <= MAX_DIMENSION):
            raise ValueError("unsupported canvas size")
        if ext == "gif":
            if not 2 <= sprite.n_frames <= MAX_FRAMES:
                raise ValueError("expected an animated GIF")
            for frame in range(sprite.n_frames):
                sprite.seek(frame)
                sprite.load()
                if sprite.info.get("duration", 0) <= 0:
                    raise ValueError("GIF frame has no positive delay")
            # Keep GIF composition, disposal, frame delays and loop metadata byte for byte.
            data = original.read_bytes()
            if not data.endswith(b"\x3b"):
                raise ValueError("GIF is missing its trailer")
            output.write_bytes(data)
        else:
            rgba = sprite.convert("RGBA")
            alpha = rgba.getchannel("A")
            box = alpha.getbbox()
            if box is None or alpha.getextrema()[0] == 255:
                raise ValueError("expected a visible image with transparency")
            # PokeAPI's stationary front image uses a 96x96 canvas. Remove its
            # empty border and use at least the animated canvas when one is present.
            if rgba.size == (96, 96):
                rgba = rgba.crop(box)
                if animation:
                    width, height = max(rgba.width, animation[0]), max(rgba.height, animation[1])
                    canvas = Image.new("RGBA", (width, height))
                    canvas.paste(rgba, ((width - rgba.width) // 2, (height - rgba.height) // 2))
                    rgba = canvas
            width, height = rgba.size
            rgba.save(output, format="PNG")
            data = output.read_bytes()
    return [width, height, zlib.adler32(data)]


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("Usage: prepare-gen-v.py SOURCE DESTINATION")
    prepare(Path(sys.argv[1]), Path(sys.argv[2]))
