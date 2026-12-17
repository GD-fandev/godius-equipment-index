import {watchHolidays} from './winter.js';
import {comparisonItems,comparisonContext} from './comparison.js';
import * as C from './core.js';
import {asset,drawItem,drawCharacter} from './render.js';
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;return node;};
const button=(text,action,cls)=>{const b=el('button',text,cls);b.type='button';b.addEventListener('click',action);return b;};
const locales=['ko','ja','en','zh-TW'],codes=['KR','JP','EN','ZH'];
const extra={
ko:{list:'장비 목록',detail:'상세 정보',fitting:'착용 미리보기',worn:'착용 장비',gender:'성별',background:'배경',hair:'헤어스타일',hairColor:'머리색',reset:'초기화',favorite:'즐겨찾기',compare:'비교',clearCompare:'비교 해제',wear:'입기',remove:'벗기',tier:'차수',normal:'일반',kind:'분류',weapon:'무기',ring:'반지',necklace:'목걸이',accessory:'장신구',defense:'방어구',attack_speed:'공격속도',durability:'내구도',durable:'내구도 강화',shoeLevel:'신발 강화',emptyWorn:'착용한 장비 없음',noPreview:'착용 미리보기 미지원',error:'자료를 불러오지 못했습니다. 새로고침해 주세요.',retry:'다시 불러오기',notice:'리소스 안내',selected:'선택 장비',compared:'비교 장비',setBonus:'세트 효과',total:'합계',pair:'세트 장비',unisex:'공용',loading:'불러오는 중…',noCompare:'같은 분류의 장비가 없습니다.',backgrounds:['창고','눈밭','초원','동굴','도시'],hairColors:['금색','흰색','빨강','검정','파랑','갈색','초록','하늘색','보라']},
ja:{list:'装備一覧',detail:'詳細',fitting:'試着プレビュー',worn:'着用装備',gender:'性別',background:'背景',hair:'髪型',hairColor:'髪色',reset:'初期化',favorite:'お気に入り',compare:'比較',clearCompare:'比較解除',wear:'着る',remove:'外す',tier:'次数',normal:'通常',kind:'分類',weapon:'武器',ring:'指輪',necklace:'首飾り',accessory:'装飾品',defense:'防具',attack_speed:'攻撃速度',durability:'耐久',durable:'耐久強化',shoeLevel:'靴の強化',emptyWorn:'着用装備なし',noPreview:'試着プレビュー非対応',error:'データを読み込めません。再読み込みしてください。',retry:'再読み込み',notice:'素材について',selected:'選択装備',compared:'比較装備',setBonus:'セット効果',total:'合計',pair:'セット装備',unisex:'共用',loading:'読み込み中…',noCompare:'同じ分類の装備がありません。',backgrounds:['倉庫','雪原','草原','洞窟','街'],hairColors:['金色','白','赤','黒','青','茶色','緑','水色','紫']},
en:{list:'Equipment',detail:'Details',fitting:'Fitting room',worn:'Equipped',gender:'Gender',background:'Background',hair:'Hairstyle',hairColor:'Hair color',reset:'Reset',favorite:'Favorites',compare:'Compare',clearCompare:'Clear comparison',wear:'Equip',remove:'Remove',tier:'Tier',normal:'Normal',kind:'Category',weapon:'Weapon',ring:'Ring',necklace:'Necklace',accessory:'Accessories',defense:'Armor',attack_speed:'Attack speed',durability:'Durability',durable:'Durability boost',shoeLevel:'Shoe enhancement',emptyWorn:'No equipment',noPreview:'Preview unavailable',error:'Unable to load data. Please reload.',retry:'Reload',notice:'Asset notice',selected:'Selected',compared:'Compared',setBonus:'Set bonus',total:'Total',pair:'Set equipment',unisex:'Unisex',loading:'Loading…',noCompare:'No equipment in this category.',backgrounds:['Warehouse','Snowfield','Grassland','Cave','City'],hairColors:['Gold','White','Red','Black','Blue','Brown','Green','Light blue','Purple']},
'zh-TW':{list:'裝備列表',detail:'詳細資訊',fitting:'試穿預覽',worn:'穿戴裝備',gender:'性別',background:'背景',hair:'髮型',hairColor:'髮色',reset:'重設',favorite:'我的最愛',compare:'比較',clearCompare:'取消比較',wear:'穿上',remove:'卸下',tier:'階級',normal:'一般',kind:'分類',weapon:'武器',ring:'戒指',necklace:'項鍊',accessory:'飾品',defense:'防具',attack_speed:'攻擊速度',durability:'耐久',durable:'耐久強化',shoeLevel:'鞋子強化',emptyWorn:'沒有穿戴裝備',noPreview:'不支援試穿預覽',error:'無法載入資料，請重新整理。',retry:'重新載入',notice:'素材說明',selected:'所選裝備',compared:'比較裝備',setBonus:'套裝效果',total:'合計',pair:'套裝裝備',unisex:'共用',loading:'載入中…',noCompare:'沒有同類型裝備。',backgrounds:['倉庫','雪地','草原','洞窟','城市'],hairColors:['金色','白色','紅色','黑色','藍色','棕色','綠色','淺藍色','紫色']}}
let compareFilters={tier:'all',weapon:'all',category:''},compareContext='',characterTurn=0;
let data,manifest,labels,workbench,selected,compared,comparisonState,comparisonError='';
let saved={};try{saved=JSON.parse(localStorage.getItem('godius-equipment-v1')||'{}')||{};}catch{}
let locale=locales.includes(saved.locale)?saved.locale:navigator.language.startsWith('ja')?'ja':navigator.language.startsWith('ko')?'ko':navigator.language.startsWith('zh')?'zh-TW':'en';
const states=new Map(),filters={category:'armor',gender:'male',tier:'all',weapon:'all',sort:'level_asc',color:'0',shoeMode:'clothing'};
const ch={facing:'left',gender:'male',background:'warehouse',male:{style:'0',color:'0'},female:{style:'0',color:'0'},worn:{male:{},female:{}}};
const code=()=>codes[locales.indexOf(locale)],t=k=>extra[locale][k]??labels?.[code()]?.[k]??k,w=i=>workbench.LABELS[code()][i],wt=i=>workbench.WORKBENCH_TEXT[code()][i];
const n=i=>C.name(i,locale),f=(i,k)=>C.field(i,k,locale),pick=values=>values[locales.indexOf(locale)];
const state=i=>{if(!states.has(i.id))states.set(i.id,{color:String(i.colors[0]?.id??0),level:0,shoeLevel:0,set:false,durable:false,multiplier:1});return states.get(i.id);};
const group=()=>['armor','clothes','shoes','outfit'].includes(filters.category)?'defense':['accessory','ring','necklace'].includes(filters.category)?'accessory':filters.category;
const stageText=v=>v?pick([v+'단계',v+'段階','Stage '+v,v+'階']):'—';
const metric=k=>k==='max_mp'?pick(['최대 MP','最大MP','Max MP','最大MP']):['ac','dc','wc','hc'].includes(k)?k.toUpperCase():t(k==='move_speed_percent'?'move_speed':k);
function persist(){try{localStorage.setItem('godius-equipment-v1',JSON.stringify({locale,character:ch,filters}));}catch{}}
function options(node,entries,value){node.replaceChildren(...entries.map(([v,label])=>{const o=el('option',label);o.value=v;return o;}));node.value=value;if(node.selectedIndex<0)node.selectedIndex=0;}
function tierText(i){return !i.tier?t('normal'):pick([`${i.tier}차`,`${i.tier}次`,`Tier ${i.tier}`,`${i.tier}階`]);}
function categoryName(i){const names={'31':['지팡이','杖','Staff','法杖'],'54':['악기','楽器','Instrument','樂器'],'0':['한손검','片手剣','One-handed sword','單手劍'],'1':['양손검','両手剣','Two-handed sword','雙手劍'],'2':['한손도끼','片手斧','One-handed axe','單手斧'],'3':['양손도끼','両手斧','Two-handed axe','雙手斧'],'4':['한손둔기','片手鈍器','One-handed blunt weapon','單手鈍器'],'5':['양손둔기','両手鈍器','Two-handed blunt weapon','雙手鈍器'],'7':['창','槍','Spear','槍']};return i.category==='weapon'?(names[i.weapon_type]?pick(names[i.weapon_type]):f(i,'weapon_type_names')):t(i.category);}
function metadata(i,short=false){return `${categoryName(i)} · ${i.tier!=null?tierText(i):`${short?'Lv.':t('level')+' '}${i.required_level??'—'}`}`;}
function radios(id,entries,value,onchange,label){const box=$(id);box.replaceChildren();box.hidden=!entries.length;box.setAttribute('role','group');box.setAttribute('aria-label',label);for(const [v,text]of entries){const l=el('label',null,'radio'),input=el('input');input.type='radio';input.name=id;input.value=v;input.checked=v===value;input.addEventListener('change',()=>onchange(v));l.append(input,el('span',text));box.append(l);}}
function changeFilter(key,value){filters[key]=value;persist();renderFilters();renderList();}
function renderFilters(){
 const g=group();$('categories').replaceChildren(...['defense','weapon','shield','accessory','skin'].map((k,index)=>{const b=button(k==='skin'?pick(['외형','外見','Skins','外觀']):w(index),()=>{filters.category=k==='defense'?'armor':k;filters.tier='all';filters.weapon='all';filters.color='0';comparisonError='';persist();renderFilters();applyGlobalColor();renderList();});b.setAttribute('aria-pressed',String(g===k));return b;}));
 const kinds=g==='defense'?['armor','clothes','shoes','outfit']:g==='accessory'?['accessory','ring','necklace']:[];
 radios('kind',kinds.map(k=>[k,k==='accessory'?t('all'):t(k)]),filters.category,v=>{filters.category=v;filters.color='0';persist();renderFilters();applyGlobalColor();renderList();},w(14));
 radios('filter-gender',g==='defense'?['all','male','female'].map(k=>[k,t(k)]):[],filters.gender,v=>changeFilter('gender',v),t('gender'));
 $('sort').parentElement.hidden=g==='skin';
 const tiers=g==='defense'||g==='skin'?[]:['all',...(g==='accessory'?[]:['0']),'1','2','3',...(g==='shield'?[]:['4'])];
 radios('tier',tiers.map(v=>[v,v==='all'?t('all'):tierText({tier:+v})]),filters.tier,v=>changeFilter('tier',v),t('tier'));
 $('weapon-filter').hidden=g!=='weapon';const types=[...new Set(data.items.filter(i=>i.category==='weapon').map(i=>({'3':'2','5':'4'}[i.weapon_type]||i.weapon_type)))];
 const typeLabels={'2':['도끼','斧','Axe','斧'],'4':['둔기','鈍器','Blunt weapon','鈍器'],'31':['지팡이','杖','Staff','法杖'],'54':['악기','楽器','Instrument','樂器'],'11':['화염마법','炎魔法','Fire magic','火焰魔法'],'19':['냉동마법','氷魔法','Ice magic','冰凍魔法']};
 options($('weapon'),[['all',t('all')],...types.map(type=>[type,typeLabels[type]?pick(typeLabels[type]):categoryName(data.items.find(i=>i.category==='weapon'&&i.weapon_type===type))])],filters.weapon);
 const sorts=g==='weapon'||g==='shield'?pick([['차수 낮은순','차수 높은순'],['次数昇順','次数降順'],['Tier: low to high','Tier: high to low'],['階級升序','階級降序']]):g==='accessory'?pick([['기본순','역순'],['標準順','逆順'],['Default order','Reverse order'],['預設順序','反向順序']]):[t('sort_level_asc'),t('sort_level_desc')];
 options($('sort'),[['level_asc',sorts[0]],['level_desc',sorts[1]],['name',t('sort_name')]],filters.sort);
 radios('shoe-mode',filters.category==='shoes'?[['clothing',pick(['옷 염색','服の染色','Clothing dye','服裝染色'])],['shoe',pick(['신발 염색','靴の染色','Shoe dye','鞋子染色'])]]:[],filters.shoeMode,v=>{filters.shoeMode=v;filters.color='0';persist();renderFilters();applyGlobalColor();renderList();},t('color'));
 $('color-filter').hidden=g!=='defense';const clothing=['armor','clothes'].includes(filters.category)||filters.category==='shoes'&&filters.shoeMode==='clothing';
 const names=(data.category_color_labels?.[clothing?'armor':filters.category]||data.color_labels)?.[locale]||data.color_labels.ko;
 const ids=clothing?['0','1','2','3','4']:[...new Set(data.items.filter(i=>i.category===filters.category).flatMap(i=>i.colors.map(c=>String(c.id))))].sort((a,b)=>a-b);
 options($('global-color'),ids.map(id=>[id,names[id]||id]),filters.color);
}
function applyGlobalColor(){for(const i of data.items.filter(i=>i.category===filters.category)){let color=filters.color;if(i.category==='shoes'){const clothing=!!i.set_effect&&!['S0-000-19','S1-000-19'].includes(i.id);if(clothing!==(filters.shoeMode==='clothing'))continue;if(clothing)color=String(C.shoeColor(i,color)?.id??0);}state(i).color=i.colors.some(c=>String(c.id)===color)?color:String(i.colors[0].id);}}
const promo={ko:['이 장비도감은 ','가디내비','의 기능 중 하나입니다.'],ja:['この装備図鑑は、','ガディナビ','の機能のひとつです。'],en:['This equipment catalog is one of ',"GodiNavi","’s features."],'zh-TW':['此裝備圖鑑是 ','GodiNavi',' 的功能之一。']};
function labelOverlay(){
 const hidden=$('scene-controls').hidden;
 const toggle=$('toggle-overlay');
 toggle.setAttribute('aria-expanded',String(!hidden));
 toggle.setAttribute('aria-label',hidden
  ?pick(['미리보기 조작 버튼 표시','プレビュー操作を表示','Show preview controls','顯示預覽控制項'])
  :pick(['미리보기 조작 버튼 숨기기','プレビュー操作を隠す','Hide preview controls','隱藏預覽控制項']));
}
$('toggle-overlay').addEventListener('click',()=>{
 const controls=$('scene-controls');
 controls.hidden=!controls.hidden;
 labelOverlay();
});
function renderLabels(){
 labelOverlay();
 document.documentElement.lang=locale;document.title=`Godius · ${t('title')}`;$('title').textContent=t('title');$('language').value=locale;const [before,brand,after]=promo[locale],link=$('promo-link');link.textContent=brand;$('promo-text').replaceChildren(before,link,after);
 for(const [id,text]of Object.entries({'total-heading':pick(['최종 능력치','合計能力値','Total stats','最終能力值']),'save-image':pick(['이미지 저장','画像を保存','Save image','儲存圖片']),'query-label':t('search'),'search-button':t('search'),'sort-label':t('sort'),'color-label':t('color'),'weapon-label':t('weapon'),'fitting-heading':w(6),'reset':wt(0),'character-settings':w(7),'character-title':w(7),'hair-label':w(11),'hair-color-label':w(12),'character-close':t('close'),'comparison-title':w(4),'comparison-hint':wt(1),'clear-compare':w(17),'asset-notice':t('notice'),'worn-heading':pick(['착용 중인 장비','装備中のアイテム','Worn equipment','目前裝備'])}))$(id).textContent=text;
 $('query').placeholder='';document.querySelector('.catalog').setAttribute('aria-label',t('list'));document.querySelector('.detail').setAttribute('aria-label',t('detail'));$('categories').setAttribute('aria-label',w(14));$('background').setAttribute('aria-label',t('background'));$('character').setAttribute('aria-label',w(6));$('wear-selected').textContent=w(10);
 options($('background'),['warehouse','snow','grass','cave','city'].map((v,i)=>[v,t('backgrounds')[i]]),ch.background);
}
function itemCanvas(i,s,box,shoe=null){const c=el('canvas');c.setAttribute('role','img');c.setAttribute('aria-label',n(i));const color=i.colors.find(c=>String(c.id)===s.color)||i.colors[0];drawItem(c,data,i,color,s.level,shoe,box).catch(showError);return c;}
function renderCard(i){const s=state(i),b=button('',event=>select(i,event.ctrlKey||event.metaKey),'item');b.dataset.item=i.id;b.setAttribute('aria-pressed',String(i.id===selected));b.dataset.compared=String(i.id===compared);const art=el('span',null,'list-art');art.append(itemCanvas(i,s,{width:78,height:88,maxScale:1.7}));if(s.level)art.append(el('span','+'+s.level,'enhancement-badge'));b.append(art);const info=el('span',null,'item-info');info.append(el('span',n(i),'item-name'),el('span',metadata(i,true),'item-meta'));if(['ring','necklace'].includes(i.category))info.append(el('span',f(i,'description'),'item-stats'));else{const values=C.enhanced(data,i,s.level);if(values)info.append(el('span',Object.entries(values).filter(([k])=>k!=='attack_speed').map(([k,v])=>metric(k)+' '+(k==='max_mp'?signed(v):v)).join('   '),'item-stats'));}b.append(info);b.addEventListener('dblclick',event=>{if(!event.ctrlKey&&!event.metaKey){select(i);equip(i);}});return b;}
function renderSkins(){
 const query=$('query').value.trim().toLowerCase();
 const skins=manifest.poses.skins.filter(i=>n(i).toLowerCase().includes(query));
 const current=manifest.poses.skins.find(i=>i.id===ch.worn[ch.gender].skin?.id);
 $('count').textContent=t('count').replace('{count}',skins.length);
 function icon(i,large=false){
  const img=el('img',null,'skin-icon'+(large?' skin-detail':''));
  img.src=asset(i.image);img.alt='';return img;
 }
 $('items').replaceChildren(...skins.map(i=>{
  const b=button('',()=>{
   C.wearSkin(ch.worn[ch.gender],current===i?null:i.id);persist();renderSkins();renderCharacter();
   $('items').querySelector('[data-skin="'+i.id+'"]')?.focus({preventScroll:true});
  },'item');
  b.dataset.skin=i.id;
  b.setAttribute('aria-pressed',String(i===current));
  if(i.image)b.append(icon(i));
  b.append(el('span',n(i),'item-name'));return b;
 }));
 if(!skins.length)$('items').append(el('p',t('no_results'),'empty'));
 $('detail').replaceChildren();
 if(current)$('detail').append(el('h2',n(current),'detail-name'),icon(current,true));
 $('wear-selected').disabled=true;
}
function renderList(){
 const skins=group()==='skin';
 document.querySelector('.comparison').hidden=skins;
 if(skins)return renderSkins();
const g=group(),items=C.filterItems(data,{query:$('query').value,category:filters.category,gender:g==='defense'?filters.gender:'all',tier:g==='defense'?'all':filters.tier,weapon:'all',sort:filters.sort,locale}).filter(i=>g!=='weapon'||filters.weapon==='all'||(filters.weapon==='2'?['2','3']:filters.weapon==='4'?['4','5']:[filters.weapon]).includes(i.weapon_type));
 $('count').textContent=t('count').replace('{count}',items.length);if(!items.some(i=>i.id===selected))selected=items[0]?.id;
 if(compared&&(!selected||C.group(data.items.find(i=>i.id===selected))!==C.group(data.items.find(i=>i.id===compared)))){compared=null;comparisonState=null;}
 $('items').replaceChildren(...items.map(renderCard));if(!items.length)$('items').append(el('p',t('no_results'),'empty'));renderDetail();}
