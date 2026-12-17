$('mode').textContent='2D / 流程与关系';
let scene=0,index=0,timer=null;
const current=()=>d.cases[scene],step=()=>current().steps[index];
const tabs=d.cases.map((c,i)=>btn($('tabs'),c.name,()=>{stop();scene=i;show(0)}));
const graph=add(stage,'div');graph.id='graph';
const ns='http://www.w3.org/2000/svg';
function svg(p,tag,attrs){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);p.append(e);return e}
const lines=svg(graph,'svg',{width:'100%',height:'100%','aria-hidden':'true'});
const nodes=d.nodes.map(([name,role],i)=>{
 const b=btn(graph,'',()=>{stop();explain(i)});add(b,'b',num(i+1));const label=add(b,'span',name);add(label,'small',role);return b;
});
const legend=add(stage,'div');legend.id='legend';legend.textContent='实线 ↓ 向下传递　·　虚线 ↑ 反向传递';
function draw(){
 lines.replaceChildren();const defs=svg(lines,'defs',{});
 for(const [id,color] of [['down','#096557'],['up','#b85924']]){
  const marker=svg(defs,'marker',{id,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:4,markerHeight:4,orient:'auto-start-reverse'});
  svg(marker,'path',{d:'M0 0L10 5L0 10Z',fill:color});
 }
 const all=current().steps;
 for(const k of [...all.keys()].filter(k=>k!==index).concat(index)){
  const [a,b]=all[k],start=nodes[a-1],end=nodes[b-1],down=b>a,active=k===index;
  const sign=down?1:-1, x=down?start.offsetLeft+start.offsetWidth+2:start.offsetLeft-2;
  const y1=start.offsetTop+start.offsetHeight*.5+sign*9,y2=end.offsetTop+end.offsetHeight*.5-sign*9;
  const mid=x+sign*(start.offsetLeft-9)*(.64+.27*Math.abs(a-b)/nodes.length);
  svg(lines,'path',{d:`M${x} ${y1} H${mid-sign*9} q${sign*9} 0 ${sign*9} ${sign*9} V${y2-sign*9} q0 ${sign*9} ${-sign*9} ${sign*9} H${x}`,fill:'none',stroke:down?'#096557':'#b85924','stroke-width':active?3.6:1.8,opacity:active?1:.22,'marker-end':`url(#${down?'down':'up'})`,'stroke-dasharray':down?'none':'6 4'});
 }
}
const status=add(side,'div');status.setAttribute('aria-live','polite');
const counter=add(status,'div',null,'k'),title=add(status,'h2'),route=add(status,'strong'),payload=add(status,'div',null,'box'),note=add(status,'p');
const controls=add(side,'div',null,'bar');
const prev=btn(controls,'← 上一步',()=>{stop();show(index-1)});
const play=btn(controls,'播放',()=>{if(timer){stop();return}if(last())show(0);play.textContent='暂停';timer=setInterval(()=>{show(index+1);if(last())stop()},3000)},'primary');
const next=btn(controls,'下一步 →',()=>{stop();show(index+1)});
const steps=add(side,'div',null,'bar pills');const outcome=add(side,'div',null,'box');
add(side,'hr');add(side,'small','点图中任一节点，查看它在做什么');
const detail=add(side,'div',null,'partNote');detail.setAttribute('aria-live','polite');
const last=()=>index===current().steps.length-1;
function stop(){clearInterval(timer);timer=null;play.textContent=last()?'重播':'播放'}
function explain(i){mark(nodes,i);detail.replaceChildren();add(detail,'strong',d.nodes[i][0]);add(detail,'p',d.nodes[i][2])}
function show(i){
 index=i;mark(tabs,scene);const c=current(),[a,b,action,value,why]=step();
 counter.textContent=`STEP  ${num(i+1)} / ${num(c.steps.length)}`;title.textContent=action;route.textContent=d.nodes[a-1][0]+' → '+d.nodes[b-1][0];payload.textContent=value;note.textContent=why;
 prev.disabled=i===0;next.disabled=last();play.disabled=c.steps.length===1;
 if(!timer)play.textContent=last()?'重播':'播放';
 if(steps.dataset.scene!==String(scene)){
  steps.dataset.scene=scene;steps.replaceChildren();c.steps.forEach((s,k)=>{const b=btn(steps,num(k+1),()=>{stop();show(k)});b.setAttribute('aria-label',`第 ${k+1} 步：${s[2]}`)})
 }
 mark([...steps.children],index);outcome.hidden=!last();outcome.textContent='结果 · '+c.result;
 nodes.forEach((e,j)=>{e.className=j===a-1?'origin':j===b-1?'dest':''});explain(b-1);draw();
}
show(0);new ResizeObserver(draw).observe(graph);
