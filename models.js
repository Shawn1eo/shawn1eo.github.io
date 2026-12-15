/* Synthetic examples, independent of any published data. See README for notation. */
const LabMath = (() => {
  'use strict';
  function uniform(seed) {
    let x=seed>>>0;
    return () => {
      x=(x+0x6D2B79F5)>>>0;
      let t=Math.imul(x^(x>>>15),x|1);
      t^=t+Math.imul(t^(t>>>7),t|61);
      return ((t^(t>>>14))>>>0)/4294967296;
    };
  }
  const clip=(x,a,b)=>Math.min(b,Math.max(a,x));
  // Example 9 in POM, with fixed context, no salvage, and uniform noise.
  const S=t=>t<=0?0:t<4?t*t/8:t-2;
  const dS=t=>clip(t/4,0,1);
  const T=t=>t<=0?0:t<4?t**3/24:t*t/2-2*t+8/3;
  const mu=(p,b)=>100-b*(p-60);
  const count=2048, k=96, eta=.105, steps=24;
  const rng=uniform(20261215);
  const rows=Array.from({length:count},()=>[20+120*rng(),40*rng()-20]).sort((u,v)=>u[0]-v[0]);
  function history(p,q,b) {
    // A nearest-neighbor interval in the sorted price array.
    let lo=0,hi=rows.length-k;
    while(lo<hi) {
      const m=(lo+hi)>>1;
      if (p-rows[m][0]>rows[m+k][0]-p) lo=m+1;
      else hi=m;
    }
    let a=0,h=0;
    for(let i=lo;i<lo+k;i++) {
      const u=q-mu(rows[i][0],b)-rows[i][1];
      a+=S(u); h+=dS(u);
    }
    return [a/k,h/k];
  }
  function stats(p,q,b) {
    const d=q-mu(p,b);
    const a=(T(d+20)-T(d-20))/40,h=(S(d+20)-S(d-20))/40;
    const f=-(p-20)*q+p*a+(p-60)**2+.8*(q-100)**2;
    const gp=-q+a+2*(p-60),gq=20-p+p*h+1.6*(q-100);
    return {f,truth:[gp+b*p*h,gq],population:[gp,gq],shift:b*p*h};
  }
  function gradient(p,q,b,kind) {
    if (kind!=='sample') return stats(p,q,b)[kind];
    const [a,h]=history(p,q,b);
    return [-q+a+2*(p-60),20-p+p*h+1.6*(q-100)];
  }
  function trace(start,b,kind,n=steps) {
    let [p,q]=start, path=[];
    for(let i=0;i<=n;i++){
      const [u,v]=gradient(p,q,b,kind);
      path.push({p,q,f:stats(p,q,b).f,u,v});
      p=clip(p-eta*u,20,140); q=clip(q-eta*v,60,140);
    }
    return path;
  }
  // CCW, two conditioning coordinates (scaled price and market state).
  const sizes=Array.from({length:9},(_,i)=>2**(i+6));
  const mean=(a,x)=>60-40*a+40*x;
  const prob=(m,q)=>clip((q-m+20)/40,0,1);
  const neighbors=n=>Math.ceil(Math.sqrt(n*Math.log(n)));
  function observations(seed){
    const r=uniform(seed);
    return Array.from({length:sizes.at(-1)},()=>{
      const a=r(),x=r(),m=mean(a,x);
      return {a,x,m,y:m+40*r()-20};
    });
  }
  function clusters(obs,a,x){
    const d2=obs.map(o=>(o.a-a)**2+(o.x-x)**2);
    const sorted=Array.from(d2.keys()).sort((i,j)=>d2[i]-d2[j]||i-j);
    return sizes.map(n=>{
      const k=neighbors(n),indices=[];
      let r2=Infinity;
      for(const i of sorted){
        if(i>=n)continue;
        if(d2[i]>r2)break;
        indices.push(i);
        if(indices.length===k)r2=d2[i];
      }
      return {n,indices,r:Math.sqrt(r2)};
    });
  }
  function estimates(obs,groups,a,x,q) {
    const truth=prob(mean(a,x),q);
    return groups.map(group=>{
      let hits=0,total=0,v=0;
      const m=group.indices.length;
      for(const i of group.indices){
        const o=obs[i],pi=prob(o.m,q);
        hits+=Number(o.y<=q);
        total+=pi; v+=pi*(1-pi);
      }
      const est=hits/m,bias=total/m-truth,sd=Math.sqrt(v)/m;
      return {...group,hits,m,truth,est,bias,sd,abs:Math.abs(est-truth),rmse:Math.hypot(bias,sd)};
    });
  }
  return {clip,stats,gradient,trace,steps,eta,count,k,observations,sizes,mean,prob,neighbors,clusters,estimates};
})();
if(typeof module!=='undefined'&&module.exports) module.exports=LabMath;