function updateCard(i){const old=$('items').querySelector(`[data-item="${i.id}"]`);if(old)old.replaceWith(renderCard(i));}
function select(i,compare=false,keepFilters=false){if(compare&&selected){if(C.group(i)!==C.group(data.items.find(x=>x.id===selected))){comparisonError=w(15);renderDetail();return;}compared=i.id;comparisonState={...state(i)};if(!keepFilters)compareFilters={tier:'all',weapon:'all',category:i.category};}else{selected=i.id;if(compared&&C.group(i)!==C.group(data.items.find(x=>x.id===compared))){compared=null;comparisonState=null;}}
 comparisonError='';for(const b of $('items').querySelectorAll('[data-item]')){b.setAttribute('aria-pressed',String(b.dataset.item===selected));b.dataset.compared=String(b.dataset.item===compared);}renderDetail();const url=new URL(location.href);url.searchParams.set('item',selected);history.replaceState(null,'',url);}
function selectControl(label,entries,value,onchange){const wrapper=el('label',null,'inline-control'),input=el('select');wrapper.append(el('span',label));options(input,entries,value);input.addEventListener('change',()=>onchange(input.value));wrapper.append(input);return wrapper;}
function check(label,checked,onchange,key){const wrapper=el('label',null,'check'),input=el('input');input.type='checkbox';input.checked=checked;if(key)input.dataset.control=key;input.addEventListener('change',()=>onchange(input.checked));wrapper.append(input,el('span',label));return wrapper;}
function refresh(i,scope){if(scope!=='other'){updateCard(i);for(const worn of Object.values(ch.worn[ch.gender]))if(worn.id===i.id)worn.level=state(i).level;const shoe=C.breakdown(data,i,state(i))?.shoe;if(shoe&&ch.worn[ch.gender].leg?.id===shoe.id)ch.worn[ch.gender].leg.level=state(i).shoeLevel;persist();renderCharacter();}renderDetail();}
function stepper(i,s,scope,key='level'){const row=el('div',null,'stepper'),shoe=key==='shoeLevel',label=shoe?t('shoes'):w(13),max=shoe?4:C.steps(data,i).length;row.append(el('span',label,'stepper-label'));for(const delta of [-1,0,1]){if(!delta){row.append(el('output','+'+s[key],shoe?'shoe-level':'level'));continue;}const b=button(delta<0?'−':'+',()=>{s[key]=Math.max(0,Math.min(max,s[key]+delta));refresh(i,scope);});b.setAttribute('aria-label',`${n(i)} ${label} ${delta<0?'−':'+'}`);b.dataset.control=`${scope}-${key}-${delta}`;b.disabled=delta<0?s[key]<=0:s[key]>=max;row.append(b);}return row;}
function specs(i,s,scope){const box=el('div',null,'specs'),stats=C.breakdown(data,i,s);if(stats&&!['ring','necklace'].includes(i.category)){
 const shoe=i.category==='shoes'?i:s.set?stats.shoe:null;
 const speed=C.speedStage(shoe,shoe===i?s.level:s.shoeLevel,s.set);
 const metrics=i.category==='weapon'?['wc','hc','attack_speed','weight']:['ac','dc','weight'];if(speed!=null)metrics.splice(metrics.indexOf('weight'),0,'move_speed');for(const key of Object.keys(stats.total))if(key!=='move_speed_percent'&&!metrics.includes(key)&&stats.total[key])metrics.push(key);
 const table=el('table',null,'stats');table.setAttribute('aria-label',n(i)+' '+w(4));const body=el('tbody'),ref=scope==='other'?C.breakdown(data,data.items.find(x=>x.id===selected),state(data.items.find(x=>x.id===selected)))?.total:null;
 for(const key of metrics){const value=key==='move_speed'?speed:stats.total[key]||0,row=el('tr'),th=el('th',metric(key)),td=el('td',key==='move_speed'?stageText(value):key==='attack_speed'?['—','I','II'][Math.min(2,value)]:key==='max_mp'?signed(value):String(value));th.scope='row';if(['ac','dc','weight','wc','hc'].includes(key)){const formula=el('span',null,'formula'),base=stats.base[key]||0;formula.append(' (',el('span',String(base),'base'),el('span',signed((stats.own[key]||0)-base),'upgrade'));if(s.set&&stats.shoe){const shoeBase=stats.shoe.stats?.[key]||0;formula.append(el('span',signed(shoeBase),'shoe-base'),el('span',signed((stats.shoes[key]||0)-shoeBase),'shoe-upgrade'));}if(stats.bonus[key])formula.append(el('span',signed(stats.bonus[key]),'set-bonus'));formula.append(')');td.append(formula);}if(key==='move_speed'&&!speed&&shoe.set_effect?.bonuses?.move_speed_percent)td.append(el('span',pick([' (세트 시 4단계)',' (セット時4段階)',' (Stage 4 with set)',' (套裝時4階)']),'set-bonus'));
 if(ref&&key!=='move_speed'&&value!==(ref[key]||0)){const delta=value-(ref[key]||0),good=key==='weight'?delta<0:delta>0;td.append(el('span',' '+signed(delta),good?'delta positive':'delta negative'));}row.append(th,td);body.append(row);}table.append(body);box.append(table);}
 const dur=C.durability(i,s);if(dur){const row=el('div',null,'durability');row.append(el('span',pick(['내구','耐久','Durability','耐久'])+' '+(dur.base===0?'∞':`${dur.total} (${dur.base}+${dur.bonus})`)));if(i.category==='clothes'&&i.durability_enhanceable)row.append(check(t('durable'),s.durable,v=>{s.durable=v;refresh(i,scope);},scope+'-durable'));if(i.category==='weapon'&&i.tier>=1&&i.weapon_type!=='54')row.append(selectControl('',[1,2,3,4,5].map(v=>[String(v),v+pick(['배','倍','×','倍'])]),String(s.multiplier),v=>{s.multiplier=+v;refresh(i,scope);}));box.append(row);}
 if(C.steps(data,i).length)box.append(stepper(i,s,scope));if(s.set&&stats?.shoe){const row=el('div',null,'shoe-enhancement');row.append(el('span',n(stats.shoe)),stepper(i,s,scope,'shoeLevel'));box.append(row);}return box;}
