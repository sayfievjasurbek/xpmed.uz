"""Shared image preparation for the Academy and ICOST artwork.

Both pages take whatever the source supplied - a photograph, a logo on white,
a logo on black - and need the same three things done to it: photographs
resized to a sensible width, logos keyed to transparency and trimmed, and
everything written as WebP.

The file name has underscores so the other scripts can import it;
prepare-brand-assets.py keeps its own copy of the white keying because it
predates this module and its hyphenated name cannot be imported.
"""
import numpy as np
from PIL import Image
from scipy import ndimage

WHITE = 243                   # a pixel at or above this on every channel is "white"
BLACK = 24                    # ... and at or below this, "black"


def background_alpha(rgb: np.ndarray) -> np.ndarray:
    """Border-connected flat background becomes transparent.

    White and black are treated as one background region, so a white disc on
    a black square loses both, and anything the artwork encloses is kept.
    """
    flat = (rgb >= WHITE).all(axis=2) | (rgb <= BLACK).all(axis=2)
    labels, count = ndimage.label(flat)
    if count == 0:
        return np.full(rgb.shape[:2], 255, np.uint8)
    border = set(labels[0, :]) | set(labels[-1, :]) | set(labels[:, 0]) | set(labels[:, -1])
    border.discard(0)
    return np.where(np.isin(labels, list(border)), 0, 255).astype(np.uint8)


def coloured_alpha(rgb: np.ndarray) -> np.ndarray:
    """Alpha from colourfulness: the artwork is coloured, the backing is not.

    For a logo that does not sit on plain white - Bojin arrived as a white
    disc on black - keying the background by colour cannot work: the soft
    grey ring between white and black belongs to neither. What the artwork
    has and the backing does not is chroma, and a half-blended edge pixel
    keeps half its alpha, which gives a soft edge.
    """
    values = rgb.astype(np.int16)
    chroma = values.max(axis=2) - values.min(axis=2)
    return np.clip((chroma - 10) * 9, 0, 255).astype(np.uint8)


def border_is_white(rgb: np.ndarray) -> bool:
    edges = np.concatenate([rgb[0, :], rgb[-1, :], rgb[:, 0], rgb[:, -1]])
    return bool(((edges >= WHITE).all(axis=1)).mean() > 0.9)


def photograph(source, target, width: int, quality: int = 86) -> str:
    image = Image.open(source).convert('RGB')
    scaled = image.copy()
    scaled.thumbnail((width, width * 3), Image.LANCZOS)
    target.parent.mkdir(parents=True, exist_ok=True)
    scaled.save(target, 'WEBP', quality=quality, method=6)
    return f'{image.width}x{image.height} -> {scaled.width}x{scaled.height}, {target.stat().st_size // 1024} KB'


def logo(source, target, box=(420, 200)) -> str:
    image = Image.open(source).convert('RGBA')
    # A PNG's own transparency is flattened onto white, not onto the black
    # that convert('RGB') would leave behind.
    flat = Image.new('RGB', image.size, (255, 255, 255))
    flat.paste(image, (0, 0), image)
    array = np.asarray(flat)
    on_white = border_is_white(array)
    alpha = background_alpha(array) if on_white else coloured_alpha(array)
    rgba = Image.fromarray(np.dstack([array, alpha]), 'RGBA')
    bbox = rgba.getbbox()
    if bbox:
        rgba = rgba.crop(bbox)
    rgba.thumbnail(box, Image.LANCZOS)
    target.parent.mkdir(parents=True, exist_ok=True)
    rgba.save(target, 'WEBP', quality=94, method=6)
    transparent = int((np.asarray(rgba)[:, :, 3] == 0).sum())
    keyed = 'white keyed' if on_white else 'chroma keyed'
    return f'{image.width}x{image.height} -> {rgba.width}x{rgba.height}, {keyed}, {transparent / (rgba.width * rgba.height) * 100:.0f}% transparent'
