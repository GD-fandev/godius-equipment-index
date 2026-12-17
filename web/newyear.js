let c;
const ink='#24171c',iv='#fff3ce',skin='#ffd49a',gold='#ffcb42',red='#e44736',hair='#43262c';
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
function dots(lines,pal,x,y){lines.forEach((row,j)=>[...row].forEach((ch,i)=>{if(pal[ch])box(x+i,y+j,1,1,pal[ch])}))}
function groundShadow(lift=0){
 const inset=Math.round(lift/2);
 box(-10+inset,-1,21-2*inset,1,'#100e13');
 box(-7+inset,0,14-2*inset,1,'#100e13');
}
function person(x,y,i,t){
 const pal={k:'#1b131d',n:'#282438',h:'#493145',l:'#725067',b:'#3d98ce',B:'#265788',a:'#8de3ee',w:'#fff7de',g:'#ffc141',r:'#df293c',R:'#8e1933',p:'#ff7981',f:'#ffd292',s:'#dd865d',j:'#369a80',d:'#50566c',u:'#a6b3bb',y:'#ffe357'};
 const art=(lines,x,y)=>dots(lines,pal,x,y);
 c.save();c.translate(Math.round(x),y);if(i>1)c.scale(-1,1);
 const elapsed=t-arrival;
 const lift=elapsed%1-i*.06;
 const jump=elapsed>=0&&elapsed<cheer&&lift>0&&lift<.65?Math.round(2*Math.sin(lift/.65*Math.PI)):0;
 groundShadow();
 c.translate(-8,-33-jump);
 art(['..kkkkk...kkkkk..','..kwwwk...kwwwk..','.knnnkk...kknnnk.'],0,30);
 const clothes=[
 ['..kkkwwkkwwkkk...','..kbbawwkwabbk...','..kbbbaawabbBk...','..kbbbawabbBBk...','..kbbbwaabbBBk...','..kBBBgBBgBBBk...','..knnngggnnnnk...','..kabbgbbabbBk...','.kbaabgbbabBBBk..','.kbaabRbbabBBBk..','.kbabggbbbabBBk..','kbbabrrbbbabBBBk.','kBBbbbbbbbBBBBBk.','.kkkkkkwwwkkkkk..'],
 ['...kkwwkkwwkk....','..kyyywwwwyygk...','..kyyyywwyyygk...','..kyyrrrRryygk...','..kgggRgrygggk...','..krrrRgrrrrrk...','.krprrRgrrrrRRk..','.krprrrgrrrrRRk..','krprrrrgrrrrRRRk.','krprrprrrrrrRRRk.','krprrprrrRrrRRRk.','krggrrrgrrrrggRk.','kRgrgrgrgrgrgrRk.','.kkkkkkkkkkkkkk..'],
 ['..krrwwkkwwrrk...','..kprrwwwwrrRk...','..krrrpwwrrgRk...','..krgrrwrgrrRk...','..kjjjjjjjjjjk...','..kggggwgggggk...','..kjjjjgjjjjjk...','..krrrpwrrrgRk...','..krwrwrrrgrRk...','..kwgwrrprrrRk...','..krwrrprwrrRk...','..krrrprwgwrRk...','..krrprrrwrrRk...','..kggggggggggk...'],
 ['..knndwwwwdnnk...','..knnddwwddnnk...','..knnndwwdnnnk...','..kwnnnddnnwnk...','..knnngwwgnnnk...','..knnnwwwwnnnk...','..kddddddddd nk...'.replace(' ',''),'..kudududududk...','.knudududududnk..','.knududkdududnk..','.knududkdududnk..','knnududkdududnnk.','knnududkdududnnk.','.kkkkkkkkkkkkkk..']];
 art(clothes[i],0,17);
 if(i===1){
  for(let j=0;j<6;j++){
   const extend=Math.floor(j*.6);
   for(const sign of [-1,1]){
    const edge=sign===1?15:0;
    box(edge+sign*(extend+1),25+j,1,1,pal.k);
    box(sign===1?edge:edge-extend,25+j,extend+1,1,j===5?pal.R:pal.r);
    if(j===4)box(edge+sign,25+j,1,1,pal.g)
   }
  }
  box(7,20,3,1,pal.j);box(9,21,1,3,pal.j);
 }
 function arm(side){
  const up=true;
  const wave=Math.sin(t*10+1.8*i);
  c.save();c.translate(side>0?13:3,19);c.scale(side,1);
  const col=[['B','b','a'],['g','y','y'],['R','r','p'],['k','n','d']][i];
  const reach=5+Math.round(wave*1.5);
  for(let j=0;j<7;j++){
   const a=Math.round(reach*j/6),b=up?-j:j;
   box(a-1,b-1,6,i===2&&up?10:6,pal.k);
  }
  for(let j=0;j<7;j++){
   const a=Math.round(reach*j/6),b=up?-j:j;
   box(a,b,4,i===2&&up?8:4,pal[col[0]]);
   box(a,b,3,i===2&&up?7:3,pal[i===1?'yrjbpyw'[j]:col[1]]);
   if(i===2&&j===4)box(a+1,b+5,2,1,iv);
  }
  if(i===1){
   for(let j=0;j<6;j++){
    const a=Math.round(reach*j/6),b=up?2-j:j;
    box(a,b,4,1,pal['ygbrjy'[j]]);box(a+3,b,1,1,pal['ggBRjg'[j]])
   }
  }
  const h=up?-6:8;
  box(reach,h,4,1,iv);
  art(['.kkk.','kffkk','kfffk','kffsk','.kkk.'],reach,up?h-4:h+1);
  c.restore()
 }
 arm(-1);arm(1);
 c.translate(1,0);
 art(['.....kkkkkk......','...kknhhhhhnkk...','..knhlllllhhhnk..','.knhlhhnnhhhhnnk.','.khhhnnkkkknnhnk.','knhnnksffffsknnnk','knnnkffffffffknnk','knnkfffffffffsknk','knnkffffffffffknk','knnkffffffffffknk','ksnkffffffffffksk','.knkffffffffffkk.','..kkfffffffffsk..','...kksffffffsk...','.....kkkkkkkk....'],0,4);
 if(i===0){
  art(['.....kkkkkkk.....','....kndnnnnnk....','....kndnnnnnk....','....kndnnnnnk....','....kndnnnnnk....','....knnnnnnnk....','..kkkkkkkkkkkkk..','kkkkkkkkkkkkkkkkk'],0,0);
  box(-4,7,25,1,pal.k);box(-2,8,21,1,pal.n);box(-1,7,10,1,pal.d);
  for(const u of [2,15])for(let n=0;n<5;n++)box(u,10+n*2,1,1,n%2?pal.g:pal.b)
 }else if(i===1){
  art(['...knnnnk...','..knhhhhnk..','.knhlhhhhnk.','knhhhnnhhhnk'],2,3);
  art(['knhk','kh nk'.replace(' ',''),'knhk','khnk','knhk','khnk','kggk','krrk','rRrr','r.rR','..r.'],0,13);
  box(7,6,1,2,pal.k);box(8,7,1,1,pal.g)
 }else if(i===2){
  art(['..kkkkk..','.knhhhnk.','knhllhhnk','knnhhhhnk','.knnnnnk.'],0,1);
  art(['.rpp.r.','rwpprrr','ppggrwp','.prp.r.','g.r..g.','g....g.','p....p.'],-1,6)
 }else{
  art(['....kkkkkk..','..kknnnnnhk.','.knnhhhnnnnk','knhhnnnknnnk','knnnknn.knnk','knn.kn...knk','.n..k.....k.'],3,5)
 }
 for(const e of [6,11]){
  box(e,12,2,1,ink);box(e-1,13,1,1,ink);box(e+2,13,1,1,ink);
  box(e+(e===6?-2:1),14,2,1,'#ff8772');
 }
 box(8,15,2,1,pal.R);box(8,16,2,1,pal.p);
 c.restore()
}
const wool={k:'#2c1a25',w:'#fffdf2',i:'#efd5b1',o:'#d5a686',s:'#bd8260',b:'#97523b',f:'#db9058',a:'#ffbe79',p:'#ff897b',r:'#ec2a36',R:'#921831',l:'#ff7270',g:'#ffba20',y:'#ffef82',h:'#804024'};
function sheep(x,y,t){
 const phase=t*Math.PI*2/.82;
 const stride=Math.sin(phase),lift=Math.max(0,Math.cos(phase));
 const jump=Math.round(8*lift),lag=Math.round(Math.sin(phase-.65));
 const tile=(rows,u,v)=>dots(rows,wool,u,v);
 c.save();c.translate(Math.round(x),y);
 groundShadow(jump);
 c.translate(-17,-24-jump);
 // The far pair leads the near pair by a quarter stride.
 for(const side of [-1,1])for(const end of [-1,1]){
  const hip=(end<0?9:19)+side;
  const swing=Math.sin(phase+side*.76)*3+end*lift*4;
  const hoof=hip+Math.round(swing);
  const bottom=22-Math.round((1-lift)*Math.max(0,end*stride*side)*3+lift);
  for(let j=16;j<=bottom;j++){
   const px=hip+Math.round(swing*(j-16)/(bottom-16));
   box(px-1,j,4,2,wool.k);box(px,j,2,1,side<0?wool.b:wool.f);
  }
  box(hoof-1,bottom,4,2,wool.k);box(hoof,bottom,2,1,wool.h);
 }
 tile(['.kkk.','kwwik','kwiiik','.kook','..kk'],0,8+lag);
 tile([
 '......kkkk..kkkk.....',
 '...kkkwwwwkkwwwwkk...',
 '..kwwwiwwwwwwiwwiwk..',
 '..kwwwwwwiiwwwwwwwkk.',
 '.kwiwiwwiwwiwwwiiwwwk',
 'kwwiowwiwwwiwwiwwiwwk',
 'kwiwwwwwiiwwwwiwiwiik',
 '.kwwwwwwwwwwiwwiwwik.',
 'kwwiwiwwiwiwwiwwwiwik',
 'kiwiioiwiwwwwiiwwiiok',
 '.kiwwwwwwiiwiwoiiwik.',
 '.kooiiiwwwoiwwwwiok..',
 '..kkoiiioiiiiiiookk..',
 '....kkookkkooookk....',
 '......kk...kkkk......'],3,5);
 // Two loose ends of the bow trail behind the collar.
 tile(['krrk..kk','klrrkkrlk','.kRrrgrrk','krrrkkRRk','kRkk..kk'],13,11+lag);
 tile(['.krrrk','..krlrk','...krrrkk','....kRrrrk','.....kkRrk','.......kk'],17,12);
 c.save();c.translate(17,1+lag);
 tile(['.........kkkk...','.......kkgyygk..','......kygghhgk..','......kghkhggk..','.......kkkgkk...'],0,0);
 tile([
 '.....kkk.kkk.....',
 '...kkwwwkwwwkk...',
 '..kwiwwwwwiwwik..',
 '..kwwiwwiwwoiik..',
 '...kioiioooaffk..',
 '....ksfffaaaaak..',
 '....kbffaawkkak..',
 '....kbffaakkkafk.',
 '....ksffppakkfaak',
 '.....kfffaawwwwik',
 '......kbfaiiikkik',
 '.......kkkoiiikk.',
 '..........kkkk...'],0,2);
 tile(['..kkkkk..','.kgyyygk.','kyghhhggk','kghggghgk','kghgkhhgk','kggghhggk','.khggggk.','..kkkkk..'],0,3);
 tile(['.kkkkk','ksppfbk','.kbbkk','..kk'],0,9+lag);
 if(Math.cos(phase*0.25)>.991){box(10,8,3,3,wool.a);box(10,9,3,1,wool.k)}
 c.restore();
 const bell=22+Math.round(1.5*Math.sin(phase-.9));
 tile(['..g..','.kyk.','kyygk','kgggk','.khk.'],bell,16+lag);
 if(lift>.9){box(bell+5,16,3,1,iv);box(bell+6,15,1,3,iv)}
 c.restore()
}
const glyphs={L:'44447',U:'55557',H:'55755',A:'25755',P:'65644',Y:'55222',N:'57775',E:'74647',W:'55775',R:'65655','!':'22202',' ':'00000'};
function letters(text){const points=[];
let pen=0;
for(const l of text){
 const bits=l==='N'?[17,25,21,19,17]:l==='W'?[17,17,21,21,10]:[...glyphs[l]];
 const width=bits.length&&typeof bits[0]==='number'?5:3;
 bits.forEach((row,y)=>{for(let x=0;x<width;x++)if(row&(1<<(width-x-1)))points.push([pen+x,y-2])});
 pen+=width+1;
}
points.forEach(p=>p[0]-=Math.floor(pen/2)-1);
return points;}
const solar=letters('HAPPY NEW YEAR!!');
const wide=letters('HAPPY LUNAR NEW YEAR!!');
const narrow=[...letters('HAPPY LUNAR').map(([x,y])=>[x,y-4]),...letters('NEW YEAR!!').map(([x,y])=>[x,y+4])];
function fireworks(mid,t,lunar,small){
 const points=!lunar?solar:small?narrow:wide;
 const colors=!lunar?[gold,"#ff8475","#8deaff","#fff6c6"]:['#ff463a',gold,'#ff7540','#ffe580'];
 for(let j=0;j<8;j++){
  const dt=t-[4,4.32,4.7,5.1,6.1,6.5,7.3,8.2][j];
  const px=mid+(!lunar?[0,24,-24,32,-46,46,-43,43]:small?[0,14,-14,26,-30,30,-29,29]:[0,24,-24,32,-58,58,-55,55])[j],py=[8,9,6,8,9,7,8,9][j];
  if(dt<0||dt>2.4)continue;
  if(dt<.85){
   const rocketY=py+(19-py)*(1-dt/.85)**2;
   box(px,rocketY,1,1,iv);box(px,rocketY+1,1,2,colors[j%4]);continue
  }
  const u=dt-.85;
  for(let k=0;k<(lunar?29:19);k++){
   const a=k*2.4,r=(1-Math.exp(-3*u))*(lunar?(k%2?11:6):(k%2?10:7));
   c.globalAlpha=1-u/1.6;box(px+r*Math.cos(a),py+r*Math.sin(a)+4*u*u,1,1,colors[(j+k%2)%4])
  }
 }
 c.globalAlpha=1;
 if(t<5.5||t>10.8)return;
 const spread=Math.max(0,6.6-t,t-9.4);
 points.forEach(([x,y],i)=>{
  const dx=Math.sin(27*i)*13*spread,dy=t<8?Math.cos(i*11)*spread*9:spread*spread*(i%10+3);
  c.globalAlpha=Math.max(0,1-spread*.72);
  const col=(i+Math.floor(t*7))%17===0?'white':y>0?gold:'#fff7bc';
  if(!spread)box(mid+x,11+y,1,1,lunar?'#b1241b':'#aa4829');
  box(mid+x+dx,10+y+dy,1,1,col)
 });
 c.globalAlpha=1;
 for(let j=0;j<16;j++){let x=mid+(j%2?1:-1)*(j*2%35),y=j%3?3:17;if(small)x=mid+(j%2?1:-1)*(26+j%7);const a=Math.sin(t*5+j*13);
 if(a>.2)box(x,y,1,1,iv);if(a>.88){box(x-1,y,3,1,gold);box(x,y-1,1,3,gold)}}
}

