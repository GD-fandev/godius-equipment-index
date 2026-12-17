"""Export attack-only elemental frames and upright status icons."""
import json
from pathlib import Path
import sys
from PIL import Image

repo = Path(__file__).resolve().parents[1]
coding = repo.parents[3]
sys.path.insert(0, str(coding/'클뜯/Tools/sprite'))
from spr_decode import decode_frames
from spr2_decode import decode_frames as ui_frames

client = Path(sys.argv[1]) if len(sys.argv)>1 else coding/'godius_client/base'
out = repo/'data/poses/elements'
out.mkdir(parents=True, exist_ok=True)
# MarkSide order is fire, ice, neutral, holy. Motion numbers differ.
motions = (9, 8, 11, 10)
icons = ui_frames(client/'data/ui/markside.spr2')
for index, motion in enumerate(motions, 1):
    icons[index].save(out/f'{motion}.png')

def export(key, stem):
    sheet = Image.new('RGBA', (544,480))
    for row, motion in enumerate(motions):
        frames = decode_frames(client/'char'/f'{stem}{motion:02}.spr',
                               client/'data/system/default.pal', positioned=True)
        assert len(frames)==12, stem
        for col in range(4):
            frame = frames[3*col+2].transpose(Image.Transpose.ROTATE_270)
            assert frame.size==(136,120) and frame.getbbox(), stem
            sheet.alpha_composite(frame,(136*col,120*row))
    sheet.save(out/f'{key}.webp',lossless=True,method=0)

items = json.loads((repo/'data/catalog.json').read_text('utf8'))['items']
skins = json.loads((repo/'data/poses.json').read_text('utf8'))['skins']
for sex in range(2):
    for item in items:
        if item['category']=='weapon' and str(item['weapon_type']) not in ('31','54'):
            export(f"{item['id']}-{sex}",f"weapon/w{sex}{item['sprite_id']:02}00")
    for skin in skins:
        key = f"c{sex}{int(skin['id']):02}"
        for kind in range(3):
            export(f'{key}-{kind}',f'{key}{kind:02}')
