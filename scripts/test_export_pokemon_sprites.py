import tempfile
import unittest
from pathlib import Path

from PIL import Image
from export_pokemon_sprites import export_sprite


class ExportTests(unittest.TestCase):
    def test_preserves_composited_pixels_and_variable_delays(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            first = Image.new('RGBA', (4, 4))
            first.putpixel((1, 1), (255, 0, 0, 255))
            second = first.copy()
            second.putpixel((2, 2), (0, 255, 0, 255))
            first.save(root / 'source.png', save_all=True, append_images=[second],
                       duration=[100, 250], loop=0)
            first.save(root / 'idle.png')
            result = export_sprite(root / 'source.png', root / 'idle.png', root / 'sheet.png')
            self.assertEqual(result['delays'], [100, 250])
            self.assertEqual(result['duration'], 350)
            sheet = Image.open(root / 'sheet.png')
            self.assertEqual(sheet.crop((0, 0, 80, 80)).getpixel((39, 39)), (255, 0, 0, 255))
            self.assertEqual(sheet.crop((80, 0, 160, 80)).getpixel((40, 40)), (0, 255, 0, 255))
            self.assertEqual(sheet.getpixel((0, 0))[3], 0)

    def test_all_six_exports_match_every_decoded_frame_and_are_reproducible(self):
        repo = Path(__file__).resolve().parents[1]
        sources = sorted((repo / 'assets/pokemon/emerald').glob('*.png'))
        self.assertEqual(len(sources), 6)
        for source in sources:
            with self.subTest(species=source.stem), tempfile.TemporaryDirectory() as directory:
                output = Path(directory) / 'sheet.png'
                result = export_sprite(source, repo / 'public/sprites' / source.name, output)
                before = output.read_bytes()
                export_sprite(source, repo / 'public/sprites' / source.name, output)
                self.assertEqual(before, output.read_bytes())
                sheet = Image.open(output)
                animation = Image.open(source)
                self.assertGreater(animation.n_frames, 1)
                distinct = set()
                for index in range(animation.n_frames):
                    animation.seek(index)
                    expected = Image.new('RGBA', (80, 80))
                    distinct.add(animation.convert('RGBA').tobytes())
                    expected.paste(animation.convert('RGBA'), result['offset'])
                    x = index % result['columns'] * 80
                    y = index // result['columns'] * 80
                    self.assertEqual(sheet.crop((x, y, x + 80, y + 80)).tobytes(), expected.tobytes())
                self.assertGreater(len(distinct), 1)
                animation.close()
                sheet.close()


if __name__ == '__main__':
    unittest.main()
