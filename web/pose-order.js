// Pose sheets contain two mirrored pairs. The gloves cover the hands on
// both sides. Instruments move from the back to the hands for performance.
export function weaponInFront(type,gender,attack,rear,skin){
 if(!skin&&type==='27')return true;
 if(type==='54')return attack?(gender==='male'||!rear):rear;
 if(!attack)return gender==='female';
 if(type==='31')return !rear;
 if(type==='7')return gender==='male'||!rear;
 if(['1','3','5'].includes(type))return !rear;
 return gender==='female'&&!rear;
}

// Only the grip passes behind the fingers. Work in native left-facing
// coordinates, retaining transparent gaps in the actual clothing sprite.
// Right edge of the bent forearm on the male performance sprite, rows
// 54–61. The waist begins immediately below this contour.
const performanceEdge=[70,70,69,68,67,66,63,60];

export function maskGrip(weapon,body,action,col,gender,type){
 const rear=col===0||col===3;
 const female=gender==='female';
 const twoHanded=action===2&&!rear;
 const sword=action===1&&type==='0';
 // Casting uses open palms. The entire shaft and aura pass in front.
 if(action===4)return;
 if(female ? rear||(!sword&&action!==3) : !twoHanded&&action!==3)return;
 const {width,pixels}=weapon;
 for(let i=0;i<width*weapon.height;i++){
  const a=i*4+3;
  if(!pixels[a]||!body.pixels[a])continue;
  const x=col<2?i%width:width-1-i%width,y=Math.floor(i/width);
  if(action===3){
   if(type==='54'&&female){
    // The raised rim covers the forearm. Only the grip crosses the neck.
    const neckHand=x>=44&&x<=53&&y>=66&&y<=73&&x+y<=122;
    const pickingHand=x>=69&&x<=82&&y>=50&&y<=61&&x+2*y<=200;
    if(neckHand||pickingHand)pixels[a]=0;
    continue;
   }
   if(type==='54'&&!rear){
    const wrist=y>=54&&y<=61&&x>=54&&x+2*y>=166&&x<=performanceEdge[y-54];
    const neckHand=y>=67&&y<=74&&x>=36&&x<=43&&x+y<=112;
    if(wrist||neckHand)pixels[a]=0;
    continue;
   }
   // Follow the bent forearm to the elbow, leaving the shaft above the torso.
   const arm=female ? (x>=69&&x<=83&&y>=50&&y<=58) :
    rear ? (x<=44&&y<=35)||(x>=53&&x<=72&&y>=38&&y<=49) :
     (x<=42&&y>=67)||(x>=54&&x<=72&&y>=50&&y<=62&&x+2*y>=166);
   if(arm)pixels[a]=0;
   continue;
  }
  if(female){
   const grip=x>=64&&x<=71&&y>=27&&y<=32&&x+y<=102;
   if(grip)pixels[a]=0;
   continue;
  }
  // Two fists cross the grip, but the guard and blade pass in front of the thigh.
  if(twoHanded){
   const wrist=y>=64&&y<=71&&x>=Math.min(y-1,70)&&x<=75;
   const fingers=y>=72&&y<=76&&x>=70&&x<=76;
   if(wrist||fingers)pixels[a]=0;
   continue;
  }

 }
}

// These five palette entries are the swing streak baked into glove sprites.
const streak=new Set([0xbfe3cf,0x9fc7b3,0x83af9b,0x679387,0x4f7b6f]);
export function maskStreak(weapon,layers){
 const p=weapon.pixels;
 for(let i=0;i<p.length;i+=4){
  if(!p[i+3])continue;
  const color=(Math.round(p[i]*255)<<16)|(Math.round(p[i+1]*255)<<8)|Math.round(p[i+2]*255);
  if(streak.has(color)&&layers.some(t=>t!==weapon&&t.pixels[i+3]))p[i+3]=0;
 }
}