const signed=n=>(n>=0?'+':'')+n;
function setCheck(i,s,scope){return check(t('set'),s.set,v=>{s.set=v;refresh(i,scope);},scope+'-set');}
function description(i){return f(i,'description').split('\n').filter(line=>!['착용레벨:','차수구분:','装備レベル:','分類:','Required Level:','Tier:','裝備等級:'].some(prefix=>line.startsWith(prefix))).join('\n');}
function detailCard(i){const s=state(i),card=el('article',null,'detail-card');card.append(el('h2',n(i),'detail-name'));const desc=description(i);if(desc)card.append(el('p',desc,'description'));const top=el('div',null,'detail-top'),info=el('div',null,'detail-info'),art=el('div',null,'art');info.append(el('p',metadata(i),'metadata'),specs(i,s,'detail'));const shoe=C.breakdown(data,i,s)?.shoe,c=shoe?C.shoeColor(shoe,s.color):null;art.append(itemCanvas(i,s,{width:108,height:112,maxScale:['ring','necklace'].includes(i.category)?3:2.2},c));top.append(info,art);card.append(top);
 let effects=f(i,'effects_text');if(!effects&&i.category==='outfit'&&!i.cosmetic_only){const keys=['portal_feature','experience_5'];if(i.item_id===60)keys.push('magic_physical_damage_10');else if(![55,58,59].includes(i.item_id))keys.push('max_resources_5');effects=keys.map(t).join('\n');}if(effects)info.append(el('p',effects,'effects'));
 if(i.set_effect){const actions=el('div',null,'set-row');actions.append(setCheck(i,s,'detail'));card.append(actions);}
 if(!['weapon','shield','ring','necklace'].includes(i.category)){const dyes=el('div',null,'dyes'),names=C.colorLabels(data,i,locale);for(const color of i.colors){const cell=el('div',null,'dye-cell'),b=button('',()=>{s.color=String(color.id);updateCard(i);renderDetail();},'dye');b.setAttribute('aria-label',names[color.id]||String(color.id));b.setAttribute('aria-pressed',String(s.color===String(color.id)));b.dataset.control='dye-'+color.id;const matching=shoe?C.shoeColor(shoe,color.id):null;b.append(itemCanvas(i,{...s,color:String(color.id),level:0},{width:44,height:52,maxScale:1.2},matching));b.addEventListener('dblclick',()=>{s.color=String(color.id);equip(i);});cell.append(b,el('span',names[color.id]||String(color.id)));dyes.append(cell);}for(const id of i.unknown_color_ids||[]){const cell=el('div',null,'dye-cell'),b=button('?',()=>{},'dye');b.disabled=true;cell.append(b,el('span',names[id]||String(id)));dyes.append(cell);}card.append(dyes);}
 if(i.dye_contributors?.length){const names=i.dye_contributors.map(name=>name==='anonymous'?pick(['익명','匿名','Anonymous','匿名']):name);card.append(el('p',t('dye_credit').replace('{names}',names.join(', ')),'dye-credit'));}return card;}
