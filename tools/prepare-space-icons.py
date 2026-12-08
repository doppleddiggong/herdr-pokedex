"""Download local Black/White item sprites for Space Poké Balls."""
import io
from pathlib import Path
import sys
from urllib.request import urlopen
from PIL import Image

SOURCE = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/"
BALLS = ('poke-ball', 'great-ball', 'ultra-ball', 'master-ball', 'safari-ball', 'net-ball', 'dive-ball', 'nest-ball', 'repeat-ball', 'timer-ball', 'luxury-ball', 'premier-ball', 'dusk-ball', 'heal-ball', 'quick-ball', 'cherish-ball', 'fast-ball', 'level-ball', 'lure-ball', 'heavy-ball', 'love-ball', 'friend-ball', 'moon-ball', 'sport-ball', 'park-ball', 'dream-ball')


def prepare(folder):
    images = {}
    for slot, name in enumerate(BALLS, 9):
        with urlopen(SOURCE + name + ".png", timeout=15) as response:
            data = response.read(65537)
        if len(data) > 65536:
            raise ValueError("Unexpected image size")
        with Image.open(io.BytesIO(data), formats=["PNG"]) as image:
            image = image.convert("RGBA")
            bounds = image.getbbox()
            if not bounds:
                raise ValueError("Expected visible pixels")
            image = image.crop(bounds)
            size = max(image.size) + 2
            canvas = Image.new("RGBA", (size, size))
            canvas.paste(image, ((size - image.width) // 2, (size - image.height) // 2))
            images[slot] = canvas
    folder.mkdir(parents=True, exist_ok=True)
    for slot, image in images.items():
        image.save(folder / f"{slot}.png")
    print(f"Space Poke Balls ready: {len(images)}/{len(BALLS)}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: prepare-space-icons.py DESTINATION")
    prepare(Path(sys.argv[1]))
