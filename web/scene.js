// GodiNavi catalog_backgrounds.scene_layout: map and character share native scale.
export function sceneLayout(sourceWidth,sourceHeight,width,height,cw=136,ch=120){
  const scale=Math.max(Math.min(3,width/cw,height/ch),width/sourceWidth,height/sourceHeight);
  const nw=Math.ceil(width/scale),nh=Math.ceil(height/scale);
  return {scale,width:nw,height:nh,left:Math.floor((sourceWidth-nw)/2),top:Math.floor((sourceHeight-nh)/2),x:Math.floor((nw-cw)/2),y:Math.floor((nh-ch)/2)};
}
