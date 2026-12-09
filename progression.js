'use strict';

const COLLECTION_TABS = {level: '等级', packs: '特别召唤', achievements: '奖杯', shop: '市场'};
const COLLECTION_PRODUCTS = {
  theme: {name: '主题三连签', price: 3, size: 3, minimum: 'R'},
  folio: {name: '珍藏五连签', price: 8, size: 5, minimum: 'SR'}
};
const COLLECTION_GRADES = ['N', 'R', 'SR', 'SSR', 'UR'];
const MISSING_COST = {N: 6, R: 12, SR: 24, SSR: 60, UR: 160};
const SALON_TOPICS = [
  {id: 'knowledge', question: '我们凭什么说自己知道？', theme: '心与知识', trait: 0},
  {id: 'nature', question: '世界有自己的秩序吗？', theme: '天地万物', trait: 1},
  {id: 'city', question: '谁来决定共同生活的规则？', theme: '人与城邦', trait: 2},
  {id: 'freedom', question: '自由要付出什么代价？', theme: '人能自由选择吗？', trait: 1},
  {id: 'good-life', question: '怎样才算过得好？', theme: '如何生活', trait: 2}
];
const COLLECTION_GOALS = [
  {id: 'first', name: '初次照面', text: '召唤 1 张哲人卡', target: 1, reward: 1, count: s => s.draws},
  {id: 'five', name: '五人小集', text: '收录 5 位不同哲人', target: 5, reward: 2, count: s => s.people},
  {id: 'topics', name: '旁听三席', text: '集齐 3 个不同主题的哲人', target: 3, reward: 2, count: s => s.topics},
  {id: 'pack', name: '初用题签', text: '使用 1 支特别召唤签', target: 1, reward: 3, count: s => s.opened},
  {id: 'volumes', name: '两卷对读', text: '两辑各收录至少 5 位', target: 5, reward: 4, count: s => s.both},
  {id: 'gift', name: '见字如晤', text: '收下 1 张朋友的赠卡', target: 1, reward: 2, count: s => s.gifts},
  {id: 'salons', name: '五席会通', text: '完成全部 5 道圆桌议题', target: 5, reward: 5, count: s => s.salons},
  {id: 'twentyfive', name: '四分之一书架', text: '收录 25 位不同哲人', target: 25, reward: 5, count: s => s.people},
  {id: 'half', name: '半部思想史', text: '收录 50 位不同哲人', target: 50, reward: 8, count: s => s.people},
  {id: 'hundred', name: '百人合卷', text: '收齐两辑全部 100 位哲人', target: 100, reward: 12, count: s => s.people}
];

const naturalCount = n => Number.isSafeInteger(n) && n > 0 ? n : 0;
const collectionLevel = draws => 1 + Math.floor(naturalCount(draws) / 10);
const DRAW_XP = {N: 1, R: 2, SR: 3, SSR: 5, UR: 10};
const BASIC_REFILL = 15;
const bookXp = book => book.xp ?? naturalCount(book.draws);
const bookLevel = book => collectionLevel(bookXp(book));

function readyGoals(book) {
  const stats = collectionStats(book);
  return COLLECTION_GOALS.filter(goal => !book.progress.claimed.includes(goal.id) && goal.count(stats) >= goal.target).length;
}

function refillBasic(book) {
  if (book.progress.basic >= 5) return false;
  book.progress.basic += BASIC_REFILL;
  return true;
}

const packSelection = new WeakMap();
const cycleSelection = new WeakMap();

function normalizeProgress(saved) {
  const source = saved && typeof saved === 'object' ? saved : {};
  const dailyPacks = {};
  for (const group of collectionThemes()) {
    const n = naturalCount(source.dailyPacks?.[group.key]);
    if (n) dailyPacks[group.key] = n;
  }
  return {
    basic: Number.isSafeInteger(source.basic) && source.basic >= 0 ? source.basic : BASIC_REFILL,
    claimedLevel: Math.max(1, naturalCount(source.claimedLevel)),
    claimed: COLLECTION_GOALS.filter(goal => Array.isArray(source.claimed) && source.claimed.includes(goal.id)).map(goal => goal.id),
    day: Number.isSafeInteger(source.day) ? source.day : -1,
    salons: SALON_TOPICS.filter(t => Array.isArray(source.salons) && source.salons.includes(t.id)).map(t => t.id),
    tickets: {
      theme: naturalCount(source.tickets?.theme) + naturalCount(source.dailyPacks?.['1|自我与自由']) + naturalCount(source.dailyPacks?.['2|自我与自由']),
      folio: naturalCount(source.tickets?.folio)
    },
    opened: naturalCount(source.opened),
    dailyPacks
  };
}