function comparePicker(i){
 const context=comparisonContext(i);if(context!==compareContext){compareContext=context;compareFilters={tier:'all',weapon:'all',category:i.category};if(compared&&!comparisonItems(data,i).some(x=>x.id===compared)){compared=null;comparisonState=null;}}
 const row=el('search',null,'compare-picker');row.setAttribute('aria-label',t('compare'));
 const add=(key,label,entries,value,action)=>{const field=el('label'),input=el('select');input.id='compare-'+key;input.name=input.id;input.dataset.control=input.id;field.htmlFor=input.id;field.append(el('span',label,'sr-only'));options(input,entries,value);input.addEventListener('change',()=>action(input.value));field.append(input);row.append(field);};
 const change=(key,value)=>{compareFilters[key]=value;if(key==='tier')compareFilters.weapon='all';if(!comparisonItems(data,i,compareFilters).some(x=>x.id===compared)){compared=null;comparisonState=null;}renderDetail();};
 if(['weapon','shield'].includes(i.category))add('tier',t('tier'),['all','0','1','2','3',...(i.category==='weapon'?['4']:[])].map(v=>[v,v==='all'?t('all'):tierText({tier:+v})]),compareFilters.tier,v=>change('tier',v));
 if(i.category==='weapon'){
 const types=[...new Set(comparisonItems(data,i,{tier:compareFilters.tier}).map(x=>x.weapon_type))];
 add('weapon',t('weapon'),[['all',t('all')],...types.map(type=>[type,categoryName(data.items.find(x=>x.category==='weapon'&&x.weapon_type===type))])],compareFilters.weapon,v=>change('weapon',v));
 }else if(!['shield'].includes(i.category))add('category',t('kind'),(C.group(i)==='body'?['clothes','armor']:[i.category]).map(v=>[v,t(v)]),compareFilters.category,v=>change('category',v));
 const candidates=comparisonItems(data,i,compareFilters,locale);
 add('item',pick(['아이템명','アイテム名','Item','道具名稱']),[['',candidates.length?t('compare'):t('noCompare')],...candidates.map(x=>[x.id,n(x)])],compared||'',id=>{if(id)select(data.items.find(x=>x.id===id),true,true);else{compared=null;comparisonState=null;renderDetail();}});
 row.lastElementChild.className='compare-item-field';return row;
}
function renderDetail(){if(group()==='skin')return renderSkins();const focused=document.activeElement?.dataset.control;const i=data.items.find(x=>x.id===selected);$('detail').replaceChildren();$('comparison-columns').replaceChildren();$('comparison-error').textContent=comparisonError;$('clear-compare').hidden=!compared;$('wear-selected').disabled=!i||!C.canWear(manifest,i);
 if(i){$('detail').append(detailCard(i));if(i.paired_accessory_id){const pair=data.items.find(x=>x.id===i.paired_accessory_id);if(pair){const box=el('article',null,'accessory-pair');box.append(el('h3',pick(['세트 액세서리','セットアクセサリー','Set accessory','套裝飾品'])),itemCanvas(pair,state(pair),{width:108,height:112,maxScale:3}),el('h2',n(pair),'detail-name'),el('p',f(pair,'description')+(f(i,'set_description')?'\n\n'+t('set')+'\n'+f(i,'set_description').replace(/^[()（） ]+|[()（） ]+$/g,''):''),'description'));$('detail').append(box);}}}
 const picker=i?comparePicker(i):null;const other=data.items.find(x=>x.id===compared);$('clear-compare').hidden=!compared;for(const [index,item,s]of [[0,i,i?state(i):null],[1,other,comparisonState]]){const box=el('article',null,'comparison-box'),header=el('div',null,'comparison-box-heading');header.append(el('h3',wt(2+index)));if(index&&picker)header.append(picker);if(!index&&item?.set_effect)header.append(setCheck(item,s,'selected'));box.append(header);if(index&&item?.set_effect){const setRow=el('div',null,'set-row');setRow.append(setCheck(item,s,'other'));box.append(setRow);}box.append(el('h3',item?n(item):'—','comparison-name'));if(item&&s){box.append(specs(item,s,index?'other':'selected'));if(['ring','necklace'].includes(item.category))box.append(el('p',f(item,'description'),'description'));}$('comparison-columns').append(box);}
 if(focused){const next=document.querySelector(`[data-control="${focused}"]`);if(next&&!next.disabled)next.focus({preventScroll:true});}}
