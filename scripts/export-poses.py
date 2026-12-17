from pathlib import Path
import json, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

repo = Path(__file__).resolve().parents[1]
root = repo.parents[3]
client = root/'godius_client/base'
tools = root/'클뜯'
sys.path.insert(0,str(tools/'Tools/sprite'))
from spr_decode import decode_frames
out = repo/'data/poses'

def read(path):
    return json.loads(path.read_text('utf-8-sig'))

def part(folder,sex,num,color):
    return f'{folder}/{folder[0]}{sex}{num:02}0{color}'

def export(job):
    name, layers, motions, icon = job
    target = out/(name+'.webp')
    sheet = Image.new('RGBA',(544,120*len(motions)))
    for row,motion in enumerate(motions):
        for layer in layers:
            path = client/'char'/f'{layer}{motion}.spr'
            frames = decode_frames(path,client/'data/system/default.pal',positioned=True)
            # Each direction has three frames. Use the first idle and final attack.
            offset = 0 if motion.endswith('00') else 2
            for col,start in enumerate([0,3,6,9]):
                frame = frames[start+offset].rotate(-90,expand=True)
                sheet.alpha_composite(frame,(136*col,120*row))
    if icon:
        sheet.crop((136,0,272,120)).save(out/(name+'-icon.webp'),lossless=True)
    sheet.save(target,lossless=True,method=0)

def main():
    out.mkdir(exist_ok=True)
    m=read(repo/'data/character.json')
    items=read(repo/'data/catalog.json')['items']
    original={i['id']:i for i in read(repo.parents[1]/'content-source/equipment/armor_catalog.json')['items']}
    poses=dict(paths={},motions={},skins=[],extras=[])
    jobs={}
    def register(path,layers,motions=('00','01','02','03','04'),icon=False):
        key=Path(path).stem
        poses['paths'][path]=key
        jobs[key]=(key,layers,motions,icon)
    for g,b in m['genders'].items():
        for p in [b['body'],b['leg']]+[c['image'] for s in b['styles'] for c in s['colors']]:
            register(p,[p[10:-7]])
    for sex,g in enumerate(['male','female']):
        for j,(body,head,leg,names) in enumerate([
            (62,94,94,['산타룩','サンタルック','Santa Look','聖誕裝']),
            (63,None,11,['설빔','晴れ着','New Year Hanbok','新年韓服']),
            (38,None,10,['기모노','着物','Kimono','和服'])]):
            key=f'O{sex}-season-{j}'
            colors=[]
            for c in range(5):
                p=f'poses/{key}-{c}.webp'
                layers=[part('leg',sex,leg,c),part('body',sex,body,c)]
                if head is not None: layers.append(part('head',sex,head,c))
                register(p,layers,icon=True)
                colors.append(dict(id=c,image=p.replace('.webp','-icon.webp')))
            poses['extras'].append(dict(id=key,gender=g,sprite_id=body,item_id=[61,62,37+sex][j],category='outfit',
                name=dict(zip(['ko','ja','en','zh-TW'],names)),colors=colors,required_level=0,stats=None,
                durability_enhanceable=False,catalog_order=12+j,covers=head is not None))
    for i in items:
        key=i['id']
        if key in m['gender_equipment']:
            t=str(i.get('weapon_type'))
            motion={'1':2,'3':2,'5':2,'7':3,'31':4}.get(t,1)
            poses['motions'][key]=motion
            for sex,g in enumerate(['male','female']):
                path=m['gender_equipment'][key][g]
                stem=f"{i['category']}/{i['category'][0]}{sex}{i['sprite_id']:02}00"
                name=f'{key}-{sex}'
                poses['paths'][path]=name
                jobs[name]=(name,[stem],(['00','01','03'] if t=='54' else ['00',f'0{motion}']),False)
        elif key in m['equipment']:
            parts=original.get(key,{}).get('parts',{})
            sex=int(i['gender']=='female')
            for color,p in m['equipment'][key].items():
                if '/equipment/' not in p:
                    register(p,[p[10:-7]])
                    continue
                layers=[]
                if parts.get('shoes') is not None: layers.append(part('leg',sex,parts['shoes'],color))
                layers.append(part('body',sex,i['sprite_id'],color))
                if key in m['covers_hair']: layers.append(part('head',sex,parts.get('head') or 83,color))
                register(p,layers)
    strings={k:read(client/f'localize/strings/{k.lower()}.json') for k in ['ko','ja','en','zh-TW']}
    for j in (5,6,7):
        name={k:v.get(f'ITEM_WEAPON_SHAPE_{j}') for k,v in strings.items()}
        name['ja']={5: 'キャンディケイン', 6: 'スノーマン', 7: 'キャンディ'}[j]
        Image.open(tools/f'decoded/icon/spr2/weaponshape_{j:03}.png').save(out/f'skin{j}.webp',lossless=True)
        poses['skins'].append(dict(id=str(j),name=name,image=f'poses/skin{j}.webp'))
        for sex in range(2):
            k=f'c{sex}{j:02}'
            jobs[k]=(k,[k],['0000','0001','0102','0203','0304','0500','0601'],False)
    missing=set()
    for key,layers,motions,_ in jobs.values():
        for p in layers:
            for mo in motions:
                if not (client/'char'/f'{p}{mo}.spr').exists(): missing.add(p+mo)
    if missing: raise FileNotFoundError(sorted(missing))
    (out.parent/'poses.json').write_text(json.dumps(poses,ensure_ascii=False),encoding='utf8')
    with ProcessPoolExecutor(6) as pool:
        list(pool.map(export,jobs.values(),chunksize=10))

if __name__=='__main__': main()
