'use strict';
const assetUrl = path => globalThis.PRESS_IMAGES?.[path] || path;
const mirrorArt = series => assetUrl('assets/'+(series==='enough'?'mirror-enough':'mirror')+'.webp');
const SERIES={dream:{number:'01',label:'第一辑',name:'问道'},enough:{number:'02',label:'第二辑',name:'回声'}};
const RARITIES={
  N:{label:'普通',color:'#505b53',fill:'#e7e7dd',weight:54.4},
  R:{label:'稀有',color:'#176758',fill:'#d7e9dc',weight:30},
  SR:{label:'珍稀',color:'#514f94',fill:'#e2dff2',weight:12},
  SSR:{label:'典藏',color:'#815520',fill:'#f3d998',weight:3},
  UR:{label:'超级珍稀',color:'#69407a',fill:'#efe1ed',weight:0.6}
};
const DRAW_WEIGHTS=Object.fromEntries(Object.entries(RARITIES).map(([id,r])=>[id,r.weight]));
const EDITIONS={plain:{label:'原印',code:'P'},gold:{label:'金箔',code:'G'}};
const ORIGINAL_IDS=['zhuangzi','plato','descartes','epicurus','mozi','diogenes'];
const REPORTED_IDS=new Set([
  'socrates','diogenes','protagoras','thales','epictetus',
  'heraclitus','xenophanes','empedocles','democritus','anaximander',
  'dongzhongshu','lujiuyuan','wangyangming'
]);
const themeMembers={
 '心与知识':'plato descartes parmenides protagoras gongsunlong wangbi wangchong chengyi zhuxi lujiuyuan wangyangming nishida vasubandhu aquinas anselm maimonides ghazali bacon locke leibniz berkeley hume kant peirce russell wittgenstein',
 '天地万物':'laozi heraclitus xenophanes empedocles anaxagoras democritus thales anaximander lucretius plotinus dongzhongshu zhangzai wangfuzhi liuyuxi spinoza cavendish bergson',
 '人与城邦':'mozi hanfei sunwu wanganshi huangzongxi guyanwu gongzizhen weiyuan cicero ibnkhaldun machiavelli hobbes rousseau marx engels wollstonecraft bentham mill astell dubois douglass fukuzawa',
 '我是谁？':'zhuangzi sushi nagarjuna dogen montaigne emerson nietzsche',
 '人能自由选择吗？':'diogenes jikang taoyuanming liuzongyuan thoreau schopenhauer kierkegaard hegel james'
};
const priority='zhuangzi plato kongzi aristotle descartes laozi wangyangming kant marx nietzsche hegel nagarjuna mozi socrates spinoza hume wittgenstein mencius mengzi epicurus russell wollstonecraft diogenes seneca sunwu xunzi zhangzai zhuxi rousseau nishida dogen protagoras maimonides ibnkhaldun dubois lucretius augustine leibniz schopenhauer aristotle'.split(' ');
function citationProvenance(card){
  const source=card.quoteSource||card.source||'';
  const version=card.translation||'';
  if(REPORTED_IDS.has(card.id))return {kind:'reported',badge:'具名转述',source,version};
  if(version)return {kind:'translation',badge:'译本',source,version};
  return {kind:'original',badge:'原典',source,version:''};
}
function buildRoster(east,west){
  const profiles=inNode?require('./content/spirits.js').SPIRIT_PROFILES:SPIRIT_PROFILES;
  const all=[...east,...west],byId=new Map(all.map(c=>[c.id,c]));
  const others=[east,west].map(list=>list.filter(c=>!ORIGINAL_IDS.includes(c.id)));
  const mixed=[];for(let i=0;i<Math.max(...others.map(a=>a.length));i++)for(const a of others)if(a[i])mixed.push(a[i].id);
  const ids=[...ORIGINAL_IDS,...mixed],first=new Set([...ORIGINAL_IDS.slice(0,3),...mixed.slice(0,47)]);
  const result=ids.map((id,i)=>{
    const volume=first.has(id)?1:2,theme=Object.keys(themeMembers).find(t=>themeMembers[t].split(' ').includes(id))||'如何生活';
    if(!profiles.has(id))throw Error('缺少英灵配置：'+id);
    const cycle=['我是谁？','人能自由选择吗？'].includes(theme)?'自我与自由':'';
    return {...byId.get(id),...profiles.get(id),id,no:String(i+1).padStart(3,'0'),volume,series:volume===1?'dream':'enough',theme,cycle};
  });
  for(const v of [1,2]){
    const group=result.filter(c=>c.volume===v);
    const rank=c=>{const i=priority.indexOf(c.id);return i<0?1000+Number(c.no):i;};
    group.sort((a,b)=>rank(a)-rank(b)).forEach((c,i)=>{c.rarity=i<5?'SSR':i<15?'SR':i<30?'R':'N';});
  }
  for(const id of ['zhuangzi','nietzsche'])result.find(c=>c.id===id).rarity='UR';
  return result;
}
const inNode=typeof module!=='undefined'&&module.exports;
const CARDS=buildRoster(inNode?require('./content/east.js'):EAST_TEXTS,inNode?require('./content/west.js'):WEST_TEXTS);
function repeatInk(rarity,random=Math.random){
  return (rarity==='N'||rarity==='R') && random()<1/8 ? 3 : 1;
}
function savedInk(value){
  return value===3?3:value===true||value===1?1:0;
}
function rollPrint(book,pool,minimum='N',random=Math.random,wholeVolume=true){
  const grades=Object.keys(RARITIES);
  let eligible=grades.filter(r=>grades.indexOf(r)>=grades.indexOf(minimum)&&pool.some(c=>c.rarity===r));
  if(!eligible.length)throw Error('卡池没有符合条件的人物');
  if(wholeVolume && book.urDry>=159 && eligible.includes('UR'))eligible=['UR'];
  else if(wholeVolume && book.dry>=(book.ssrSeen?39:4) && eligible.includes('SSR'))eligible=eligible.filter(r=>r==='UR'||r==='SSR');
  let pick=random()*eligible.reduce((n,r)=>n+DRAW_WEIGHTS[r],0);
  const tier=eligible.find(r=>(pick-=DRAW_WEIGHTS[r])<0)||eligible.at(-1);
  const people=pool.filter(c=>c.rarity===tier),card=people[Math.floor(random()*people.length)];
  book.draws++;
  if(wholeVolume){
    const premium=tier==='SSR'||tier==='UR';book.dry=premium?0:book.dry+1;
    if(premium)book.ssrSeen=true;
    book.urDry=tier==='UR'?0:book.urDry+1;
  }
  return {card,edition:tier==='SSR'||tier==='UR'?'gold':'plain'};
}
if(inNode)module.exports={cards:CARDS,rarities:RARITIES,editions:EDITIONS,series:SERIES,rollPrint,repeatInk,savedInk,citationProvenance};
