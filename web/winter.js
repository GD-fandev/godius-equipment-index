import {celebrate} from './newyear.js';
// Korea and Japan share UTC+9, with no seasonal clock change.
const zone=9*3600000;
export function season(now){
 const date=new Date(now+zone),year=date.getUTCFullYear();
 const active=date.getUTCMonth()===11;
 return {active,next:Date.UTC(year,active?12:11,1)-zone};
}

const day=86400000,dates=new Map();
function seollal(year){
 if(!dates.has(year)){
  const fmt=new Intl.DateTimeFormat('en-u-ca-dangi',{timeZone:'UTC',month:'numeric',day:'numeric'});
  let date=Date.UTC(year,0,21);
  while(date<Date.UTC(year,1,22)&&fmt.format(date)!=='1/1')date+=day;
  dates.set(year,date<Date.UTC(year,1,22)?date-zone:year===2027?Date.UTC(year,1,7)-zone:Infinity);
 }
 return dates.get(year);
}
export function holiday(now){
 const year=new Date(now+zone).getUTCFullYear();
 const end=Date.UTC(year,0,15)-zone;
 if(now<end)return {name:'solar',next:end};
 const lunar=seollal(year);
 if(now>=lunar-3*day&&now<lunar+4*day)return {name:'lunar',next:lunar+4*day};
 const {active,next}=season(now);
 return {name:active?'winter':null,next:now<lunar-3*day?Math.min(next,lunar-3*day):next};
}
export function watchHolidays(header){
 let timer,stop,current;
 function sync(){
  clearTimeout(timer);
  const now=Date.now(),{name,next}=holiday(now);
  if(current!==name){
   stop?.();
   current=name;
   stop=name==='winter'?decorate(header):name?celebrate(header.parentElement,name==='lunar'):null;
  }
  timer=setTimeout(sync,Math.min(next-now,86400000));
 }
 sync();
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pageshow',sync);
}