function equip(i){const s=state(i);if(C.wear(data,manifest,ch,i,s.color,s.level)){if(s.set){const shoe=C.breakdown(data,i,s)?.shoe,c=shoe?C.shoeColor(shoe,s.color):null;if(c)C.wear(data,manifest,ch,shoe,c.id,s.shoeLevel);}persist();renderCharacter();}}
function appearance(){const styles=manifest.genders[ch.gender].styles,saved=ch[ch.gender],style=styles.find(s=>s.id===saved.style)||styles[0];saved.style=style.id;const color=style.colors.find(c=>c.id===saved.color)||style.colors[0];saved.color=color.id;return{styles,style,color};}
const directions=['nw','left','right','ne'];
for(const pose of ['idle','attack'])$(pose).addEventListener('click',()=>{
 ch.attack=pose==='attack';persist();renderCharacter();
});
function renderSkinTypes(){
 const worn=ch.worn[ch.gender],bar=$('skin-types');
 bar.hidden=!worn.skin;
 if(!worn.skin)return;
 const names=pick([['한손','양손','창','지팡이','악기'],['片手','両手','槍','杖','楽器'],['1H','2H','Spear','Staff','Music'],['單手','雙手','槍','法杖','樂器']]);
 C.skinTypes.forEach((type,index)=>{
  let b=bar.children[index];
  if(!b){
   b=button('',()=>{
    const current=ch.worn[ch.gender];
    C.wearSkin(current,current.skin.id,type);
    persist();renderCharacter();
   });
   bar.append(b);
  }
  b.textContent=names[index];
  b.setAttribute('aria-pressed',String(worn.skin.type===type));
 });
}
function renderElements(){
 const bar=$('elements');
 bar.hidden=!C.elementSheet(data,manifest,ch);
 if(bar.hidden)return;
 const names=pick([['화염','냉동','중성','신성'],['火炎','冷凍','中性','神聖'],['Fire','Ice','Neutral','Holy'],['火焰','冰凍','中性','神聖']]);
 C.elementalMotions.forEach((motion,index)=>{
  let b=bar.children[index];
  if(!b){
   b=button('',()=>{
    ch.element=ch.element===motion?null:motion;
    persist();renderCharacter();
   });
   const img=el('img');
   img.alt='';
   img.src=asset('poses/elements/'+motion+'.png');
   b.append(img);
   bar.append(b);
  }
  b.setAttribute('aria-label',names[index]);
  b.setAttribute('aria-pressed',String(ch.element===motion));
 });
}
function renderCharacter(){
 if(manifest)renderElements();
 renderSkinTypes();
 $('idle').textContent=pick(['대기','待機','Idle','待機']);
 $('attack').textContent=pick(['공격','攻撃','Attack','攻擊']);
 $('idle').setAttribute('aria-pressed',String(!ch.attack));
 $('attack').setAttribute('aria-pressed',String(!!ch.attack));
if(!manifest)return;appearance();$('gender-toggle').textContent=w(ch.gender==='male'?8:9);const turn=++characterTurn;$('save-image').disabled=true;drawCharacter($('character'),data,manifest,ch).then(()=>{if(turn===characterTurn)$('save-image').disabled=false;}).catch(showError);const worn=ch.worn[ch.gender];$('worn').replaceChildren(...['body','leg','weapon','shield'].map(slot=>{if(slot==='weapon'&&worn.skin)return el('li',n(manifest.poses.skins.find(i=>i.id===worn.skin.id)));const entry=worn[slot],i=entry?data.items.find(x=>x.id===entry.id):null;let text=i?n(i)+(entry.level?' +'+entry.level:''):'';if(i?.colors.length>1){const color=C.colorLabels(data,i,locale)[entry.color];if(color)text+=' · '+color;}return el('li',text);}));const stats=C.equipmentStats(data,worn),list=$('totals');
 list.replaceChildren();
 for(const [key,v] of Object.entries(stats)){
  if(key==='weight'||(!v&&!['wc','hc','ac','dc'].includes(key)))continue;
  list.append(el('dt',metric(key)),el('dd',key==='move_speed'?stageText(v):key==='attack_speed'?['—','I','II'][Math.min(2,v)]:key==='max_mp'?signed(v):String(v)));
 }
 for(const side of directions){
  const control=$('face-'+side);
  control.setAttribute('aria-label',side==='nw'?pick(['왼쪽 뒤','左奥','Back left','左後']):side==='ne'?pick(['오른쪽 뒤','右奥','Back right','右後']):side==='left'?pick(['왼쪽 보기','左向き','Face left','朝左']):pick(['오른쪽 보기','右向き','Face right','朝右']));
  control.setAttribute('aria-pressed',String(ch.facing===side));
 }
 const weight=C.weight(data,worn);$('weight').textContent=pick(['착용 무게','装備重量','Equipment weight','裝備重量'])+` ${weight.total}${weight.bonus?` (${weight.base}${signed(weight.bonus)})`:''}`;}