function canVisitEnough(book) {
  if (bookLevel(book) >= 2) return true;
  const legacyFirst = ['zhuangzi', 'plato', 'descartes'];
  const legacySecond = ['epicurus', 'mozi', 'diogenes'];
  const ownsId = id => book.counts?.[id + '-plain'] > 0 || book.counts?.[id + '-gold'] > 0;
  return legacyFirst.every(ownsId) || legacySecond.some(ownsId) ||
    CARDS.some(card => card.volume === 2 && ownsId(card.id));
}

function progressAfterDraw(book, results) {
  const previous = book.xp ?? Math.max(0, book.draws - results.length);
  const perCard = results.map(item => DRAW_XP[item.card?.rarity] ?? 1);
  const gained = perCard.reduce((sum, n) => sum + n, 0);
  book.xp = previous + gained;
  return {gain: gained, perCard, before: collectionLevel(previous), level: bookLevel(book), remainder: book.xp % 10};
}

function collectionThemes() {
  const themes = new Map();
  for (const card of CARDS) {
    if (!card.theme || ![1, 2].includes(card.volume)) continue;
    const key = card.volume + '|' + card.theme;
    if (!themes.has(key)) themes.set(key, {key, volume: card.volume, name: card.theme, cycle: card.cycle, cards: []});
    themes.get(key).cards.push(card);
  }
  return Array.from(themes.values());
}

function collectionStats(book) {
  const owned = CARDS.filter(card => hasPerson(book, card));
  const first = owned.filter(card => card.volume === 1).length;
  return {
    draws: book.draws,
    people: owned.length,
    topics: new Set(owned.map(card => card.theme).filter(Boolean)).size,
    both: Math.min(first, owned.length - first),
    gifts: book.gifts.length,
    opened: book.progress.opened,
    salons: book.progress.salons.length
  };
}

function balanceReward(book) {
  const level = bookLevel(book), previous = book.progress.claimedLevel;
  if (level <= previous) return {theme: 0, folio: 0};
  const folio = Math.floor(level / 5) - Math.floor(previous / 5);
  return {theme: level - previous - folio, folio};
}

function claimLevelReward(book) {
  const reward = balanceReward(book);
  if (!reward.theme && !reward.folio) return false;
  book.progress.tickets.theme += reward.theme;
  book.progress.tickets.folio += reward.folio;
  book.progress.claimedLevel = bookLevel(book);
  return true;
}

function collectionDay(now = new Date()) {
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
}

function salonFit(topic, lineup) {
  const score = lineup.reduce((sum, card) => sum + card.traits[topic.trait], 0);
  const fitsTheme = lineup.some(card => card.theme === topic.theme);
  const target = 3 * lineup.length;
  return {score, target, fitsTheme, ready: lineup.length >= 2 && lineup.length <= 3 && fitsTheme && score >= target};
}

function finishSalon(book, topicId, ids) {
  const topic = SALON_TOPICS.find(t => t.id === topicId);
  if (!topic || !Array.isArray(ids) || ids.length < 2 || ids.length > 3 || new Set(ids).size !== ids.length) return false;
  const lineup = ids.map(id => CARDS.find(c => c.id === id));
  if (lineup.some(c => !c || !hasPerson(book, c)) || !salonFit(topic, lineup).ready || book.progress.salons.includes(topicId)) return false;
  book.progress.salons.push(topicId);
  book.ink += 3;
  return true;
}

function availableThemes(book) {
  return collectionThemes().filter(group => group.volume === 1 || canVisitEnough(book));
}

function dailyTheme(book, day = collectionDay()) {
  const themes = availableThemes(book);
  return themes[day % themes.length];
}

function packMinimum(cards, minimum) {
  return cards.some(c => c.rarity === 'SR' || (minimum === 'R' && c.rarity === 'R')) ? minimum : undefined;
}

