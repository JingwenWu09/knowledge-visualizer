$('mode').textContent='3D / 空间结构';stage.className='spatial';
const canvas=add(stage,'canvas');canvas.id='view';canvas.tabIndex=0;canvas.setAttribute('aria-label','三维示意图，方向键旋转，加减键缩放，也可用下方按钮或部件列表');
const ctx=canvas.getContext('2d');
let scene,chosen,hidden,labels=true,yaw,pitch,zoom,spin=false,W,H,hits=[],primitives,origin,radius,drag;
const tabs=d.scenes.map((s,i)=>btn($('tabs'),num(i+1)+'  '+s.name,()=>switchScene(i)));
add(stage,'small','拖动旋转 · 滚轮缩放 · 点选部件或标签');
const controls=add(stage,'div',null,'bar');
const cut=btn(controls,'查看内部',()=>{hidden=!hidden;if(hidden&&scene.parts[chosen].shell)chosen=scene.parts.findIndex(p=>!p.shell);refresh()});
const auto=btn(controls,'自动旋转',()=>setSpin(!spin));
const minus=btn(controls,'−',()=>scale(.84)),plus=btn(controls,'＋',()=>scale(1/.84));
minus.setAttribute('aria-label','缩小');plus.setAttribute('aria-label','放大');
const tag=btn(controls,'标签',()=>{labels=!labels;refresh()});btn(controls,'复位',()=>reset());
const serial=add(side,'div',null,'k'),heading=add(side,'h2'),intro=add(side,'p');
add(side,'hr');add(side,'small','选择部件，查看结构与作用');const choices=add(side,'div',null,'bar pills');
const detail=add(side,'div',null,'partNote');detail.setAttribute('aria-live','polite');add(side,'small','三维教学示意 · 非等比例');
function switchScene(i){
 scene=d.scenes[i];mark(tabs,i);serial.textContent=`VIEW  ${num(i+1)} / ${num(tabs.length)}`;heading.textContent=scene.name;intro.textContent=scene.note;
 choices.replaceChildren();primitives=[];
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x);
 scene.parts.forEach((p,j)=>{
  const b=btn(choices,p.name,()=>{if(p.shell)hidden=false;chosen=j;refresh()});const dot=document.createElement('span');dot.className='chip';dot.style.background=p.color;b.prepend(dot);
  for(const [kind,...args] of p.shapes){
   const r=kind==='face'?0:args.pop();
   for(const v of args)v.forEach((x,k)=>{lo[k]=Math.min(lo[k],x-r);hi[k]=Math.max(hi[k],x+r)});
   primitives.push({kind,points:args,r,part:j,color:p.color});
  }
 });
 origin=lo.map((x,k)=>(x+hi[k])/2);radius=0;
 for(const a of primitives)for(const v of a.points)radius=Math.max(radius,a.r+Math.hypot(...v.map((x,k)=>x-origin[k])));
 cut.hidden=!scene.parts.some(p=>p.shell);reset();
}
function reset(){setSpin(false);chosen=0;hidden=false;labels=true;yaw=-.39;pitch=.31;zoom=1;refresh()}
function refresh(){
 const part=scene.parts[chosen];mark([...choices.children],chosen);cut.setAttribute('aria-pressed',hidden);cut.textContent=hidden?'还原外层':'查看内部';tag.setAttribute('aria-pressed',labels);
 detail.replaceChildren();detail.style.borderColor=part.color;add(detail,'strong',part.name);add(detail,'p',part.note);draw();
}
function brighten(color,n){return 'rgb('+color.slice(1).match(/../g).map(h=>Math.max(0,Math.min(255,parseInt(h,16)+n))).join(',')+')'}
function draw(){
 if(!W||!scene)return;
 hits=[];ctx.clearRect(0,0,W,H);
 const s=.43*Math.min(W,H)*zoom/radius,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const project=v=>{
  const x=v[0]-origin[0],y=v[1]-origin[1],z=v[2]-origin[2],depth=z*cy-x*sy;
  return [W/2+s*(x*cy+z*sy),H/2-s*(y*cp-depth*sp),s*(depth*cp+y*sp)];
 };
 const shapes=[];
 for(const a of primitives){
  if(hidden&&scene.parts[a.part].shell)continue;
  const q=a.points.map(project),r=a.r*s;
  shapes.push({...a,q,r,z:q.reduce((sum,v)=>sum+v[2],0)/q.length+r*.85});
 }
 shapes.sort((a,b)=>a.z-b.z);
 ctx.lineJoin='round';ctx.lineCap='round';
 for(const {kind,q,r,part,color} of shapes){
  const path=new Path2D(),[x,y]=q[0],active=chosen===part;
  if(kind==='ball'){
   path.arc(x,y,r,0,2*Math.PI);
   const g=ctx.createRadialGradient(x-r*.32,y-r*.38,r*.04,x,y,r);
   g.addColorStop(0,brighten(color,62));g.addColorStop(.56,color);g.addColorStop(1,brighten(color,-47));ctx.fillStyle=g;ctx.fill(path);
  }else if(kind==='rod'){
   const [u,v]=q[1];path.moveTo(x,y);path.lineTo(u,v);
   ctx.lineWidth=r*2+(active?2:0);ctx.strokeStyle=active?'#143e3e':brighten(color,-38);ctx.stroke(path);
   ctx.lineWidth=r*1.72;ctx.strokeStyle=color;ctx.stroke(path);ctx.lineWidth=r*.62;ctx.strokeStyle=brighten(color,22);ctx.stroke(path);
  }else{
   path.moveTo(x,y);for(const v of q.slice(1))path.lineTo(v[0],v[1]);path.closePath();
   ctx.fillStyle=color;ctx.fill(path);ctx.lineWidth=1;ctx.strokeStyle=brighten(color,-30);ctx.stroke(path);
  }
  if(active&&kind!=='rod'){ctx.strokeStyle='#143e3e';ctx.lineWidth=1.6;ctx.stroke(path)}
  hits.push({path,part,width:kind==='rod'?Math.max(8,2*r):0});
 }
 if(labels)labelParts(project);
}
function labelParts(project){
 ctx.font='600 13px system-ui';ctx.textBaseline='middle';ctx.textAlign='center';
 const placed=[];
 const parts=scene.parts.map((p,i)=>({p,i,at:project(p.anchor||p.shapes[0][1])})).filter(({p})=>!(hidden&&p.shell));
 parts.sort((a,b)=>Number(b.i===chosen)-Number(a.i===chosen));
 for(const {p,i,at:[x,y]} of parts){
  if(x<0||x>W||y<0||y>H)continue;
  const w=Math.min(W-12,ctx.measureText(p.name).width+20),h=27;
  const inset=Math.min(W*.08,Math.max(5,(W-H*.86)/2-w-5));
  const left=x<W/2?inset:W-inset-w;
  const target=Math.min(H-h-5,Math.max(5,y-(y>H/2?-12:38)));
  let top=target;
  for(let n=0;n<24;n++){
   top=target+Math.ceil(n/2)*(n%2?32:-32);
   if(top>=4&&top+h<H-4&&!placed.some(a=>a.x<left+w+5&&a.x+a.w+5>left&&Math.abs(a.y-top)<h+4))break;
   top=null;
  }
  if(top===null)continue;
  placed.push({x:left,y:top,w});
  ctx.strokeStyle='#143e3ec0';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(left+w/2,top+h/2);ctx.stroke();
  ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fillStyle='#123e39';ctx.fill();
  const path=new Path2D();path.roundRect(left,top,w,h,6);ctx.fillStyle=i===chosen?'#075c50':'#fffffff2';ctx.fill(path);
  ctx.fillStyle=i===chosen?'white':'#143e3e';ctx.fillText(p.name,left+w/2,top+h/2,w-10);hits.push({part:i,path});
 }
}
function setSpin(on){spin=on;auto.setAttribute('aria-pressed',spin);auto.textContent=spin?'暂停旋转':'自动旋转';cancelAnimationFrame(setSpin.frame);if(spin)setSpin.frame=requestAnimationFrame(tick)}
function tick(){if(!spin)return;yaw+=.008;draw();setSpin.frame=requestAnimationFrame(tick)}
function scale(k){zoom=Math.max(.45,Math.min(4,zoom*k));draw()}
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0015))};
canvas.onpointerdown=e=>{setSpin(false);canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw,pitch,moved:false}};
canvas.onpointermove=e=>{
 if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.hypot(dx,dy)>3)drag.moved=true;
 if(drag.moved){yaw=drag.yaw+dx*.012;pitch=drag.pitch+dy*.012;draw()}
};
canvas.onpointercancel=()=>drag=null;
canvas.onpointerup=e=>{
 if(drag&&!drag.moved){
  const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
  ctx.save();ctx.resetTransform();
  for(let k=hits.length-1;k>=0;k--){const h=hits[k];ctx.lineWidth=h.width||1;if(h.width?ctx.isPointInStroke(h.path,x,y):ctx.isPointInPath(h.path,x,y)){chosen=h.part;break}}
  ctx.restore();refresh();
 }
 drag=null;
};
canvas.onkeydown=e=>{
 const actions={ArrowUp:()=>pitch-=.16,ArrowDown:()=>pitch+=.16,ArrowRight:()=>yaw+=.16,ArrowLeft:()=>yaw-=.16,'+':()=>scale(1.15),'-':()=>scale(.87),Home:reset};
 if(Object.hasOwn(actions,e.key)){e.preventDefault();setSpin(false);actions[e.key]();draw()}
};
function resize(){const ratio=Math.min(devicePixelRatio||1,2);W=canvas.clientWidth;H=canvas.clientHeight;canvas.width=W*ratio;canvas.height=H*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);draw()}
switchScene(0);new ResizeObserver(resize).observe(canvas);resize();