function ease(t){
 const x=Math.max(0,Math.min(1,t));
 return x*x*(3-2*x);
}
const cycle=120,arrival=1.3,cheer=7,launch=arrival+cheer,pass=launch+7,finish=pass+7.65;
function paint(canvas,t,lunar){
 c=canvas.getContext('2d');const w=canvas.width,h=canvas.height;
 c.clearRect(0,0,w,h);c.save();c.translate(0,(h-36)/2);
 const mid=Math.floor(w/2);
 if(t<launch+1.15){
  const down=ease((t-launch)/1.15);
  for(const [i,offset] of [-52,-22,22,52].entries()){
   const up=ease((t-((i===0||i===3) ? .15 : 0))/1.15);
   const y=35+Math.round(40*(1-up+down));
   person(mid+offset,y,i,t);
  }
 }
 if(t>=launch&&t<launch+6.8){
  const small=lunar&&canvas.clientWidth<560,time=t-launch;
  if(small){c.fillStyle='rgba(29,13,11,'+(.89*Math.max(0,Math.min(1,time/.85,(6.85-time)/.75)))+')';c.fillRect(0,0,w,36)}
  const scale=Math.min(2,lunar?w/(small?72:140):(w-6)/108);
  c.save();c.translate(mid,18);c.scale(scale,scale);c.translate(-mid,-10);
  fireworks(mid,4+time,lunar,small);c.restore();
 }
 if(t>=pass&&t<finish)sheep(-20+(w+40)*(t-pass)/(finish-pass),35,t-pass);
 c.restore()
}

