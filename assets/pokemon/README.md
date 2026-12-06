# Emerald animation sources

The six APNG files in `emerald/` are unmodified PokeAPI Generation III Emerald
front animations, pinned to commit `d7b009d97244ac1454f6ef44ed808ad5b9f8edab`.
Exact URLs, input/output SHA-256 hashes, frame durations, IDs, and canvas offsets
are in `src/data/pokemon.generated.json`.

[PokeAPI source directory](https://github.com/PokeAPI/sprites/tree/d7b009d97244ac1454f6ef44ed808ad5b9f8edab/sprites/pokemon/versions/generation-iii/emerald/animated)

The upstream `LICENCE.txt` is preserved here. It identifies image contents as
copyright The Pokémon Company and distributes the repository under CC0 1.0.
The repository license does not transfer ownership of Pokémon artwork.

## Reproduce the exported assets

Normal website builds use checked-in PNG sheets and require neither Python nor
network access to PokeAPI. To intentionally regenerate them:

```sh
python3 -m venv .venv-sprites
.venv-sprites/bin/pip install -r scripts/requirements-sprites.txt
.venv-sprites/bin/python -m unittest discover -s scripts -p 'test_*.py'
.venv-sprites/bin/python scripts/export_pokemon_sprites.py
```

Pillow 12.0.0 composites each APNG frame, including its blend/disposal behavior.
Frames are centered on an 80×80 transparent canvas, without resampling pixels,
then packed into an eight-column sheet. Generated CSS retains variable frame
delays and uses discrete changes. The original idle PNG is aligned to the first
frame's visible bounds at the same scale. The shared canvas fits inside each
existing slot; artwork is slightly smaller than before to leave room for motion.

Conversion tests compare every exported frame to its composited source, check
variable timing and transparency, and verify repeat exports are byte-identical.
