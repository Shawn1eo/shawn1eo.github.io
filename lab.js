'use strict';
(()=>{
const M=LabMath, lab=$('#demo'), canvas=$('#decisionPlot'), c=canvas.getContext('2d');
const modal=$('#labDialog'), slider=$('#frame'), param=$('#param');
const colors={blue:'#35369c',orange:'#c44e1b',ink:'#1e2b49',grey:'#58647a',grid:'#d3d9e6'};
const {blue,orange,ink,grey,grid}=colors,fmt=n=>n.toLocaleString('en-US'),pct=n=>(100*n).toFixed(1)+'%',num=x=>x.toFixed(1).replace('-0.0','0.0');
const mkPom=()=>({b:.8,start:[117,131],step:24,method:'sample'});
const mkCcw=()=>({a:.40,x:.60,q:85,index:3,seed:20261215});
let pane=new URLSearchParams(location.search).get('demo')==='ccw'?'ccw':'pom';
let pom=mkPom(), ccw=mkCcw(), obs,groups,series;
let w,h,area,chart,cache,backdrop,probe,run=0,frameRequest=0;
const active=()=>pane==='pom', max=()=>active()?M.steps:M.sizes.length-1, pos=()=>active()?pom.step:ccw.index;
const setPos=i=>{if(active())pom.step=i;else ccw.index=i};
function initCluster(resample=false){
  if(!obs||resample)obs=M.observations(ccw.seed);
  groups=M.clusters(obs,ccw.a,ccw.x);
  calc();
}
function calc(){series=M.estimates(obs,groups,ccw.a,ccw.x,ccw.q)}
function label(str,x,y,fill=grey,align='center',size=12,bold=false){
  c.font=(bold?'600 ':'')+size+'px "Segoe UI",Arial,"Microsoft YaHei",sans-serif';
  c.fillStyle=fill;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y);
}
function stroke(color,width=1,dashes=[]){
  c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dashes);c.stroke();c.setLineDash([]);
}
function line(x,y,u,v,color,width=1,dashes=[]){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);stroke(color,width,dashes);
}
function dot(x,y,r,fill,edge=null,width=1,square=false){
  c.beginPath();
  if(square)c.rect(x-r,y-r,2*r,2*r);else c.arc(x,y,r,0,2*Math.PI);
  c.fillStyle=fill;c.fill();if(edge)stroke(edge,width);
}
function arrow(x,y,vx,vy,len,color,weight=1){
  let a=Math.hypot(vx,vy);
  if(a<1e-7)return;
  const r=len/a,ex=x+r*vx,ey=y+r*vy;
  const u=vx/a*len*.30, v=vy/a*len*.30;
  c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.moveTo(ex-u+v*.54,ey-v-u*.54);
  c.lineTo(ex,ey);c.lineTo(ex-u-v*.54,ey-v+u*.54);stroke(color,weight);
}
function bounds(x,y,width,height){
  c.save();c.beginPath();c.rect(x,y,width,height);c.clip();
}
function scale(){
  const rect=canvas.getBoundingClientRect();
  w=rect.width;h=rect.height;
  if(!w||!h)return false;
  const dpi=Math.max(1.7,Math.min(3,window.devicePixelRatio||1));
  const width=Math.round(w*dpi),height=Math.round(h*dpi);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;cache=null}
  c.setTransform(width/w,0,0,height/h,0,0);
  c.clearRect(0,0,w,h);c.lineCap='round';c.lineJoin='round';
  return true;
}
function paintField(){
  const size=Math.min((w-52)/120,(h-38)/80);
  const W=120*size,H=80*size,l=(w-W)/2+9,top=(h-H)/2-8,r=l+W,base=top+H;
  const X=p=>l+(p-20)*size,Y=q=>base-(q-60)*size;
  area={l,top,r,base,X,Y,size};
  const identity=[w,h,pom.b,pom.method].join(':');
  if(identity===cache){c.drawImage(backdrop,0,0,w,h);return}
  // The strongly convex expected loss has one minimum. Locate the
  // nested contours by bisection on rays from its numerical minimizer.
  const center=M.trace([80,100],pom.b,'truth',110).at(-1);
  const rings=[8400,7000,5800,4700,3700,2850,2130,1530,1030,650,360,160,40];
  const rays=Array.from({length:168},(_,i)=>[Math.cos(i*Math.PI/84),Math.sin(i*Math.PI/84)]);
  bounds(l,top,W,H);
  c.fillStyle='#f9f9fd';c.fillRect(l,top,W,H);
  for(const [idx,level] of rings.entries()){
    c.beginPath();
    for(const [dx,dy] of rays){
      let lo=0,hi=145;
      for(let j=0;j<12;j++){
        const z=(lo+hi)/2;
        if(M.stats(center.p+z*dx,center.q+z*dy,pom.b).f-center.f<level)lo=z;else hi=z;
      }
      c.lineTo(X(center.p+lo*dx),Y(center.q+lo*dy));
    }
    c.closePath();c.fillStyle='rgba(83,93,191,'+(.015+.003*idx)+')';c.fill();
    stroke('rgba(90,100,175,'+(.20+.013*idx)+')',.95);
  }
  const nx=w<410?9:12,ny=w<410?6:8,len=Math.min(13,.36*W/nx);
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
    const p=20+120*(i+.5)/nx,q=60+80*(j+.5)/ny;
    const [u,v]=M.gradient(p,q,pom.b,'truth'),[s,d]=M.gradient(p,q,pom.b,pom.method);
    const x=X(p),y=Y(q);
    arrow(x,y,-u,v,len,'rgba(45,53,146,.58)',1.1);
    arrow(x,y,-s,d,len*.83,'rgba(192,76,28,.65)',1.05);
  }
  c.restore();
  const fs=w<385?10.6:12;
  for(let x=20;x<=140;x+=20)label(x,X(x),base+13,grey,'center',fs);
  for(let y=60;y<=140;y+=20)label(y,l-6,Y(y),grey,'right',fs);
  label('p',r+14,base,ink,'center',fs+1,true);label('q',l-2,top-10,ink,'center',fs+1,true);
  backdrop=document.createElement('canvas');backdrop.width=canvas.width;backdrop.height=canvas.height;
  backdrop.getContext('2d').drawImage(canvas,0,0);cache=identity;
}
function paintPath(route,color,square){
  const {X,Y}=area;
  const path=route.slice(0,pom.step+1);
  c.beginPath();path.forEach(pt=>c.lineTo(X(pt.p),Y(pt.q)));
  stroke('#fffdfa',5.2);stroke(color,2.9,square?[6,3]:[]);
  let prev=null;
  path.forEach((pt,i)=>{
    const x=X(pt.p),y=Y(pt.q);
    if(!i||prev&&Math.hypot(x-prev[0],y-prev[1])<8)return;
    dot(x,y,2.2,color,'white',1,square);prev=[x,y];
  });
}
function pomPlot(){
  paintField();
  const {X,Y}=area,a=M.trace(pom.start,pom.b,'truth'),b=M.trace(pom.start,pom.b,pom.method);
  const g=a[pom.step],u=b[pom.step],p=pom.start[0],q=pom.start[1];
  paintPath(a,blue,false);paintPath(b,orange,true);
  dot(X(p),Y(q),5.1,'white',ink,2.2);
  if(pom.step){
    dot(X(u.p),Y(u.q),5.2,orange,'white',1.6,true);
    const same=Math.hypot(X(g.p)-X(u.p),Y(g.q)-Y(u.q))<5;
    dot(X(g.p),Y(g.q),same?3:5.4,blue,'white',1.6);
  }
  if(probe||!pom.step){
    const [px,py]=probe||pom.start, gx=X(px),gy=Y(py);
    const [dx,dy]=M.gradient(px,py,pom.b,'truth'),[cx,cy]=M.gradient(px,py,pom.b,pom.method);
    const len=w<400?23:31;
    dot(gx,gy,3.2,ink,'white',1.3);
    arrow(gx,gy,-dx,dy,len,blue,2.8);arrow(gx,gy,-cx,cy,len*.8,orange,2.5);
  }
  const point=pt=>'('+num(pt.p)+', '+num(pt.q)+')';
  $('#metrics').innerHTML='<span>(p, q)</span><span><b class="blue">● '+point(g)+'</b></span><span><b class="red">■ '+point(u)+'</b></span>';
  if(modal.open)guidePOM(a,b);
}
function guidePOM(a,b){
  const p=pom.step,mini=$('#convergence');
  const best=M.trace([80,100],pom.b,'truth',110).at(-1).f;
  const diff=x=>Math.max(0,x.f-best),limit=Math.ceil(Math.max(1,...a.map(diff),...b.map(diff)));
  const X=i=>43+345*i/M.steps,Y=val=>107-93*val/limit;
  const curve=(d,col,dash)=>'<polyline stroke="'+col+'" fill="none" stroke-dasharray="'+dash+'" stroke-width="2.5" points="'+d.map((v,i)=>X(i)+','+Y(diff(v))).join(' ')+'"/><circle cx="'+X(p)+'" cy="'+Y(diff(d[p]))+'" fill="'+col+'" r="4.2" stroke="white" stroke-width="1.2"/>';
  mini.innerHTML='<svg class="spark" viewBox="0 0 400 132" role="img" aria-label="'+t('Loss gap by iteration','各轮迭代的损失差距')+'">'+
    [0,.5,1].map(r=>'<path d="M43 '+Y(limit*r)+'H388" stroke="#dddfe7"/><text x="37" y="'+(Y(limit*r)+4)+'" text-anchor="end">'+Math.round(limit*r)+'</text>').join('')+
    [0,6,12,18,24].map(i=>'<text x="'+X(i)+'" y="124" text-anchor="middle">'+i+'</text>').join('')+
    '<path stroke="#78819b" stroke-dasharray="3 3" d="M'+X(p)+' 7V107"/>'+curve(a,blue,'none')+curve(b,orange,'5 3')+'</svg>';
  $('#gapNote').textContent=t('Excess expected loss at step ','第 ')+p+t(' relative to the numerical optimum. True GD ',' 步相对于数值最优解的期望损失差距。真实梯度下降为 ')+num(diff(a[p]))+t(', CGD ','，上下文梯度下降为 ')+num(diff(b[p]))+t('.','。');
  const [x,y]=probe||pom.start,s=M.stats(x,y,pom.b),v=M.gradient(x,y,pom.b,pom.method);
  const pair=g=>'('+g.map(num).join(', ')+')';
  $('#probe').innerHTML=entry(t('Decision (p, q)','决策 (p, q)'),pair([x,y]))+
    entry(t('True gradient','真实梯度'),pair(s.truth),'blue')+
    entry(t('Contextual gradient','上下文梯度'),pair(v),'red')+
    entry(t('Distribution effect βpB','分布变化项 βpB'),num(s.shift));
}
function entry(labelText,value,tint=''){
  return '<div><span>'+labelText+'</span><b class="pair '+tint+'">'+value+'</b></div>';
}
function clusterPlot(){
  const d=series[ccw.index],l=24,top=27;
  const W=Math.min(w*.444-10,h-72),base=top+W;
  const X=a=>l+a*W,Y=x=>base-x*W;
  const fs=w<410?10.5:12;
  const L=l+W+(w<410?31:42),R=w-18;
  area={l,top,r:l+W,base,X,Y,size:W};
  c.fillStyle='#f0f2fa';c.fillRect(l,top,W,W);
  for(let i=0;i<=4;i++){
    const a=i/4;
    line(X(a),top,X(a),base,grid,.8);
    line(l,Y(a),l+W,Y(a),grid,.8);
    if(i%2===0){
      label(10+20*a,X(a),base+13,grey,'center',fs);
      label(a,l-5,Y(a),grey,'right',fs);
    }
  }
  label(t('Price × context','价格 × 情境'),l+W/2,10,ink,'center',fs+.8,true);
  bounds(l,top,W,W);
  const small=w<410,rad=Math.max(.52,1.9-.14*ccw.index)*(small?.85:1);
  c.fillStyle='rgba(95,111,152,'+Math.max(.14,.48-.046*ccw.index)+')';
  c.beginPath();
  for(let i=0;i<d.n;i++){
    const o=obs[i],x=X(o.a),y=Y(o.x);c.moveTo(x+rad,y);c.arc(x,y,rad,0,Math.PI*2);
  }
  c.fill();
  const cx=X(ccw.a),cy=Y(ccw.x);
  dot(cx,cy,d.r*W,'#e1e5fdc7',blue,1.5);
  const r=Math.max(.9,Math.min(3.5,1.9*d.r*W/Math.sqrt(d.m)));
  for(const hit of [true,false]){
    for(const i of d.indices){
      const o=obs[i];
      if((o.y<=ccw.q)===hit)dot(X(o.a),Y(o.x),r*(hit?.92:1.18),hit?blue:orange,'#fcfbf7',r>.99?.45:.2,!hit);
    }
  }
  c.restore();
  for(const col of ['white',ink]){
    const a=col==='white'?4:2;
    line(cx-6,cy,cx+6,cy,col,a);line(cx,cy-6,cx,cy+6,col,a);
  }
  const limit=Math.max(.05,Math.ceil(20*Math.max(...series.flatMap(v=>[v.abs,v.rmse])))/20);
  const xx=i=>L+(R-L)*i/8,yy=z=>base-z/limit*W;
  chart={l:L,r:R,top,base};
  label(t('Error (pp)','误差（百分点）'),(L+R)/2,10,ink,'center',fs+.8,true);
  for(const r of [0,.5,1]){
    const val=r*limit;
    label(+((val*100).toFixed(1)),L-5,yy(val),grey,'right',fs);
    line(L,yy(val),R,yy(val),grid);
  }
  for(const [i,lab] of [[0,'64'],[4,'1024'],[8,'16384']])label(lab,xx(i),base+13,grey,'center',fs);
  label(t('● Filled','● 满足'),l+W*.5-5,base+32,blue,'right',fs,true);
  label(t('■ Stockout','■ 缺货'),l+W*.5+5,base+32,orange,'left',fs,true);
  label(t('Sample size N (log₂)','样本量 N（对数轴）'),(L+R)/2,base+32,grey,'center',fs);
  line(xx(ccw.index),top,xx(ccw.index),base,'#66728c',1.25,[3,3]);
  for(const [key,color] of [['rmse',blue],['abs',orange]]){
    c.beginPath();series.forEach((v,i)=>c.lineTo(xx(i),yy(v[key])));
    stroke(color,2.1,key==='abs'?[4,3]:[]);
    series.forEach((v,i)=>dot(xx(i),yy(v[key]),i===ccw.index?4.4:2.3,color,'white',1,key==='abs'));
  }
  const text=(title,value)=>'<span>'+title+' <b>'+value+'</b></span>';
  $('#metrics').innerHTML=text(t('Hits','达标'),d.hits+'/'+d.m)+text(t('Estimate','估计'),pct(d.est))+text(t('True','真实'),pct(d.truth))+text('r',d.r.toFixed(3));
  if(modal.open)guideCCW(d);
}
function guideCCW(d){
  const bar=(name,v,col)=>'<div><span>'+name+'</span><b>'+pct(v)+' '+(v>=.9-1e-12?t('meets target','达标'):t('below target','未达标'))+'</b></div><span class="bar"><i style="width:'+v*100+'%;background:'+col+'"></i></span>';
  $('#decision').innerHTML=bar(t('CCW estimate','CCW 估计'),d.est,blue)+bar(t('True probability','真实概率'),d.truth,ink)+'<p class="smallnote">'+t('Dashed mark at 90% service.','虚线为 90% 的服务目标。')+'</p>';
  const pp=x=>(100*x).toFixed(2)+t(' pp',' 个百分点');
  $('#errorParts').innerHTML=entry(t('Price, context','价格、情境'),'('+(10+20*ccw.a).toFixed(2)+', '+ccw.x.toFixed(3)+')')+
    entry(t('Cluster size / N','簇内样本数 / N'),d.m+' / '+fmt(d.n))+
    entry(t('Conditional bias','条件偏差'),pp(d.bias))+
    entry(t('Standard deviation','标准差'),pp(d.sd))+
    entry(t('Conditional RMSE','条件均方根误差'),pp(d.rmse),'blue')+
    entry(t('Observed absolute error','单次绝对误差'),pp(d.abs),'red');
}
function paint(){
  if(!scale())return;
  if(active())pomPlot();else clusterPlot();
}
function requestPlot(){
  if(!frameRequest)frameRequest=requestAnimationFrame(()=>{frameRequest=0;paint()});
}
function track(input){
  input.style.setProperty('--pos',100*(+input.value-input.min)/(input.max-input.min)+'%');
}
function syncValues(){
  slider.value=pos();param.value=active()?pom.b:ccw.q;
  track(slider);track(param);
  $('#paramVal').textContent=active()?pom.b.toFixed(2):String(ccw.q);
  $('#frameVal').textContent=active()?pos()+' / '+max():fmt(M.sizes[pos()]);
  slider.setAttribute('aria-valuetext',$('#frameVal').textContent);
  if(!run)$('#labInfo').textContent=active()?t('Step ','第 ')+pom.step+t(' of 24. ',' 步。')+$('#metrics').textContent:
    'N = '+series[pos()].n+', '+$('#metrics').textContent;
}
function playIcon(){
  const go=$('#go');
  go.title=run?t('Pause','暂停'):pos()===max()?t('Replay','重新播放'):t('Play','播放');
  go.setAttribute('aria-label',go.title);
  go.innerHTML='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="'+(run?'M4 2h3v14H4zM11 2h3v14h-3z':'M5 2 16 9 5 16Z')+'"/></svg>';
}
function update(){paint();syncValues();playIcon()}
function pause(){clearInterval(run);run=0;playIcon()}
function legend(){
  const gd=active();
  $('#legend').innerHTML='<span><i></i>'+(gd?t('True GD','真实梯度下降'):t('Conditional RMSE','条件均方根误差'))+
    '</span><span><i class="warm"></i>'+(gd?(pom.method==='sample'?t('Contextual GD · kNN','上下文梯度下降 · kNN'):t('Population CGD','上下文梯度下降 · 总体')):t('Absolute error','单次绝对误差'))+'</span>';
}
function options(){
  if(active()){
    $('#options').innerHTML='<span>'+t('Contextual gradient','上下文梯度')+'</span><div class="lab-choices">'+
      ['sample','population'].map((m,i)=>'<button data-method="'+m+'" aria-pressed="'+(pom.method===m)+'">'+(i?t('Population limit','总体极限'):t('kNN sample','近邻估计'))+'</button>').join('')+'</div>';
    for(const choice of $$('[data-method]'))choice.onclick=()=>{
      pause();pom.method=choice.dataset.method;
      for(const btn of $$('[data-method]'))btn.setAttribute('aria-pressed',String(btn===choice));
      legend();update();
    };
  }else{
    $('#options').innerHTML='<span>'+t('Independent demand shocks','独立需求扰动')+'</span><button class="resample">'+t('Resample data','重新抽样')+'</button>';
    $('.resample').onclick=()=>{pause();ccw.seed++;initCluster(true);update()};
  }
}
function setup(){
  pause();probe=null;cache=null;
  const gd=active();
  if(!gd&&!series)initCluster();
  lab.dataset.pane=pane;
  for(const button of $$('[data-lab]'))button.setAttribute('aria-pressed',String(button.dataset.lab===pane));
  legend();
  $('#labTitle').textContent=gd?t('Two descent paths in price and inventory','定价与订货平面上的两条下降路径'):t('Local estimation of service probability','用局部样本估计需求满足概率');
  $('#paramText').textContent=gd?t('Price sensitivity β','价格敏感度 β'):t('Order quantity q','订货量 q');
  $('#frameText').textContent=gd?t('Iteration','迭代步数'):t('Sample size N','样本量 N');
  $('#labHelp').textContent=gd?t('Simulation · Click to set price p and quantity q.','模拟演示 · 点击设置初始价格 p 和订货量 q。'):t('Simulation · Click the left plot to move the query.','模拟演示 · 点击左图移动查询点。');
  canvas.setAttribute('aria-label',gd?t('Price p horizontally, quantity q vertically. Paired arrows show negative gradients on expected loss contours. Use arrows to move the start.','横轴价格 p，纵轴订货量 q。期望损失等高线上的箭头表示负梯度。方向键可移动起点。'):t('Cluster in price and context, and error by sample size. Arrow keys move the query. Blue points meet demand, orange points do not.','价格与情境上的近邻簇及不同样本量的误差。方向键移动查询点。蓝点满足需求，橙点缺货。'));
  $('#pomGuide').hidden=!gd;$('#ccwGuide').hidden=gd;
  slider.max=max();param.min=gd?0:20;param.max=gd?1:120;param.step=gd?.05:1;
  options();update();
}
function setPane(value){
  pane=value;setup();
  const link=new URL(location.href);
  link.searchParams.set('demo',pane);
  if(location.protocol!=='file:')history.replaceState(null,'',link);
  syncLanguage();
}
for(const b of $$('[data-lab]'))b.onclick=()=>setPane(b.dataset.lab);
for(const link of $$('[data-show-lab]'))link.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();setPane(link.dataset.showLab);location.hash='demo';lab.scrollIntoView({block:'center'});canvas.focus({preventScroll:true});
};
$('#go').onclick=()=>{
  if(run){pause();return}
  if(pos()===max())setPos(0);
  run=setInterval(()=>{
    setPos(Math.min(max(),pos()+1));
    if(pos()===max())pause();
    update();
  },active()?250:800);
  update();
};
$('#restart').onclick=()=>{if(active())pom=mkPom();else {ccw=mkCcw();initCluster(true)}setup()};
param.oninput=()=>{pause();if(active())pom.b=+param.value;else {ccw.q=+param.value;calc()}update()};
slider.oninput=()=>{pause();setPos(+slider.value);update()};
let drag='';
function inside(box,x,y){return box&&x>=box.l-2&&x<=box.r+2&&y>=box.top-2&&y<=box.base+2}
function at(e){
  const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];
}
function position(x,y){
  return [M.clip((x-area.l)/area.size,0,active()?120:1),M.clip((area.base-y)/area.size,0,active()?80:1)];
}
function move(x,y){
  const [dx,dy]=position(x,y);
  if(active()){
    pom.start=[dx+20,dy+60];probe=null;
    if(!pom.step)pom.step=M.steps;
  }else if(drag==='curve'){
    ccw.index=Math.round(M.clip((x-chart.l)/(chart.r-chart.l),0,1)*8);
  }else{
    ccw.a=dx;ccw.x=dy;initCluster();
  }
  update();
}
canvas.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary||!area)return;
  const [x,y]=at(e);
  drag=inside(area,x,y)?'field':(!active()&&inside(chart,x,y)?'curve':'');
  if(!drag)return;
  canvas.setPointerCapture(e.pointerId);pause();move(x,y);
};
canvas.onpointermove=e=>{
  if(!area||!e.isPrimary)return;
  const [x,y]=at(e);
  if(drag){move(x,y);return}
  if(!active()||e.pointerType==='touch')return;
  const [dx,dy]=position(x,y);
  probe=inside(area,x,y)?[dx+20,dy+60]:null;requestPlot();
};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{drag=''};
canvas.onpointerleave=()=>{if(probe){probe=null;requestPlot()}};
canvas.onkeydown=e=>{
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
  if(!delta)return;
  e.preventDefault();pause();probe=null;
  let [x,y]=active()?pom.start:[ccw.a,ccw.x];
  const size=(e.shiftKey?5:1)*(active()?1:.01);
  x+=delta[0]*size;y+=delta[1]*size;
  if(active())pom.start=[M.clip(x,20,140),M.clip(y,60,140)];
  else{ccw.a=M.clip(x,0,1);ccw.x=M.clip(y,0,1);initCluster()}
  update();
};
$('#expandLab').onclick=()=>{
  pause();probe=null;$('#labHome').style.height=lab.offsetHeight+'px';
  $('#labMount').append(lab);modal.showModal();modal.scrollTop=0;update();
};
$('#shut').onclick=()=>modal.close();
modal.onclick=e=>{
  if(e.target!==modal)return;
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
};
modal.onclose=()=>{
  pause();probe=null;$('#labHome').append(lab);$('#labHome').style.height='';update();
  $('#expandLab').focus({preventScroll:true});
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
new ResizeObserver(requestPlot).observe(canvas);
setup();
})();