function escapeCollectionText(text) {
  return String(text).replace(/[&<>"']/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch]));
}

function hubButton(action, label, disabled = false, value = '', primary = false) {
  return '<button type="button" class="collection-action' + (primary && !disabled ? ' is-ready' : '') + '" data-action="' + action + '" data-value="' + escapeCollectionText(value) + '"' + (disabled ? ' disabled' : '') + '>' + escapeCollectionText(label) + '</button>';
}

function hubRow(title, detail, button) {
  return '<div class="collection-row"><div><strong>' + escapeCollectionText(title) + '</strong><p>' + escapeCollectionText(detail) + '</p></div>' + button + '</div>';
}

function nextMilestoneText(level) {
  const next = level + 1;
  if (next === 2) return '升至 Lv.2 送主题三连签，并开启第二辑与市场';
  if (next % 5 === 0) return '升至 Lv.' + next + ' 送珍藏五连签';
  return '升至 Lv.' + next + ' 送主题三连签（逢 5 级送珍藏五连签）';
}

function levelPanel(book) {
  const level = bookLevel(book), reward = balanceReward(book);
  const gifts = Object.entries(reward).filter(([, n]) => n).map(([sku, n]) => COLLECTION_PRODUCTS[sku].name + ' ×' + n).join('、');
  const count = bookXp(book) % 10;
  const series = Object.entries(SERIES).map(([id, s]) => hubRow(
    s.label + ' · ' + s.name,
    id === 'enough' && !canVisitEnough(book)
      ? '升至 Lv.2 开启本辑 50 位哲人。'
      : '已收录 ' + CARDS.filter(c => c.volume === (id === 'dream' ? 1 : 2) && hasPerson(book, c)).length + ' / 50 位',
    hubButton('series', id === book.series ? '当前所在辑' : (id === 'enough' && !canVisitEnough(book) ? 'Lv.2 开启' : '切换至此辑'), id === book.series || id === 'enough' && !canVisitEnough(book), id)
  )).join('');
  const marks = Array.from({length: 10}, (_, i) => '<i class="' + (i < count ? 'inked' : '') + '" style="--angle:' + i * 36 + 'deg"></i>').join('');
  return '<div class="collection-level"><span class="level-seal" aria-label="' + level + ' 级"><span aria-hidden="true">' + marks + '</span><strong>' + level + '</strong></span><div><small>下一奖励 · Lv.' + (level + 1) + '</small><b>再得 ' + (10 - count) + ' 点经验升级</b></div></div>' +
    hubRow('升级宝箱', gifts || nextMilestoneText(level), hubButton('level', gifts ? '领升级赠签' : '去抽卡攒经验', !gifts, '', !!gifts)) + series;
}

function shopPanel(book) {
  const canRefill = book.progress.basic < 5;
  let html = hubRow(
    '常驻镜签',
    '当前持有 ' + book.progress.basic + ' 枚 · 少于 5 枚时可免费补领 15 枚',
    hubButton('refill', canRefill ? '免费领 ' + BASIC_REFILL + ' 枚' : '余量充足', !canRefill, '', canRefill)
  );
  if (bookLevel(book) < 2) {
    return html + '<p class="collection-empty">再得 ' + (10 - bookXp(book)) + ' 点经验升至 Lv.2，即可开启每日免费赠签与拓墨换签。</p>' + hubButton('home', '回召唤台抽卡', false, '', true);
  }
  const offer = dailyTheme(book), taken = book.progress.day >= collectionDay();
  if (offer) {
    html += hubRow(
      '今日赠签 · ' + offer.name,
      '第' + (offer.volume === 1 ? '一' : '二') + '辑免费三连签 · 每日零点换新',
      hubButton('daily', taken ? '今日已领' : '免费领赠签', taken, offer.key, !taken)
    );
  }
  for (const [sku, product] of Object.entries(COLLECTION_PRODUCTS)) {
    const enough = book.ink >= product.price;
    html += hubRow(
      product.name,
      sku === 'theme' ? '自选一辑与主题分册，连抽 3 位同题哲人。' : '自选一辑，一次连抽 5 位哲人。',
      hubButton('buy', enough ? '花 ' + product.price + ' 拓墨换' : '差 ' + (product.price - book.ink) + ' 拓墨', !enough, sku, enough)
    );
  }
  const grades = COLLECTION_GRADES.filter(r => missingByGrade(book, r).length);
  if (grades.length) {
    html += '<details class="collection-odds missing-order"><summary>指定档次补齐未遇哲人</summary><label class="collection-select">选择档次<select data-select="missing"><option value="">选择一档</option>' +
      grades.map(r => '<option value="' + r + '">' + r + ' · ' + MISSING_COST[r] + ' 拓墨</option>').join('') +
      '</select></label>' + hubButton('missing', '选档后兑换', true) + '</details>';
  }
  return html + '<p class="collection-foot">抽到重复卡、领奖杯或首通圆桌议题可获拓墨；换得的签立即放入签匣。</p>';
}

function missingByGrade(book, grade) {
  return CARDS.filter(c => c.rarity === grade && !hasPerson(book, c) && (c.volume === 1 || canVisitEnough(book)));
}

function redeemMissing(book, grade) {
  if (!Object.hasOwn(MISSING_COST, grade) || bookLevel(book) < 2 || book.ink < MISSING_COST[grade]) return null;
  const eligible = missingByGrade(book, grade);
  if (!eligible.length) return null;
  const card = eligible[Math.floor(Math.random() * eligible.length)];
  const price = MISSING_COST[card.rarity];
  const edition = ['SSR', 'UR'].includes(card.rarity) ? 'gold' : 'plain';
  book.ink -= price;
  book.counts[card.id + '-' + edition] = 1;
  return {card, edition, isNew: true, headline: '拓墨补齐 · 花费 ' + price + ' 拓墨'};
}

function packsPanel(book) {
  const progress = book.progress, choices = availableThemes(book);
  const volume = book.series === 'enough' ? 2 : 1, local = choices.filter(group => group.volume === volume);
  const themes = local.filter(g => !g.cycle);
  const cycle = local.filter(g => g.cycle).sort((a, b) => Number(b.name === '我是谁？') - Number(a.name === '我是谁？'));
  const chosen = themes.find(g => g.key === packSelection.get(book)) || themes[0];
  const issue = cycle.find(g => g.key === cycleSelection.get(book)) || cycle[0];
  const cards = CARDS.filter(card => card.volume === volume);
  const options = Object.entries(SERIES).map(([id, s]) =>
    '<option value="' + id + '"' + (id === book.series ? ' selected' : '') + (id === 'enough' && !canVisitEnough(book) ? ' disabled' : '') + '>' + escapeCollectionText(s.label + ' · ' + s.name) + '</option>'
  ).join('');
  const rewards = balanceReward(book);

  function ticketAction(sku, label, action, value) {
    if (progress.tickets[sku]) return hubButton(action, label, false, value, true);
    if (rewards[sku]) return hubButton('level', '领升级赠签', false, '', true);
    return bookLevel(book) >= 2 ? hubButton('tab', '去市场换签', false, 'shop') : hubButton('home', '去抽卡升级');
  }

  let html = '';
  const daily = choices.filter(group => progress.dailyPacks[group.key]);
  for (const group of daily) {
    html += hubRow(
      '今日赠签 · ' + group.name,
      '第' + (group.volume === 1 ? '一' : '二') + '辑 · 持有 ' + progress.dailyPacks[group.key] + ' 支',
      hubButton('dailyOpen', '抽三位', false, group.key, true)
    );
  }

  html += '<label class="collection-select">当前辑卷<select data-select="volume">' + options + '</select></label>';
  if (issue) {
    const editions = cycle.map((g, i) =>
      '<button type="button" data-action="issue" data-value="' + escapeCollectionText(g.key) + '" aria-pressed="' + (g.key === issue.key) + '"><small>' + (i ? '下册' : '上册') + '</small>' + escapeCollectionText(g.name) + '</button>'
    ).join('');
    const open = ticketAction('theme', '抽此册三位', 'cycleDraw', issue.key);
    html += '<section class="anthology"><small>系列卡包 · 含上下两册</small><h3>自我与自由</h3><div class="cycle-issues" role="group" aria-label="选择分册">' + editions + '</div><div class="cycle-draw"><span>' + (progress.tickets.theme ? '耗 1 支主题签 · 现存 ' + progress.tickets.theme + ' 支' : '暂无主题三连签') + '</span>' + open + '</div></section>';
  }
  if (chosen) {
    const themeOpts = themes.map(g => '<option value="' + escapeCollectionText(g.key) + '"' + (g.key === chosen.key ? ' selected' : '') + '>' + escapeCollectionText(g.name) + '</option>').join('');
    html += '<label class="collection-select">常设分册<select data-select="theme">' + themeOpts + '</select></label>' +
      hubRow('主题三连签', '持有 ' + progress.tickets.theme + ' 支 · 连抽所选分册三位', ticketAction('theme', '抽三位', 'open', 'theme'));
  }
  if (cards.length) {
    html += hubRow('珍藏五连签', '持有 ' + progress.tickets.folio + ' 支 · ' + SERIES[book.series].name + '整辑五连', ticketAction('folio', '抽五位', 'open', 'folio'));
  }
  return html;
}

function achievementsPanel(book) {
  const stats = collectionStats(book), claims = book.progress.claimed;
  const goals = COLLECTION_GOALS.map(goal => {
    const count = Math.min(goal.target, goal.count(stats)), taken = claims.includes(goal.id), ready = count === goal.target && !taken;
    return {goal, count, taken, ready};
  });
  goals.sort((a, b) => Number(b.ready) - Number(a.ready) || Number(a.taken) - Number(b.taken));
  return '<p class="collection-foot">已达成并领取 ' + claims.length + ' / ' + goals.length + ' 座奖杯</p>' + goals.map(({goal, count, taken, ready}) =>
    hubRow(
      goal.name,
      goal.text + '（' + count + '/' + goal.target + '）',
      hubButton('goal', taken ? '已领' : ready ? '领 ' + goal.reward + ' 拓墨' : '还差 ' + (goal.target - count), !ready, goal.id, ready)
    )
  ).join('');
}

function openCollectionPack(book, stockKey, fixedGroup, useThemeTicket = false) {
  const product = COLLECTION_PRODUCTS[fixedGroup ? 'theme' : stockKey];
  const inventory = fixedGroup && !useThemeTicket ? book.progress.dailyPacks : book.progress.tickets;
  if (!product || !inventory[stockKey]) return false;
  const volume = book.series === 'enough' ? 2 : 1, groups = availableThemes(book);
  const group = fixedGroup || groups.find(g => g.volume === volume && g.key === packSelection.get(book)) || groups.find(g => g.volume === volume && !g.cycle);
  const cards = product === COLLECTION_PRODUCTS.folio ? CARDS.filter(card => card.volume === volume) : group?.cards;
  if (!cards?.length) return false;
  const label = product === COLLECTION_PRODUCTS.folio
    ? SERIES[book.series].name + ' · 珍藏五连签'
    : (group.cycle ? group.cycle + ' · ' : '') + group.name + ' · 三连';
  const wholeVolume = product === COLLECTION_PRODUCTS.folio;
  const guarantee = packMinimum(cards, product.minimum);
  inventory[stockKey]--;
  book.progress.opened++;
  $('dialog').close();
  if (beginDraw(product.size, {cards, themeName: label, guarantee, wholeVolume})) return true;
  inventory[stockKey]++;
  book.progress.opened--;
  return false;
}

function openProgressHub(tab = 'level', notice = '') {
  if (!Object.hasOwn(COLLECTION_TABS, tab)) tab = 'level';
  const book = state, progress = book.progress;
  const render = {level: levelPanel, shop: shopPanel, packs: packsPanel, achievements: achievementsPanel};
  const ownedPacks = progress.tickets.theme + progress.tickets.folio + Object.values(progress.dailyPacks).reduce((a, b) => a + b, 0);
  const tabsHtml = '<nav class="collection-tabs" aria-label="栏目切换">' +
    Object.entries(COLLECTION_TABS).map(([id, label]) =>
      '<button type="button" data-action="tab" data-value="' + id + '" aria-pressed="' + (id === tab) + '">' + label + '</button>'
    ).join('') + '</nav>';

  dialog(
    'Lv.' + bookLevel(book) + '　·　拓墨 ' + book.ink + '　·　特别签 ' + ownedPacks,
    COLLECTION_TABS[tab],
    '<div id="collectionHub" data-tab="' + tab + '">' +
      tabsHtml +
      (notice ? '<p class="collection-notice" role="status">' + escapeCollectionText(notice) + '</p>' : '') +
      '<section aria-label="' + COLLECTION_TABS[tab] + '">' + render[tab](book) + '</section>' +
    '</div>',
    tab
  );

  const hub = $('collectionHub');
  hub.onchange = e => {
    if (book !== state || !hub.isConnected) return;
    const field = e.target;
    if (field.dataset.select === 'missing') {
      const grade = field.value, price = MISSING_COST[grade], button = hub.querySelector('[data-action="missing"]');
      button.dataset.value = grade;
      button.disabled = !price || book.ink < price;
      button.classList.toggle('is-ready', !button.disabled);
      button.textContent = price ? (button.disabled ? '差 ' + (price - book.ink) + ' 拓墨' : '花 ' + price + ' 拓墨补齐') : '选档后兑换';
      return;
    }
    if (field.dataset.select === 'volume') {
      if (!Object.hasOwn(SERIES, field.value) || field.value === 'enough' && !canVisitEnough(book)) return;
      chooseSeries(field.value);
    } else if (field.dataset.select === 'theme') packSelection.set(book, field.value);
    else return;
    openProgressHub('packs');
  };

  hub.onclick = e => {
    const button = e.target.closest('button[data-action]');
    if (!button || button.disabled || !hub.isConnected || book !== state) return;
    const {action, value} = button.dataset;
    if (action === 'tab') { openProgressHub(value); return; }
    if (action === 'series') { chooseSeries(value); return; }
    if (action === 'issue' || action === 'cycleDraw') {
      const group = availableThemes(book).find(g => g.cycle && g.volume === (book.series === 'enough' ? 2 : 1) && g.key === value);
      if (!group) return;
      if (action === 'cycleDraw') { openCollectionPack(book, 'theme', group, true); return; }
      cycleSelection.set(book, group.key);
      openProgressHub('packs');
      $('collectionHub').querySelector('.cycle-issues [aria-pressed="true"]')?.focus({preventScroll: true});
      return;
    }
    if (action === 'home') { $('dialog').close(); home(); return; }
    if (action === 'missing') {
      const item = redeemMissing(book, value);
      if (!item) { openProgressHub('shop'); return; }
      save();
      $('dialog').close();
      reveal(item, () => { home(); openProgressHub('shop'); });
      return;
    }

    let message = '';
    if (action === 'refill') {
      if (!refillBasic(book)) return;
      if (typeof selectHomeStock === 'function') selectHomeStock('basic');
      if (typeof playRewardCue === 'function') playRewardCue();
      save();
      home();
      return;
    } else if (action === 'level') {
      const pending = balanceReward(book);
      if (!claimLevelReward(book)) return;
      if (typeof selectHomeStock === 'function') selectHomeStock(pending.folio ? 'folio' : 'theme');
      if (typeof playRewardCue === 'function') playRewardCue();
      message = '已领升级赠签，可直接抽取。';
      tab = 'packs';
    } else if (action === 'daily') {
      const day = collectionDay(), offer = dailyTheme(book, day);
      if (bookLevel(book) < 2 || progress.day >= day || !offer) return;
      if (offer.key !== value) { openProgressHub('shop', '今日赠签已刷新。'); return; }
      progress.day = day;
      progress.dailyPacks[value] = (progress.dailyPacks[value] || 0) + 1;
      if (typeof selectHomeStock === 'function') selectHomeStock(value);
      if (typeof playRewardCue === 'function') playRewardCue();
      message = '已领「' + offer.name + '」三连赠签，在上方即可开抽。';
      tab = 'packs';
    } else if (action === 'buy') {
      const product = COLLECTION_PRODUCTS[value];
      if (bookLevel(book) < 2 || !product || book.ink < product.price) return;
      book.ink -= product.price;
      progress.tickets[value]++;
      if (typeof selectHomeStock === 'function') selectHomeStock(value);
      if (typeof playRewardCue === 'function') playRewardCue();
      message = '已换得「' + product.name + '」，花费 ' + product.price + ' 拓墨。';
      tab = 'packs';
    } else if (action === 'goal') {
      const goal = COLLECTION_GOALS.find(g => g.id === value);
      if (!goal || progress.claimed.includes(value) || goal.count(collectionStats(book)) < goal.target) return;
      progress.claimed.push(value);
      book.ink += goal.reward;
      if (typeof playRewardCue === 'function') playRewardCue();
      message = '已领奖杯「' + goal.name + '」，拓墨 +' + goal.reward + '。';
    } else if (action === 'open' || action === 'dailyOpen') {
      const group = action === 'dailyOpen' ? availableThemes(book).find(g => g.key === value) : null;
      if (action === 'dailyOpen' && !group) return;
      if (!openCollectionPack(book, value, group)) openProgressHub('packs', '召唤未开始，召唤签仍在库存中。');
      return;
    } else return;

    save();
    openProgressHub(tab, message);
  };
}
