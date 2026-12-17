export const group=i=>['armor','clothes'].includes(i.category)?'body':i.category;
export const name=(i,l)=>i.name?.[l]||i.name?.ko||i.name?.ja||i.id;
export const field=(i,k,l)=>i[k]?.[l]||i[k]?.en||i[k]?.ko||'';
export const canEnhance=i=>['armor','clothes','shoes','weapon'].includes(i.category)&&!(i.category==='weapon'&&['31','54'].includes(String(i.weapon_type)));
export const steps=(d,i)=>canEnhance(i)?d.enhancement.profiles[i.category]?.steps||[]:[];
export function enhanced(d,i,level=0){if(!i.stats)return null;const s=steps(d,i),bonus=s[Math.min(s.length,Math.max(0,level))-1]||{},result={...i.stats};for(const k of Object.keys(result))result[k]+=bonus[k]||0;for(const k of ['wc','hc','attack_speed','ac','dc'])if(!(k in result)&&k in bonus)result[k]=bonus[k];return result;}
export function breakdown(d,i,state={}){const base=i.stats||{},own=enhanced(d,i,state.level);if(!own)return null;const effect=i.set_effect||{},candidate=d.items.find(x=>x.id===effect.required_item?.id);const shoe=['armor','clothes'].includes(i.category)&&candidate?.category==='shoes'?candidate:null;const shoes=state.set&&shoe?enhanced(d,shoe,state.shoeLevel):{};const bonus=state.set?effect.bonuses||{}:{};const total={...own};for(const contribution of [shoes,bonus])for(const [k,v]of Object.entries(contribution))if(typeof v==='number')total[k]=(total[k]||0)+v;return{base,own,shoe,shoes,bonus,total};}
export function durability(i,state={}){if(i.durability==null||['shoes','outfit','ring','necklace'].includes(i.category))return null;const b=i.durability;let bonus=state.durable&&i.category==='clothes'&&i.durability_enhanceable?Math.floor(b/2):0;if(i.category==='weapon'&&i.tier>=1&&String(i.weapon_type)!=='54')bonus=b*(Math.max(1,Math.min(5,state.multiplier||1))-1);return{base:b,bonus,total:b+bonus};}
export function filterItems(d,{query='',category='all',gender='all',tier='all',weapon='all',sort='level_asc',locale='ko',favorites=null}={}){const q=query.trim().toLocaleLowerCase();const result=d.items.filter(i=>(!q||[i.id,...Object.values(i.name)].some(n=>n.toLocaleLowerCase().includes(q)))&&(category==='all'||(category==='defense'?['armor','clothes','shoes','outfit'].includes(i.category):category==='accessory'?['ring','necklace'].includes(i.category):category===i.category))&&(gender==='all'||[gender,'unisex'].includes(i.gender))&&(tier==='all'||String(i.tier)===tier)&&(weapon==='all'||String(i.weapon_type)===weapon)&&(!favorites||favorites.includes(i.id)));const level=i=>['shoes','outfit','shield','weapon','ring','necklace'].includes(i.category)?i.catalog_order||0:i.required_level||0;return result.sort((a,b)=>{const n=name(a,locale).localeCompare(name(b,locale),locale);return sort==='name'?n:((level(a)-level(b))||n)*(sort==='level_desc'?-1:1);});}
export const slot=i=>({shoes:'leg',shield:'shield',weapon:'weapon'})[i.category]||'body';
export const canWear=(m,i)=>!!i&&!!m.equipment[i.id];
export const skinTypes=['0','1','7','31','54'];
export function wearSkin(worn,id,type='0'){
 if(id==null){delete worn.skin;return;}
 if(!skinTypes.includes(type))type='0';
 delete worn.weapon;
 if(type!=='0')delete worn.shield;
 worn.skin={id,type};
}
export function skinPose(type,attack){
 const index=skinTypes.indexOf(type);
 const action=attack?(type==='54'?3:index+1):0;
 return {action,row:type==='54'&&!attack?5:action};
}
export function wear(d,m,character,i,color='0',level=0){if(!canWear(m,i))return false;if(i.gender!=='unisex')character.gender=i.gender;const worn=character.worn[character.gender];const s=slot(i);if(s==='weapon'||(s==='shield'&&worn.skin?.type!=='0'))delete worn.skin;if(s==='weapon'&&!['0','2','4'].includes(String(i.weapon_type)))delete worn.shield;if(s==='shield'&&worn.weapon&&!['0','2','4'].includes(String(d.items.find(x=>x.id===worn.weapon.id)?.weapon_type)))delete worn.weapon;const colors=m.equipment[i.id];worn[s]={id:i.id,color:String(color) in colors?String(color):Object.keys(colors)[0],level:Math.min(steps(d,i).length,Math.max(0,level))};return true;}
export function shoeColor(shoe,color){const id=(shoe.set_dye_colors||{'0':0,'1':1,'2':2,'3':6,'4':5})[String(color)];return shoe.colors.find(c=>String(c.id)===String(id));}
export function colorLabels(d,i,l){const base=d.category_color_labels?.[i.category]||d.color_labels;const labels={...(base?.[l]||base?.ko||{})};if(i.category==='shoes'&&i.set_effect&&!['S0-000-19','S1-000-19'].includes(i.id)){const clothing=d.category_color_labels?.armor||d.color_labels;for(const [dye,id]of Object.entries(i.set_dye_colors||{'0':0,'1':1,'2':2,'3':6,'4':5}))if(labels[id]&&(clothing?.[l]||clothing?.ko)?.[dye])labels[id]=(clothing[l]||clothing.ko)[dye];}return{...labels,...(i.color_labels?.[l]||i.color_labels?.ko||{})};}
// Female Qipao shows its slit facing left. Pure stays closed in both poses.
export function bodyPath(d,m,ch){
 const worn=ch.worn[ch.gender].body;
 if(!worn)return m.genders[ch.gender].body;
 if(worn.id==='C1-065-01'&&ch.facing!=='right'&&String(worn.color)!=='1'){
  const item=d.items.find(i=>i.id===worn.id);
  return item.colors.find(c=>String(c.id)===String(worn.color)).image;
 }
 return m.equipment[worn.id][worn.color];
}
export function layers(d,m,ch){const g=ch.gender,b=m.genders[g],w=ch.worn[g],appearance=ch[g],style=b.styles.find(s=>s.id===appearance.style)||b.styles[0],hair=style.colors.find(c=>c.id===appearance.color)||style.colors[0];const result=[w.leg?m.equipment[w.leg.id][w.leg.color]:b.leg,bodyPath(d,m,ch)];if(!m.covers_hair.includes(w.body?.id))result.push(hair.image);if(w.shield){const p=m.gender_equipment[w.shield.id][g];g==='female'?result.unshift(p):result.push(p);}if(w.weapon){const i=d.items.find(i=>i.id===w.weapon.id),p=m.gender_equipment[i.id][g];i.weapon_type==='54'||(g==='male'&&i.weapon_type!=='27')?result.unshift(p):result.push(p);}return result;}
export function weight(d,worn){const items=new Map(d.items.map(i=>[i.id,i]));const base=Object.values(worn).reduce((s,w)=>s+(items.get(w.id)?.stats?.weight||0),0);const body=items.get(worn.body?.id);const effect=body?.set_effect;const bonus=['armor','clothes'].includes(body?.category)&&effect?.required_item?.id&&effect.required_item.id===worn.leg?.id?effect.bonuses?.weight||0:0;return{base,bonus,total:base+bonus};}