export function celebrate(area,lunar){
 const canvas=document.createElement('canvas');
 canvas.className='newyear-sky';
 canvas.setAttribute('aria-hidden','true');
 area.append(canvas);
 const start=performance.now(),motion=matchMedia('(prefers-reduced-motion: reduce)');
 let frame,timer;
 function draw(){
  cancelAnimationFrame(frame);
  clearTimeout(timer);
  const elapsed=(performance.now()-start)/1000,t=elapsed%cycle;
  if(motion.matches){
   paint(canvas,elapsed<4?launch+3.2:finish,lunar);
   if(elapsed<4)timer=setTimeout(draw,(4-elapsed)*1000);
   return;
  }
  paint(canvas,t,lunar);
  if(t<finish)frame=requestAnimationFrame(draw);
  else timer=setTimeout(draw,(cycle-t)*1000);
 }
 function resize(){
  canvas.width=Math.max(146,Math.round(area.clientWidth/2));
  canvas.height=36;
  draw();
 }
 const observer=new ResizeObserver(resize);
 observer.observe(area);
 motion.addEventListener('change',draw);
 resize();
 return ()=>{
  observer.disconnect();
  motion.removeEventListener('change',draw);
  cancelAnimationFrame(frame);
  clearTimeout(timer);
  canvas.remove();
 };
}
