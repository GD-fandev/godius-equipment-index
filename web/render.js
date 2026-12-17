import {skinPose,elementSheet,elementalMotions} from './core.js';
import {weaponInFront,maskGrip,maskStreak} from './pose-order.js';
import {layers,canEnhance,bodyPath} from './core.js';
import {texture,rgba,compose,itemOutline,visibility,weaponSegment,Sparkles} from './effects.js';
import {sceneLayout,footOffset} from './scene.js';
const cache=new Map(),textures=new Map();
export const asset=p=>'data/'+p;
export function loadImage(path){if(!cache.has(path))cache.set(path,new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>{cache.delete(path);reject(new Error('Image unavailable'));};img.src=asset(path);}));return cache.get(path);}
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
// Pure has a slit only in inventory, never in the worn layer. Keep its own
// embroidery, using Royal only for the shared slit trim, leg and silhouette.
async function catalogPixels(path,image){
 if(path!=='images/body/female/37/color_1.webp')return pixels(image);
 const royal=await loadImage('images/body/female/37/color_4.webp');
 const surface=canvas(image.width,image.height),ctx=surface.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(image,0,0);
 const pure=ctx.getImageData(0,0,image.width,image.height);
 ctx.clearRect(0,0,image.width,image.height);
 ctx.drawImage(royal,0,0);
 const edge=ctx.getImageData(0,0,image.width,image.height).data;
 const result=pure.data.slice(),offset=(x,y)=>(y*image.width+x)*4;
 for(let y=59;y<=80;y++){
  const slit=y<66?68:69;
  for(let x=61;x<=75;x++){
   const k=offset(x,y);
   if(x>=slit||!edge[k+3]||edge[k]===0){
    result.set(edge.subarray(k,k+4),k);
   }else if(y>=63){
    const src=offset(136-x,y);
    if(pure.data[src+3]&&pure.data[src])result.set(pure.data.subarray(src,src+4),k);
    else if(!result[k+3]||!result[k])result.set([35,43,43,255],k);
   }
  }
 }
 return texture(image.width,image.height,result);
}
function pixels(image){const c=canvas(image.width,image.height),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);return texture(c.width,c.height,ctx.getImageData(0,0,c.width,c.height).data);}
async function loadTexture(path){if(!textures.has(path))textures.set(path,loadImage(path).then(image=>catalogPixels(path,image)).catch(error=>{textures.delete(path);throw error;}));return textures.get(path);}
function preset(d,i,level){return canEnhance(i)&&i.category!=='shoes'?d.enhancement.visual_effects?.[i.category==='weapon'?'weapon':'armor']?.[level]:null;}
export async function drawItem(target,d,item,color,level,shoe,box={width:200,height:180,maxScale:3}){
 const token=Symbol();target.renderToken=token;
 const [t,feet]=await Promise.all([loadTexture(color.image),shoe?loadImage(shoe.image):null]);if(target.renderToken!==token)return;
 const body=canvas(t.width,t.height);body.getContext('2d').putImageData(new ImageData(itemOutline(t,preset(d,item,level)),t.width,t.height),0,0);
 const full=canvas(t.width,t.height),x=full.getContext('2d',{willReadFrequently:true});if(feet)x.drawImage(feet,0,0);x.drawImage(body,0,0);
 const bytes=x.getImageData(0,0,t.width,t.height).data;let left=t.width,top=t.height,right=-1,bottom=-1;
 for(let y=0;y<t.height;y++)for(let xx=0;xx<t.width;xx++)if(bytes[(y*t.width+xx)*4+3]){left=Math.min(left,xx);right=Math.max(right,xx);top=Math.min(top,y);bottom=Math.max(bottom,y);}
 target.width=box.width;target.height=box.height;const out=target.getContext('2d');out.imageSmoothingEnabled=false;
 if(right>=left){const w=right-left+1,h=bottom-top+1,scale=Math.min(box.width/w,box.height/h,box.maxScale);out.drawImage(full,left,top,w,h,(box.width-w*scale)/2,(box.height-h*scale)/2,w*scale,h*scale);}
}
let generation=0,stopAnimation=()=>{};
async function poseTexture(key,row,col,mirror=false){
 const sheet=await loadImage('poses/'+key+'.webp?v=fit6');
 const frame=canvas(136,120);
 const ctx=frame.getContext('2d');
 if(mirror){ctx.translate(136,0);ctx.scale(-1,1);}
 ctx.drawImage(sheet,col*136,row*120,136,120,0,0,136,120);
 return pixels(frame);
}
export async function drawCharacter(target,d,m,ch){
 const turn=++generation;stopAnimation();const paths=layers(d,m,ch),shown=new Map(),items=new Map();
 const {motions,paths:lookup}=m.poses;
 const wornSet=ch.worn[ch.gender],weapon=wornSet.weapon;
 const skin=wornSet.skin;
 const pose=skin&&skinPose(skin.type,ch.attack);
 const type=skin?.type??d.items.find(i=>i.id===weapon?.id)?.weapon_type;
 const elementRow=elementalMotions.indexOf(ch.element);
 const element=elementRow>=0&&elementSheet(d,m,ch);
 const playing=type==='54'&&ch.attack;
 const action=pose?pose.action:playing?3:ch.attack?(motions[weapon?.id]||1):0;
 const col=['nw','left','right','ne'].indexOf(ch.facing);
 const weaponPath=weapon?m.gender_equipment[weapon.id][ch.gender]:'skin';
 const shieldPath=wornSet.shield?m.gender_equipment[wornSet.shield.id][ch.gender]:null;
 const bodyKey=bodyPath(d,m,ch);
 const rear=col===0||col===3;
 if(weapon)paths.splice(paths.indexOf(weaponPath),1);
 // Shield sheets already encode the mirrored hand. Preserve layers() order.
 const front=weaponInFront(type,ch.gender,ch.attack,rear,skin);
 if(weapon||skin)front?paths.push(weaponPath):paths.unshift(weaponPath);
 function layer(p){
  if(p===weaponPath&&element)return poseTexture('elements/'+element,elementRow,col);
  if(p===weaponPath&&skin){
   const key='c'+Number(ch.gender==='female')+skin.id.padStart(2,'0');
   return poseTexture(key,pose.row,col);
  }
  if(p===weaponPath&&playing)return poseTexture(lookup[p],2,col);
  if(p===weaponPath||p===shieldPath)return poseTexture(lookup[p],Number(!!action),col);
  if(p===bodyKey&&wornSet.body?.id==='C1-065-01'){
   if(!action&&col===1)return loadTexture(p);
   p=m.equipment[wornSet.body.id][wornSet.body.color];
   // Preserve the catalog's left-side slit. Pure has no slit on either side.
   if(wornSet.body.color!=='1'&&(col===1||col===2))
    return poseTexture(lookup[p],action,3-col,true);
  }
  return poseTexture(lookup[p],action,col);
 }
 for(const slot of ['body','weapon']){const worn=ch.worn[ch.gender][slot];if(!worn)continue;const item=d.items.find(i=>i.id===worn.id),p=preset(d,item,worn.level),path=slot==='weapon'?m.gender_equipment[item.id][ch.gender]:bodyPath(d,m,ch),index=paths.indexOf(path);if(p?.enabled&&index>=0){shown.set(index,p);items.set(index,item);}}
 const [images,bg,body]=await Promise.all([Promise.all(paths.map(layer)),loadImage('backgrounds/'+ch.background+'.webp'),layer(m.genders[ch.gender].body)]);if(turn!==generation)return;
 if(action&&type==='27'&&!skin)maskStreak(images[paths.indexOf(weaponPath)],images);
 if(front&&(weapon||skin))maskGrip(images[paths.indexOf(weaponPath)],images[paths.indexOf(bodyKey)],action,col,ch.gender,type);
 const [w,h]=m.size,frame=canvas(w,h),ctx=frame.getContext('2d',{willReadFrequently:true}),output=target.getContext('2d');
 const {width:nw,height:nh,left,top,x,y}=sceneLayout(bg.width,bg.height,target.width,target.height,w,h);
 const [dx,dy]=footOffset(ch.gender,action,col);
 const cx=x+dx,cy=y+dy;
 const scene=canvas(nw,nh),sceneCtx=scene.getContext('2d');sceneCtx.drawImage(bg,left,top,nw,nh,0,0,nw,nh);
 ctx.drawImage(bg,left+cx,top+cy,w,h,0,0,w,h);
 const background=texture(w,h,ctx.getImageData(0,0,w,h).data),base=compose(images,shown,background);
 const paint=rgb=>{ctx.putImageData(new ImageData(rgba(rgb,w,h),w,h),0,0);sceneCtx.drawImage(frame,cx,cy);output.imageSmoothingEnabled=false;output.drawImage(scene,0,0,target.width,target.height);};paint(base);
 const emitters=[];
 for(const [index,p]of shown){if(!p.sparkle?.enabled)continue;const segment=p.kind==='weapon'?weaponSegment(images[index],body,items.get(index).weapon_type):null;if(p.kind==='weapon'&&!segment)continue;emitters.push({emitter:new Sparkles(p.sparkle,[0,0,w,h],segment),star:await loadTexture(p.sparkle.texture),mask:visibility(images,index)});}
 if(turn!==generation||!emitters.length)return;
 const container=target.parentElement,motion=matchMedia('(prefers-reduced-motion: reduce)');let animation=0,last=0,skipped=false,observer;
 const active=()=>turn===generation&&!document.hidden&&!motion.matches&&!skipped;
 function tick(now){animation=0;if(!active())return;const dt=Math.min(.1,(now-last)/1000);last=now;const rgb=base.slice();for(const {emitter,star,mask}of emitters){emitter.step(dt);emitter.draw(rgb,w,h,star,mask);}paint(rgb);animation=requestAnimationFrame(tick);}
 function sync(){cancelAnimationFrame(animation);animation=0;if(motion.matches)paint(base);if(active()){last=performance.now();animation=requestAnimationFrame(tick);}}
 const onSkip=event=>{skipped=event.skipped;sync();};container.addEventListener('contentvisibilityautostatechange',onSkip);
 if(!('oncontentvisibilityautostatechange' in container)&&'IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{skipped=!entries[0].isIntersecting;sync();},{rootMargin:'200px'});observer.observe(container);}
 document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);
 stopAnimation=()=>{cancelAnimationFrame(animation);container.removeEventListener('contentvisibilityautostatechange',onSkip);document.removeEventListener('visibilitychange',sync);motion.removeEventListener('change',sync);observer?.disconnect();};sync();
}