const colors={r:'#c92c2c',R:'#821e22',w:'#fff9e7',g:'#ffce61',b:'#9c542b',B:'#5e3224',f:'#ffbd83',k:'#271c22',t:'#2a7950',s:'#d4f2ff'};
function sprite(lines){
 const image=document.createElement('canvas');
 image.width=Math.max(...lines.map(row=>row.length));
 image.height=lines.length;
 const ctx=image.getContext('2d');
 lines.forEach((row,y)=>[...row].forEach((key,x)=>{
  if(colors[key]){ctx.fillStyle=colors[key];ctx.fillRect(x,y,1,1);}
 }));
 return image;
}
function decorate(header){
 const canvas=document.createElement('canvas');
 canvas.className='winter-sky';
 canvas.setAttribute('aria-hidden','true');
 header.append(canvas);
 const ctx=canvas.getContext('2d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const santa=sprite([
 '.........rrrrr......',
 '........rrrrrrrww...',
 '.......wwwwwww.ww...',
 '.......fkffwww......',
 '......ffwwwww...gg..',
 '.......wwwww...btgb.',
 '....kkrrwwrrr.bbbbbb',
 '...rrrwwwrrkrbbbbbbb',
 'gg...kkkkgkk.bbbbrbb',
 '.g..rrrwwrrrrrrrggr.',
 '.ggggggggggggggggr..',
 '..rrrrrrrrrrrrrrR...',
 '...RRRRRRRRRRRRR....',
 '.....g.......g......',
 'gg..gg......gg......',
 '.gggggggggggggggggg.'
 ]);
 const deer=sprite([
 '...g.g..g.g........',
 '...ggg..ggg........',
 '.....g..g..........',
 '.....bbbbbb........',
 '....bkbfb..........',
 'rrbbbbbfb..........',
 '.BbbbBbbg........w.',
 '......grrbbbbbbbbw.',
 '......bgbbbbbbbbb..',
 '.......bbfffbbbB...',
 '........BBBBBB.....'
 ]);
 let width,height,left,right,flakes=[],bank=[],clock=0,flight=4,frame,last;
 const random=Math.random;
 function layout(){
  width=canvas.width=header.clientWidth;
  height=canvas.height=header.clientHeight;
  ctx.imageSmoothingEnabled=false;
  const x=header.getBoundingClientRect().left;
  left=header.querySelector('h1').getBoundingClientRect().right-x+6;
  right=header.querySelector('#count').getBoundingClientRect().left-x-6;
  flakes=Array.from({length:Math.ceil(width/11)},()=>({
   x:random()*width,y:random()*height,speed:4+random()*10,phase:random()*6,size:random()<.25?2:1
  }));
  bank=Array.from({length:Math.ceil(width/2)},(_,i)=>2+Math.sin(i*.08)+random()*1.4);
  draw(0);
 }
 function parade(elapsed){
  const duration=10+width/105;
  if(elapsed<0)return;
  if(elapsed>duration){flight=clock+50+random()*35;return;}
  ctx.save();
  const y=height/2-16+Math.sin(elapsed*2)*2;
  ctx.translate(Math.round(width-(width+226)*elapsed/duration),Math.round(y));
  const stride=Math.sin(elapsed*6);
  ctx.fillStyle='#f8cd70';
  for(let i=0;i<26;i++)ctx.fillRect(12+i,16+Math.round(3*Math.sin(i/8)),1,1);
  for(const [x,sign] of [[14,1],[18,-1],[26,-1],[30,1]]){
   for(let i=0;i<7;i++){
    ctx.fillStyle=i>4?'#432523':'#a86238';
    ctx.fillRect(x+Math.round(sign*i*stride),19+i,3,2);
   }
  }
  ctx.drawImage(deer,0,0,deer.width*2,deer.height*2);
  ctx.drawImage(santa,38,0,santa.width*2,santa.height*2);
  ctx.fillStyle='#f8cd70';ctx.fillRect(74,19,13,1);
  ctx.translate(86,7);
  ctx.rotate(.026*Math.sin(elapsed*2));
  ctx.fillStyle='#f7ce76';ctx.fillRect(0,0,121,19);
  ctx.fillStyle='#98242c';ctx.fillRect(1,1,119,17);
  ctx.font='bold 14px Georgia, serif';ctx.textAlign='center';ctx.fillStyle='#fff4ce';
  ctx.fillText('Merry Christmas',60,14,115);
  ctx.restore();
 }
 function draw(dt){
  clock+=dt;
  ctx.clearRect(0,0,width,height);
  const depth=reduced.matches?1:Math.min(1,clock/40);
  ctx.fillStyle='#e4f5ff';
  bank.forEach((h,i)=>ctx.fillRect(i*2,height,2,-Math.round(depth*h)));
  for(const f of flakes){
   f.y+=dt*f.speed;
   if(f.y>height){f.y=-2;f.x=random()*width;}
   const x=Math.round(f.x+5*Math.sin(clock+f.phase));
   ctx.globalAlpha=(x<left||x>right)&&f.y<40 ? .24 : .85;
   ctx.fillRect(x,Math.round(f.y),f.size,f.size);
  }
  ctx.globalAlpha=1;
  if(!reduced.matches)parade(clock-flight);
 }
 function tick(now){
  if(last===undefined)last=now;
  if(now-last>=33){draw(Math.min(.1,(now-last)/1000));last=now;}
  frame=requestAnimationFrame(tick);
 }
 function restart(){
  cancelAnimationFrame(frame);last=undefined;
  draw(0);
  if(!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick);
 }
 const resize=new ResizeObserver(layout);
 for(const node of [header,header.querySelector('h1'),header.querySelector('#count'),header.querySelector('select')])resize.observe(node);
 document.addEventListener('visibilitychange',restart);
 reduced.addEventListener('change',restart);
 layout();restart();
 return ()=>{
  cancelAnimationFrame(frame);
  resize.disconnect();
  reduced.removeEventListener('change',restart);
  document.removeEventListener('visibilitychange',restart);
  canvas.remove();
 };
}
