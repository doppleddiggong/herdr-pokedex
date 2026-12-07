"""Prepare local Space icons from the public source images on explicit use."""
import io
from pathlib import Path
import sys
from urllib.request import urlopen

from PIL import Image, ImageColor

POKEAPI = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/"
BADGES = "https://raw.githubusercontent.com/pret/pokefirered/master/graphics/trainer_card/badges.png"
BALLS = ("poke-ball", "great-ball", "ultra-ball", "master-ball")
POKEMON = (25, 133, 94, 1, 4, 7, 143, 151)
BADGE_COLORS = ("#8e9fae", "#47a3ee", "#f3a445", "#85ce69",
                "#ee8eb8", "#efc85d", "#e76c5e", "#72c382")


def load(url):
    with urlopen(url, timeout=15) as response:
        data = response.read(65537)
    if len(data) > 65536:
        raise ValueError("Unexpected image size")
    with Image.open(io.BytesIO(data), formats=["PNG"]) as image:
        return image.convert("RGBA")


def badge(image, color, background):
    tint = ImageColor.getrgb(color)
    pixels = []
    for red, green, blue, alpha in image.getdata():
        if (red, green, blue, alpha) == background:
            pixels.append((0, 0, 0, 0))
        elif max(red, green, blue) <= 16:
            pixels.append((red, green, blue, alpha))
        else:
            level = red / 255
            pixels.append(tuple(round(channel * level + 38 * level ** 3) for channel in tint) + (alpha,))
    image.putdata(pixels)
    return image


def square(image):
    bounds = image.getbbox()
    if not bounds:
        raise ValueError("Expected visible pixels")
    image = image.crop(bounds)
    size = max(image.size) + 2
    canvas = Image.new("RGBA", (size, size))
    canvas.paste(image, ((size - image.width) // 2, (size - image.height) // 2))
    return canvas


def prepare(folder):
    # Fetch the pack before writing so a transient network failure leaves its prior files alone.
    missing = {i for i in range(1, 21) if not (folder / f"{i}.png").exists()}
    sheet = load(BADGES) if any(slot <= 8 for slot in missing) else None
    if sheet is not None and sheet.size != (128, 16):
        raise ValueError("Unexpected trainer-card badge layout")
    images = {}
    for slot in sorted(missing):
        if slot <= 8:
            start = (slot - 1) * 16
            sprite = badge(sheet.crop((start, 0, start + 16, 16)), BADGE_COLORS[slot - 1], sheet.getpixel((0, 0)))
        elif slot <= 12:
            sprite = load(POKEAPI + f"items/{BALLS[slot - 9]}.png")
        else:
            sprite = load(POKEAPI + f"pokemon/versions/generation-v/icons/{POKEMON[slot - 13]}.png")
        images[slot] = square(sprite)
    folder.mkdir(parents=True, exist_ok=True)
    for slot, sprite in images.items():
        # Exclusive creation preserves an icon added during the download.
        try:
            with (folder / f"{slot}.png").open("xb") as output:
                sprite.save(output, format="PNG")
        except FileExistsError:
            continue
    print(f"Space icon files ready: {sum((folder / f'{i}.png').exists() for i in range(1, 21))}/20")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: prepare-space-icons.py DESTINATION")
    prepare(Path(sys.argv[1]))