export function speedStage(shoe,level=0,paired=false){
 if(shoe?.category!=='shoes')return null;
 const code=shoe.id.split('-').at(-1);
 if(code==='18')return 2;
 if(code==='09')return 4;
 if(code==='19')return paired?4:0;
 return shoe.set_effect?Math.max(0,Math.min(4,level)):null;
}
export function equipmentStats(d,worn){
 const total={wc:0,hc:0,ac:0,dc:0};
 const find=slot=>d.items.find(i=>i.id===worn[slot]?.id);
 const body=find('body'),shoe=find('leg');
 const paired=!!shoe&&body?.set_effect?.required_item?.id===shoe.id;
 function add(stats){
  for(const [key,value] of Object.entries(stats||{}))
   if(key!=='move_speed_percent')total[key]=(total[key]||0)+value;
 }
 for(const slot of Object.keys(worn)){
  if(slot==='skin')continue;
  const item=find(slot);
  if(item)add(enhanced(d,item,worn[slot].level));
 }
 if(paired)add(body.set_effect.bonuses);
 const speed=speedStage(shoe,worn.leg?.level,paired);
 if(speed)total.move_speed=speed;
 return total;
}

// MarkSide icon order, indexed by attack-sheet row.
export const elementalMotions=[9,8,11,10];
export function elementSheet(d,m,ch){
 const {skin,weapon}=ch.worn[ch.gender];
 if(!ch.attack)return null;
 if(skin){
  const kind=['0','1','7'].indexOf(skin.type);
  return kind<0?null:'c'+Number(ch.gender==='female')+skin.id.padStart(2,'0')+'-'+kind;
 }
 if(!weapon)return null;
 const item=d.items.find(i=>i.id===weapon.id);
 if(!item||['31','54'].includes(String(item.weapon_type)))return null;
 return m.poses.paths[m.gender_equipment[weapon.id][ch.gender]];
}
