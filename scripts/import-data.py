"""Import only runtime catalog fields and referenced images from a GodiNavi checkout."""
import ast,json,shutil,sys
from pathlib import Path
from PIL import Image
root=Path(sys.argv[1]).resolve()
dest=Path(__file__).resolve().parents[1]/'data'
src=root/'private/content-source/equipment'
dest.mkdir(exist_ok=True)
catalog=json.loads((src/'armor_catalog.json').read_text(encoding='utf-8'))
fields='id gender sprite_id item_id name stats stats_text colors category required_level description effects_text durability_enhanceable durability tier catalog_order weapon_type weapon_type_names set_effect set_description paired_accessory_id color_labels set_dye_colors cosmetic_only dye_contributors unknown_color_ids'.split()
clean={k:catalog[k] for k in ('schema_version','image','color_labels','category_color_labels','enhancement') if k in catalog}
clean['items']=[{k:i[k] for k in fields if k in i} for i in catalog['items']]
# December 17 client weapon table, keyed by weapon item ID (base WC).
weapon_wc = {
    0: 15, 1: 17, 2: 20, 3: 22, 4: 20, 5: 22, 6: 22, 7: 24,
    8: 16, 9: 18, 10: 21, 11: 10, 12: 17, 13: 20, 14: 27, 15: 28,
    16: 30, 17: 28, 18: 9, 19: 12, 20: 14, 21: 18, 22: 22, 23: 28,
    24: 24, 25: 28, 26: 34, 29: 25, 30: 20, 31: 30, 32: 15, 33: 21,
    34: 25, 35: 28, 36: 33, 37: 31, 38: 31, 39: 29, 40: 30, 41: 32,
    44: 14, 45: 36, 46: 33, 47: 41, 48: 22, 49: 22, 50: 34, 51: 38,
    52: 39, 53: 42, 54: 47, 55: 48, 56: 25, 57: 48, 58: 46, 59: 46,
    60: 39, 61: 40, 62: 21, 63: 39, 64: 39, 65: 35, 66: 34, 67: 49,
    68: 56, 69: 57, 70: 30, 71: 57, 72: 55, 73: 55, 78: 41, 79: 48,
    80: 40, 81: 48, 91: 1, 92: 1, 93: 1,
}
# Weight is read from individual items, not the WC table.
# In-game listings (67/81) and the December 17 correction (69).
confirmed_weights = {67: 10, 69: 14, 81: 10}
inn_outfits = {'O0-cosmetic-29': 10, 'O1-cosmetic-30': 10,
               'O0-cosmetic-42': 11, 'O1-cosmetic-42': 11}
costume_description = next(i['description'] for i in clean['items'] if i['id'] == 'O0-000-01')
instrument_mp = {91: 2, 92: 4, 93: 6}
for item in clean['items']:
    if item['id'] in inn_outfits:
        item.update(category='outfit', cosmetic_only=True, required_level=0,
                    catalog_order=inn_outfits[item['id']], description=costume_description,
                    stats=None, durability=None, durability_enhanceable=False, effects_text={})
    if item['category'] != 'weapon':
        continue
    item_id = int(item['item_id'])
    if item_id in weapon_wc:
        item['stats']['wc'] = weapon_wc[item_id]
    if item_id in confirmed_weights:
        item['stats']['weight'] = confirmed_weights[item_id]
    if item_id == 69 and item['durability'] == 150:
        item['durability'] = 450
    if item_id in instrument_mp:
        item['stats']['max_mp'] = instrument_mp[item_id]
for kind in clean['enhancement'].get('visual_effects',{}).values():
    for preset in kind.values():preset.pop('source',None)
character=json.loads((src/'character_preview.json').read_text(encoding='utf-8'))
for gender in character['genders'].values():
    gender['styles']=[s for s in gender['styles'] if int(s['id']) in {*range(27),*range(30,46)}]
texts=next(ast.literal_eval(n.value) for n in ast.parse((root/'source/godinavi/armor_catalog_ui.py').read_text(encoding='utf-8')).body if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='TEXTS' for t in n.targets))
workbench_ast=ast.parse((root/'source/godinavi/catalog_workbench.py').read_text(encoding='utf-8'))
workbench={n.targets[0].id:ast.literal_eval(n.value) for n in workbench_ast.body if isinstance(n,ast.Assign) and isinstance(n.targets[0],ast.Name) and n.targets[0].id in ('LABELS','WORKBENCH_TEXT')}
(dest/'workbench.json').write_text(json.dumps(workbench,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
for name,value in [('catalog.json',clean),('character.json',character),('labels.json',texts)]:
    (dest/name).write_text(json.dumps(value,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
paths=set()
def walk(value):
    if isinstance(value,dict):
        for v in value.values():walk(v)
    elif isinstance(value,list):
        for v in value:walk(v)
    elif isinstance(value,str) and value.endswith('.webp'):paths.add(value)
walk(clean);walk(character)
paths.update(f'backgrounds/{n}.webp' for n in ('warehouse','snow','grass','cave','city'))
for relative in sorted(paths):
    p=Path(relative)
    if p.is_absolute() or '..' in p.parts:raise ValueError('Unsafe asset path')
    target=dest/p;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(src/p,target)
for relative in {c['image'] for i in clean['items'] for c in i['colors']}:
    with Image.open(src/relative) as image:
        image=image.convert('RGBA');bounds=image.getchannel('A').getbbox()
        if bounds:
            image=image.crop(bounds)
            scale=min(64/image.width,76/image.height,3)
            image=image.resize((max(1,round(image.width*scale)),max(1,round(image.height*scale))),Image.Resampling.NEAREST)
        preview=Image.new('RGBA',(80,80));preview.alpha_composite(image,((80-image.width)//2,(80-image.height)//2))
        target=dest/'thumbs'/relative;target.parent.mkdir(parents=True,exist_ok=True);preview.save(target,lossless=True)
# Static hosting can omit the charset for text/plain. A UTF-8 BOM makes direct
# browser navigation deterministic, including browsers configured for Korean.
(dest/'ASSET_NOTICE.txt').write_text(
    (root/'licenses/ASSET_NOTICE.txt').read_text(encoding='utf-8-sig'),
    encoding='utf-8-sig')
shutil.copyfile(root/'LICENSE.txt',dest.parent/'LICENSE.txt')
print(f'Imported {len(clean["items"])} items and {len(paths)} referenced images.')
