'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const zh=document.documentElement.lang==='zh-CN';
const t=(en,cn)=>zh?cn:en;
const papers=$$('.paper');
const paperGroups=$$('.paper-group');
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
  for(const group of paperGroups)group.hidden=!group.querySelector('.paper:not([hidden])');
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
