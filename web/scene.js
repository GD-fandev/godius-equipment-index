// GodiNavi catalog_backgrounds.scene_layout: map and character share native scale.
export function sceneLayout(sourceWidth,sourceHeight,width,height,cw=136,ch=120){
  const scale=Math.max(Math.min(3,width/cw,height/ch),width/sourceWidth,height/sourceHeight);
  const nw=Math.ceil(width/scale),nh=Math.ceil(height/scale);
  return {scale,width:nw,height:nh,left:Math.floor((sourceWidth-nw)/2),top:Math.floor((sourceHeight-nh)/2),x:Math.floor((nw-cw)/2),y:Math.floor((nh-ch)/2)};
}

// Native-pixel shifts from the bare foot span midpoint and sole to the
// one-handed strike. Rows are two-handed, thrust/performance and casting.
const shifts={
 male:{rear:[[1,1],[3,7],[4,9]],front:[[4,2],[10,9],[22,10]]},
 female:{rear:[[4,-4],[-2,-12],[6,-4]],front:[[2,-4],[6,-4],[8,-8]]}
};
export function footOffset(gender,action,col){
 if(action<2)return [0,0];
 const [x,y]=shifts[gender][col===0||col===3?'rear':'front'][action-2];
 return [col>=2?-x:x,y];
}
