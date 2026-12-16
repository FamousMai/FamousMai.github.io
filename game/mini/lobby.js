import { loadScores, levels } from './catalog.js';

const tabs = [...document.querySelectorAll('.categories [data-view]')];
const cards = [...document.querySelectorAll('section > a')];
const minis = cards.filter(a=>a.classList.contains('mini'));
const modes = {all:cards, mini:minis, arcade:cards.filter(a=>!a.classList.contains('mini'))};
const view = () => location.hash === '#mini' ? 'mini' : location.hash === '#arcade' ? 'arcade' : 'all';

function render() {
  const filter=view();
  for(const tab of tabs) {
    tab.setAttribute('aria-pressed',tab.dataset.view===filter);
    tab.querySelector('span').textContent=modes[tab.dataset.view].length;
  }
  for(const card of cards) card.hidden=!modes[filter].includes(card);
}
function progress() {
  let total=0;
  for(const card of minis) {
    const done=loadScores(card.dataset.id).filter(Boolean).length;
    total+=done;
    const badge=card.querySelector('.cleared');
    badge.hidden=done===0;
    badge.textContent=done===levels?'已通关':'通过 '+done+' / '+levels;
    card.querySelector('.play').textContent=!done?'开始游戏':done===levels?'再玩一次':'继续挑战';
  }
  const summary=document.querySelector('.journey');
  summary.hidden=!total;
  summary.textContent='轻挑战已通过 '+total+' / '+(minis.length*levels)+' 关';
}
for (const tab of tabs) tab.addEventListener('click',()=>{
  const filter=tab.dataset.view;
  if(view()!==filter) {
    const url=new URL(location.href);
    url.hash=filter==='all'?'':filter;
    history.replaceState(history.state,'',url);
    render();
  }
  window.scrollTo({top:0,behavior:'instant'});
});
document.querySelector('.shuffle').addEventListener('click',()=>{
  const pool=modes[view()];
  location.assign(pool[Math.floor(Math.random()*pool.length)].href);
});
window.addEventListener('hashchange',render);
window.addEventListener('pageshow',()=>{render();progress();});
window.addEventListener('storage',progress);
render();progress();
