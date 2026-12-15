'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const zh=document.documentElement.lang==='zh-CN';
const t=(en,cn)=>zh?cn:en;
const papers=$$('.paper');
if(zh)document.title='刘相廷 Xiangting Liu — 清华大学工业工程系';
function syncLanguage(){
  const u=new URL(location.href);
  if(zh)u.searchParams.delete('lang');else u.searchParams.set('lang','zh');
  $('.lang').href=u.href;
  $('.lang').hreflang=zh?'en':'zh-CN';
}
syncLanguage();
function filter(kind){
  for(const button of $$('.filters button'))button.setAttribute('aria-pressed',button.dataset.filter===kind?'true':'false');
  for(const paper of papers)paper.hidden=kind!=='all' && paper.dataset.kind!==kind;
}
for(const b of $$('.filters button')){
  const kind=b.dataset.filter;
  const count=papers.filter(p=>kind==='all'||p.dataset.kind===kind).length;
  b.insertAdjacentHTML('beforeend','<i>'+count+'</i>');
  b.onclick=()=>{
    filter(kind);
    if(papers.some(p=>'#'+p.id===location.hash&&p.hidden))history.replaceState(null,'','#research');
    syncLanguage();
  };
}
window.addEventListener('hashchange',()=>{
  const p=papers.find(p=>'#'+p.id===location.hash);
  if(p&&p.hidden){filter('all');p.scrollIntoView()}
  syncLanguage();
});
let timer;
function notify(message){clearTimeout(timer);$('#notice').textContent=message;timer=setTimeout(()=>$('#notice').textContent='',2350)}
async function copyText(text){
  try{await navigator.clipboard.writeText(text);notify(t('Copied','已复制'))}
  catch{window.prompt(t('Copy this text','请复制以下内容'),text)}
}
for(const p of papers){
  const cite=p.querySelector('.cite');
  if(cite){
    const bib=p.querySelector('.ref');
    cite.onclick=()=>{bib.hidden=!bib.hidden;cite.setAttribute('aria-expanded',String(!bib.hidden))};
    bib.querySelector('.copyref').onclick=()=>copyText(bib.querySelector('pre').textContent);
  }
  p.querySelector('.copy').onclick=()=>copyText('https://shawn1eo.github.io/'+(zh?'?lang=zh':'')+'#'+p.id);
}
// Illustrative normal demand. The displayed range is for drawing only.
const dx=d=>16+428*d/170;
const dy=(d,m)=>188-152*Math.exp(-0.5*((d-m)/15)**2);
const point=(d,m)=>dx(d).toFixed(2)+' '+dy(d,m).toFixed(2);
function curve(m,l=0,r=170){
  let path='M'+point(l,m);
  for(let u=l+0.65;u<r;u+=0.65)path+='L'+point(u,m);
  return path+'L'+point(r,m);
}
for(let k=0;k<=160;k+=40){
  const x=dx(k);
  $('#grid').insertAdjacentHTML('beforeend','<path d="M'+x+' 29v162" stroke="#dddfe9" stroke-dasharray="2 4"/><text x="'+x+'" y="208" text-anchor="middle">'+k+'</text>');
}
$('#grid').insertAdjacentHTML('beforeend','<path stroke="#959bb2" d="M16 188H444"/>');
for(let p=10;p<=30;p++){
  $('#family').insertAdjacentHTML('beforeend','<path fill="none" stroke="#7276c5" opacity=".42" stroke-width=".95" d="'+curve(160-4*p)+'"/>');
}
const slider=$('#price');
function updatePlot(){
  const price=Number(slider.value),mean=160-4*price,q=mean+15*1.281551565545,x=dx(q),y=dy(q,mean);
  const readout=q.toFixed(1);
  $('#bodyarea').setAttribute('d',curve(mean)+' L444 188H16Z');
  $('#tail').setAttribute('d',curve(mean,q)+' L444 188H'+x+'Z');
  $('#density').setAttribute('d',curve(mean));
  $('#point').innerHTML='<path d="M'+x+' 28V188" stroke="#c85529" stroke-dasharray="4 4" stroke-width="1.45"/><circle cx="'+x+'" cy="'+y+'" r="5.5" fill="#c85529" stroke="#fff" stroke-width="2"/><text class="pt" x="'+x+'" y="19" text-anchor="middle">'+t('Stock ','备货量 ')+readout+'</text>';
  $('#priceval').textContent='$'+price;
  $('#plotdesc').textContent=t('Illustration of demand at price $'+price+'. The 90th percentile is '+readout+'.','单价为 '+price+' 美元时的需求分布示例，第 90 百分位数为 '+readout+'。');
  $('#explain').textContent=t('Mean demand '+mean+'. Service target 90%.','平均需求量为 '+mean+'，目标服务水平为 90%。');
}
slider.oninput=updatePlot;
updatePlot();
document.addEventListener('click',e=>{if(!e.target.closest('details'))$('.result details').open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('.result details').open=false});
