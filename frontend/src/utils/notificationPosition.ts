export function notificationPosition(anchor:{left:number;right:number;top:number;bottom:number},panel:{width:number;height:number},viewport:{width:number;height:number},placement:'header'|'sidebar'){
  const padding=16,gap=10;
  const width=Math.max(1,Math.min(panel.width,viewport.width-padding*2));
  const height=Math.max(1,Math.min(panel.height,viewport.height-padding*2));
  const preferredLeft=placement==='sidebar'?anchor.right+gap:anchor.right-width;
  let top=placement==='sidebar'?anchor.top-height-gap:anchor.bottom+gap;
  if(placement==='header'&&top+height>viewport.height-padding&&anchor.top-height-gap>=padding)top=anchor.top-height-gap;
  if(placement==='sidebar'&&top<padding&&anchor.bottom+gap+height<=viewport.height-padding)top=anchor.bottom+gap;
  return {left:Math.max(padding,Math.min(preferredLeft,viewport.width-width-padding)),top:Math.max(padding,Math.min(top,viewport.height-height-padding)),width,maxHeight:viewport.height-padding*2};
}