function renderHair(){const {styles,style,color}=appearance();options($('hair-color'),style.colors.map(c=>[c.id,t('hairColors')[+c.id]]),color.id);$('hair-grid').replaceChildren(...styles.map(s=>{const variant=s.colors.find(c=>c.id===color.id)||s.colors[0],b=button('',()=>{ch[ch.gender].style=s.id;persist();renderCharacter();renderHair();$('hair-grid').querySelector(`[data-style="${s.id}"]`).focus();},'hair-option'),c=el('canvas');b.dataset.style=s.id;b.setAttribute('aria-label',w(11)+' '+(+s.id+1));b.setAttribute('aria-pressed',String(s.id===style.id));drawItem(c,data,{category:'outfit'},variant,0,null,{width:62,height:52,maxScale:2}).catch(showError);b.append(c,el('span',String(+s.id+1)));return b;}));}
function showError(){ $('status').textContent=t('error'); }
const dataVersion=new URL(import.meta.url).searchParams.get('v')||'local';
async function init(){try{[data,manifest,labels,workbench]=await Promise.all(['catalog','character','labels','workbench'].map(async p=>{const r=await fetch(`data/${p}.json?v=${dataVersion}`,{cache:"no-cache"});if(!r.ok)throw Error();return r.json();}));
 manifest.poses=await fetch(`data/poses.json?v=${dataVersion}`,{cache:'no-cache'}).then(r=>r.json());
 for(const item of manifest.poses.extras){
  data.items.push(item);
  manifest.equipment[item.id]=Object.fromEntries(item.colors.map(c=>[c.id,c.image.replace('-icon','')]));
  if(item.covers)manifest.covers_hair.push(item.id);
 }
 const old=saved.character;if(old&&typeof old==='object'){if(directions.includes(old.facing))ch.facing=old.facing;ch.attack=old.attack===true;ch.element=C.elementalMotions.includes(old.element)?old.element:null;if(['male','female'].includes(old.gender))ch.gender=old.gender;if(['warehouse','snow','grass','cave','city'].includes(old.background))ch.background=old.background;for(const gender of ['male','female']){for(const k of ['style','color'])if(typeof old[gender]?.[k]==='string')ch[gender][k]=old[gender][k];for(const slot of ['body','leg','weapon','shield']){const entry=old.worn?.[gender]?.[slot],i=data.items.find(x=>x.id===entry?.id);if(i&&C.slot(i)===slot&&[gender,'unisex'].includes(i.gender)){ch.gender=gender;C.wear(data,manifest,ch,i,entry.color,Number.isFinite(entry.level)?entry.level:0);}}
 const skin=old.worn?.[gender]?.skin??(gender===old.gender?{id:old.skin}:null);
 if(manifest.poses.skins.some(i=>i.id===skin?.id))C.wearSkin(ch.worn[gender],skin.id,skin.type);
 }ch.gender=['male','female'].includes(old.gender)?old.gender:'male';}
 if(saved.filters){for(const key of Object.keys(filters))if(typeof saved.filters[key]==='string')filters[key]=saved.filters[key];if(!['armor','clothes','shoes','outfit','weapon','shield','accessory','ring','necklace','skin'].includes(filters.category))filters.category='armor';}
 const urlItem=data.items.find(i=>i.id===new URL(location.href).searchParams.get('item'));if(urlItem){selected=urlItem.id;filters.category=urlItem.category;filters.gender=urlItem.gender==='unisex'?'all':urlItem.gender;filters.tier='all';filters.weapon='all';}
 renderLabels();renderFilters();applyGlobalColor();renderList();renderCharacter();$('status').textContent='';
 const observer=new ResizeObserver(()=>{const scene=$('character').parentElement,w=Math.max(1,Math.round(scene.clientWidth)),h=Math.max(1,Math.round(scene.clientHeight));if(w!==$('character').width||h!==$('character').height){$('character').width=w;$('character').height=h;renderCharacter();}});observer.observe($('character').parentElement);
 }catch(error){showError();$('status').append(' ',button(t('retry'),()=>location.reload()));console.error(error);}}
