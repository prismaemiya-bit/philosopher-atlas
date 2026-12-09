'use strict';

// These are game roles. Each spirit distributes nine points across the same three traits.
const SPIRIT_TRAITS = ['论证', '洞察', '践行'];
const SPIRIT_ROLES = [
  ['Wayfarer', '行游者', [
    ['153', 'zhuangzi montaigne sushi kierkegaard'],
    ['135', 'diogenes thoreau taoyuanming'],
    ['243', 'emerson lucretius']
  ]],
  ['Reasoner', '推论者', [
    ['531', 'descartes parmenides gongsunlong leibniz anselm'],
    ['522', 'aristotle aquinas spinoza russell bentham'],
    ['432', 'boethius berkeley peirce']
  ]],
  ['Reformer', '变革者', [
    ['324', 'mill rousseau engels'],
    ['315', 'mozi marx wanganshi hanfei'],
    ['225', 'wollstonecraft douglass fukuzawa weiyuan'],
    ['234', 'guyanwu gongzizhen']
  ]],
  ['Challenger', '诘问者', [
    ['441', 'socrates wangchong hume nagarjuna'],
    ['342', 'nietzsche xenophanes jikang'],
    ['423', 'huangzongxi astell daizhen protagoras']
  ]],
  ['Interpreter', '诠释者', [
    ['351', 'wangbi zhangxuecheng wittgenstein'],
    ['432', 'chengyi zhuxi maimonides'],
    ['243', 'liuzongyuan dongzhongshu wangfuzhi']
  ]],
  ['Builder', '建构者', [
    ['441', 'plato kant hegel anaximander'],
    ['432', 'xunzi hobbes democritus vasubandhu'],
    ['252', 'zhangzai zhoudunyi anaxagoras cavendish']
  ]],
  ['Observer', '观察者', [
    ['351', 'heraclitus laozi nishida schopenhauer'],
    ['252', 'thales empedocles bergson pascal plotinus'],
    ['342', 'locke liuyuxi james'],
    ['243', 'bacon ibnkhaldun machiavelli dubois sunwu']
  ]],
  ['Teacher', '传道者', [
    ['234', 'kongzi mengzi epicurus seneca hanyu cicero'],
    ['225', 'wangyangming epictetus marcus dogen shantideva'],
    ['342', 'chenghao lujiuyuan augustine ghazali yangxiong']
  ]]
];

const SPIRIT_PROFILES = new Map();
for (const [role, roleZh, builds] of SPIRIT_ROLES) {
  for (const [points, members] of builds) {
    for (const id of members.split(' ')) {
      if (SPIRIT_PROFILES.has(id)) throw Error('重复的英灵配置：' + id);
      SPIRIT_PROFILES.set(id, {role, roleZh, traits: Array.from(points, Number)});
    }
  }
}
// Use established names when presenting a philosophical affiliation. Other cards
// display their existing catalogue theme. Neither label affects the draw or the points.
const SPIRIT_SCHOOLS = [
  ['功利主义者', 'Utilitarian', 'bentham mill'],
  ['斯多葛派', 'Stoic', 'epictetus seneca marcus'],
  ['实用主义者', 'Pragmatist', 'james peirce'],
  ['犬儒学派', 'Cynic', 'diogenes'],
  ['伊壁鸠鲁学派', 'Epicurean', 'epicurus lucretius'],
  ['墨家', 'Mohist', 'mozi'],
  ['道家', 'Daoist', 'laozi zhuangzi'],
  ['儒家', 'Confucian', 'kongzi mengzi xunzi'],
  ['经验主义者', 'Empiricist', 'locke hume berkeley'],
  ['理性主义者', 'Rationalist', 'spinoza leibniz descartes']
];
for (const [zh, en, members] of SPIRIT_SCHOOLS) {
  for (const id of members.split(' ')) SPIRIT_PROFILES.get(id).school = zh + ' · ' + en;
}
function teamTraits(lineup) {
  return SPIRIT_TRAITS.map((_, index) => lineup.reduce((sum, card) => sum + card.traits[index], 0));
}
function teamStyle(totals) {
  if (Math.max(...totals) - Math.min(...totals) <= 2) return '圆桌派';
  const titles = ['论辩派', '观照派', '行动派'];
  return titles.filter((_, i) => totals[i] === Math.max(...totals)).join(' / ');
}
if (typeof module !== 'undefined') module.exports = {SPIRIT_PROFILES, SPIRIT_TRAITS, teamTraits, teamStyle};
