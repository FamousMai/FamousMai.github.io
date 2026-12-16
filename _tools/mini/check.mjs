import assert from 'node:assert/strict';
import {games,levels} from '../../game/mini/catalog.js';
import {simulate,inputs} from './replays.mjs';
const selected=games.filter(g=>process.argv.length===2||process.argv.slice(2).includes(g.id));
assert.equal(games.length,20);
assert.equal(new Set(games.map(g=>g.id)).size,20);
assert(selected.length);
let wins=0;
for(const {id} of selected) {
  const {default:create}=await import('../../game/'+id+'/play.js');
  const times=[];
  for(let l=0;l<levels;l++) {
    try {
      assert.notEqual(simulate(create,l,[]).done,true,'A level can be beaten without input');
      const events=inputs(id,l);
      assert(events.length>0,'No inputs');
      const result=simulate(create,l,events);
      if(result.done) {
        if(['tea-rush','firefly','night-ferry'].includes(id)){
          for(let n=0;n<20;n++){
            const randomSeed=n*9140731;
            assert(simulate(create,l,inputs(id,l,randomSeed),randomSeed).done,'Seed '+randomSeed);
          }
        }
        wins++;times.push(result.time);
      }
      else console.error(id,l+1,result);
    }catch(e) {console.error(id,l+1,e);}
  }
  console.log(id,times.length+' / '+levels,times.join(' ')+' s');
}
console.log(wins+' / '+selected.length*levels+' stages completed by input replay.');
assert.equal(wins, selected.length*levels);