$('search-form').addEventListener('submit',e=>{e.preventDefault();renderList();});$('query').addEventListener('input',renderList);$('weapon').addEventListener('change',()=>changeFilter('weapon',$('weapon').value));$('sort').addEventListener('change',()=>changeFilter('sort',$('sort').value));$('global-color').addEventListener('change',()=>{filters.color=$('global-color').value;applyGlobalColor();persist();renderList();});
$('language').addEventListener('change',()=>{locale=$('language').value;persist();renderLabels();renderFilters();renderList();renderCharacter();if($('character-dialog').open)renderHair();});$('clear-compare').addEventListener('click',()=>{compared=null;comparisonState=null;comparisonError='';for(const b of $('items').querySelectorAll('[data-compared]'))b.dataset.compared='false';renderDetail();});
$('reset').addEventListener('click',()=>{ch.worn[ch.gender]={};ch.attack=false;ch.element=null;if(group()==='skin')renderSkins();persist();renderCharacter();});$('gender-toggle').addEventListener('click',()=>{ch.gender=ch.gender==='male'?'female':'male';if(group()==='skin')renderSkins();persist();renderCharacter();});$('wear-selected').addEventListener('click',()=>{const i=data.items.find(x=>x.id===selected);if(i)equip(i);});$('background').addEventListener('change',()=>{ch.background=$('background').value;persist();renderCharacter();});$('character-settings').addEventListener('click',()=>{renderHair();$('hair-grid').querySelector('[aria-pressed=true]')?.setAttribute('autofocus','');$('character-dialog').showModal();});$('hair-color').addEventListener('change',()=>{ch[ch.gender].color=$('hair-color').value;persist();renderCharacter();renderHair();});
for(const side of directions)$('face-'+side).addEventListener('click',()=>{
 if(ch.facing===side)return;
 ch.facing=side;persist();renderCharacter();
});
$('save-image').addEventListener('click',()=>{
 const snapshot=el('canvas'),source=$('character');snapshot.width=source.width;snapshot.height=source.height;snapshot.getContext('2d').drawImage(source,0,0);
 const fail=()=>{$('status').textContent=pick(['이미지를 저장하지 못했습니다. 다시 시도해 주세요.','画像を保存できません。もう一度お試しください。','Unable to save image. Please try again.','無法儲存圖片，請重試。']);};
 try{snapshot.toBlob(blob=>{if(!blob){fail();return;}const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='godius-'+new Date().toISOString().replace(/[:.]/g,'-')+'.png';a.hidden=true;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);},'image/png');}catch{fail();}
});
await init();

const clockwise=['nw','ne','right','left'];
document.addEventListener('keydown',event=>{
 if(event.defaultPrevented||event.isComposing||event.repeat||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey)return;
 if(event.key!=='1'&&event.key!=='2')return;
 if(event.target.isContentEditable||event.target.closest?.('textarea,select,input:not([type=radio]),dialog')||document.querySelector('dialog[open]'))return;
 if(filters.category!=='weapon'||filters.tier!=='all'||filters.weapon!=='all'||$('query').value.trim())return;
 const weapon=ch.worn[ch.gender].weapon;
 if(!weapon)return;
 const cards=[...$('items').querySelectorAll('[data-item]')];
 const current=cards.findIndex(card=>card.dataset.item===weapon.id);
 if(current<0)return;
 event.preventDefault();
 if(event.key==='2'){
  const next=clockwise[(clockwise.indexOf(ch.facing)+1)%clockwise.length];
  $('face-'+next).click();
  return;
 }
 const card=cards[(current+1)%cards.length];
 const item=data.items.find(i=>i.id===card.dataset.item);
 select(item);
 equip(item);
 card.scrollIntoView({block:'nearest',inline:'nearest'});
});

watchHolidays(document.querySelector('.masthead'));
