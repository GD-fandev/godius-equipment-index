"""Regenerate numerical fixtures with the original GodiNavi renderer.

Usage: python scripts/reference-effects.py /path/to/godimap
Requires Pillow and numpy; not needed for npm test or deployment.
"""
import base64, gzip, hashlib, json, sys
from pathlib import Path
import numpy as np
from PIL import Image

root = Path(sys.argv[1]).resolve()
sys.path.insert(0, str(root/'source'))
from catalog_glow import compose_layers, apply_outline, weapon_segment, Sparkles
from catalog_backgrounds import scene_layout

repo = Path(__file__).resolve().parents[1]
data = json.loads((repo/'data/catalog.json').read_text(encoding='utf-8'))
m = json.loads((repo/'data/character.json').read_text(encoding='utf-8'))
assets = {}
def image(path):
    im = Image.open(repo/'data'/path).convert('RGBA')
    assets[path] = dict(width=im.width, height=im.height, bytes=encode(im.tobytes()))
    return im
def encode(raw):
    return base64.b64encode(raw).decode()

cases, segments, items, particles = [], [], [], []
for gender in ('male','female'):
    b = m['genders'][gender]
    body = image(b['body'])
    armor = next(i for i in data['items'] if i['category']=='armor' and i['gender']==gender and i['required_level']==90)
    armor_path = m['equipment'][armor['id']]['0']
    shield = next(i for i in data['items'] if i['category']=='shield' and i['id'] in m['gender_equipment'])
    shield_path = m['gender_equipment'][shield['id']][gender]
    for kind in ('0','1','2','3','4','5','7','27'):
        weapon = next(i for i in data['items'] if i['category']=='weapon' and str(i['weapon_type'])==kind and i['id'] in m['gender_equipment'])
        wp = m['gender_equipment'][weapon['id']][gender]
        segment = weapon_segment(image(wp), body, kind)
        segments.append(dict(weapon=wp,body=b['body'],kind=kind,expected=segment))
        paths = [b['leg'],armor_path,b['styles'][0]['colors'][0]['image']]
        if kind in ('0','2','4'):
            paths.insert(0,shield_path) if gender=='female' else paths.append(shield_path)
        paths.insert(0,wp) if gender=='male' and kind!='27' else paths.append(wp)
        layers = {p:image(p) for p in paths}
        for level in ('7','8','9'):
            presets = {armor_path:data['enhancement']['visual_effects']['armor'][level],wp:data['enhancement']['visual_effects']['weapon'][level]}
            background = (83,71,55)
            out = compose_layers(layers,presets,background)
            cases.append(dict(name=f'{gender}-{kind}-{level}',paths=paths,presets=list(presets.items()),background=background,expected=encode(out.tobytes())))
            if kind=='0':
                for p,preset in presets.items():
                    items.append(dict(path=p,preset=preset,expected=encode(apply_outline(layers[p],preset).tobytes())))
            if level=='9' and kind in ('0','27'):
                for p,preset in presets.items():
                    spec=preset['sparkle'];star=image(spec['texture'])
                    emitter=Sparkles(spec,(0,0,136,120),segment if p==wp else None,seed=42)
                    mask=np.ones((120,136),dtype=np.float32)
                    for front in paths[paths.index(p)+1:]:
                        mask*=1-np.asarray(layers[front].getchannel('A'),dtype=np.float32)/255
                    for _ in range(12):emitter.step(1/30)
                    rgb=np.asarray(out.convert('RGB'),dtype=np.float32)/255
                    emitter.draw(rgb,star,mask)
                    expected=Image.fromarray(np.uint8(np.clip(rgb*255,0,255)),'RGB').convert('RGBA')
                    particles.append(dict(case=len(cases)-1,path=p,preset=spec,particles=emitter.particles,expected=encode(expected.tobytes())))
layouts=[]
for key in ('warehouse','snow','grass','cave','city'):
    background=Image.open(repo/'data/backgrounds'/f'{key}.webp')
    for viewport in ((330,500),(408,360),(220,260),(350,700),(720,300)):
        scene,box,scale=scene_layout(background,viewport,(136,120))
        layouts.append(dict(source=list(background.size),viewport=viewport,expected=dict(width=scene.width,height=scene.height,left=(background.width-scene.width)//2,top=(background.height-scene.height)//2,x=box[0],y=box[1],scale=scale)))
result=dict(source_sha256=hashlib.sha256((root/'source/catalog_glow.py').read_bytes()).hexdigest(),assets=assets,cases=cases,segments=segments,items=items,particles=particles,layouts=layouts)
target=repo/'tests/fixtures/effects.json.gz';target.parent.mkdir(parents=True,exist_ok=True)
target.write_bytes(gzip.compress(json.dumps(result,separators=(',',':'),default=float).encode(),mtime=0))
print(f'{len(cases)} composites, {len(segments)} weapon axes, {len(items)} item outlines, {len(particles)} particle frames; {target.stat().st_size} bytes')
