'use strict';
const $ = id => document.getElementById(id);
const key = (card, edition) => card.id + '-' + edition;
const storageKey = 'philosopher-press.v2';
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const cardById = new Map(CARDS.map(c => [c.id, c]));
const owned = (book, c) => (book.counts[key(c, 'plain')] || 0) + (book.counts[key(c, 'gold')] || 0);
function hasPerson(book, c) { return owned(book, c) > 0; }
const chanceOrder = Object.keys(RARITIES);
const giftCode = (c, ed) => 'PH-' + c.no + '-' + EDITIONS[ed].code;

function readState(saved = {}) {
  const n = k => Number.isSafeInteger(saved[k]) && saved[k] >= 0 ? saved[k] : 0;
  const book = {
    draws: n('draws'),
    dry: n('dry'),
    urDry: n('urDry'),
    ssrSeen: saved.ssrSeen === true || (!('ssrSeen' in saved) && n('draws') > n('dry')),
    ink: n('ink'),
    series: 'dream',
    sound: saved.sound !== false,
    counts: {},
    gifts: [],
    seats: []
  };
  for (const c of CARDS) for (const ed of Object.keys(EDITIONS)) {
    const id = key(c, ed), count = saved.counts?.[id];
    if (Number.isSafeInteger(count) && count > 0) book.counts[id] = count;
    if (Array.isArray(saved.gifts) && saved.gifts.includes(id)) book.gifts.push(id);
  }
  book.xp = Number.isSafeInteger(saved.xp) && saved.xp >= 0 ? saved.xp : book.draws;
  book.progress = normalizeProgress(saved.progress);
  if (saved.series === 'enough' && canVisitEnough(book)) book.series = 'enough';
  book.seats = [...new Set(Array.isArray(saved.seats) ? saved.seats : [])]
    .filter(id => cardById.has(id) && hasPerson(book, cardById.get(id))).slice(0, 3);
  const spread = saved.lastSpread;
  book.lastSpread = null;
  if (Array.isArray(spread?.items) && [3, 5].includes(spread.items.length) &&
      spread.items.every(t => t && cardById.has(t.id) && Object.hasOwn(EDITIONS, t.ed) && book.counts[key(cardById.get(t.id), t.ed)])) {
    book.lastSpread = {
      name: typeof spread.name === 'string' ? spread.name.slice(0, 80) : '',
      items: spread.items.map(t => ({id: t.id, ed: t.ed, isNew: t.isNew === true, ink: savedInk(t.ink)}))
    };
  }
  return book;
}

function loadBook() {
  try {
    const current = localStorage.getItem(storageKey);
    if (current) return readState(JSON.parse(current));
    const old = JSON.parse(localStorage.getItem('philosopher-press.v1')) || {};
    return readState(old.activeReader === 'friend' && old.friend ? old.friend : old);
  } catch { return readState(); }
}

let state=loadBook(), current, opening = false, film, mirrorModel, sessionOnly = false;
let spreadView = null, cardReturn = null, afterFilm = null, catalogResize = null;
let selectedStock = 'basic', freshStockId = '';
const summonAudio = createSummonAudio(() => state.sound);

function playRewardCue() {
  summonAudio.activate();
  summonAudio.play('reward');
}

function selectHomeStock(id) {
  selectedStock = id;
  freshStockId = id;
}

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { sessionOnly = true; }
  syncHeader();
}

function syncSoundUi() {
  const btn = $('soundToggle');
  if (!btn) return;
  btn.setAttribute('aria-pressed', String(state.sound));
  btn.setAttribute('aria-label', state.sound ? '声音：已开启（点击静音）' : '声音：已静音（点击开启）');
  const use = btn.querySelector('use');
  if (use) use.setAttribute('href', state.sound ? '#i-sound-on' : '#i-sound-off');
}

function toggleSound() {
  state.sound = !state.sound;
  if (state.sound) {
    summonAudio.activate();
    summonAudio.startBgm();
  } else {
    summonAudio.stopAll();
  }
  save();
}

function homeStock() {
  const {basic, tickets, dailyPacks} = state.progress;
  const dailies = availableThemes(state)
    .filter(group => dailyPacks[group.key])
    .map(group => ({
      id: group.key,
      name: group.name,
      sub: '赠签 · 3张',
      mode: '3 张',
      qty: dailyPacks[group.key],
      art: 'folio',
      shape: 'booklet',
      group
    }));
  return [
    {id: 'basic', name: '常驻镜签', sub: '1 / 5 张', mode: '1 张', qty: basic, art: 'coin', shape: 'bronze'},
    ...dailies,
    {id: 'theme', name: '主题三连', sub: '选册 · 3张', mode: '3 张', qty: tickets.theme, art: 'leaf', shape: 'bamboo'},
    {id: 'folio', name: '珍藏五连', sub: '整辑 · 5张', mode: '5 张', qty: tickets.folio, art: 'spark', shape: 'tablet'}
  ];
}

function syncStock() {
  const stocks = homeStock();
  const chosen = stocks.find(t => t.id === selectedStock) || stocks[0];
  selectedStock = chosen.id;

  const tray = $('stockTray'), active = tray.contains(document.activeElement);
  tray.innerHTML = stocks.map(t => {
    const isFresh = t.id === freshStockId && t.qty > 0;
    return '<button type="button" class="ticket" data-stock="' + escapeCollectionText(t.id) + '" data-shape="' + t.shape + '" data-empty="' + (t.qty === 0) + '"' +
      (isFresh ? ' data-fresh="true"' : '') + ' aria-pressed="' + (t === chosen) + '">' +
      '<span class="ticket-emblem" aria-hidden="true"><svg class="ui-icon"><use href="#i-' + t.art + '"/></svg><b>×' + t.qty + '</b></span>' +
      '<strong class="ticket-name">' + escapeCollectionText(t.name) + '</strong>' +
      '<small class="ticket-sub">' + escapeCollectionText(t.sub) + '</small>' +
      '</button>';
  }).join('');

  const pressedEl = tray.querySelector('[aria-pressed="true"]');
  if (active && pressedEl) pressedEl.focus({preventScroll: true});
  if (freshStockId && pressedEl) {
    pressedEl.scrollIntoView?.({block: 'nearest', inline: 'center'});
  }

  $('mirrorStock').textContent = '×' + chosen.qty;
  $('mirrorStock').classList.toggle('is-empty', chosen.qty === 0);
  $('mirrorMode').textContent = chosen.mode;
  $('mirror').dataset.shape = chosen.shape;
  $('mirror').classList.toggle('is-empty', chosen.qty === 0);

  const basic = chosen.id === 'basic';
  const rewards = balanceReward(state);
  const fiveBtn = $('fiveBtn');
  const hint = $('mirrorHint');

  if (basic) {
    hint.textContent = chosen.qty > 0 ? '轻拨或点镜抽 1 张' : '镜签已用完，可免费补领';
    if (chosen.qty >= 5) {
      fiveBtn.textContent = '五连召唤 · 5 签';
      fiveBtn.className = 'featured';
    } else {
      fiveBtn.textContent = '免费领 15 枚镜签';
      fiveBtn.className = chosen.qty === 0 ? 'featured' : 'secondary-pill';
    }
  } else if (chosen.id === 'theme') {
    hint.textContent = chosen.qty > 0 ? '点镜直抽 3 张，或选分册' : '每升 1 级或 3 拓墨可得';
    if (chosen.qty > 0) {
      fiveBtn.textContent = '选分册抽三位 · 1 签';
      fiveBtn.className = 'featured';
    } else if (rewards.theme > 0) {
      fiveBtn.textContent = '领升级三连签';
      fiveBtn.className = 'featured';
    } else {
      fiveBtn.textContent = bookLevel(state) >= 2 ? '去市场换主题签' : '回常驻镜签升级';
      fiveBtn.className = 'secondary-pill';
    }
  } else if (chosen.id === 'folio') {
    hint.textContent = chosen.qty > 0 ? '轻拨或点镜抽珍藏 5 张' : '逢 5 级或 8 拓墨可得';
    if (chosen.qty > 0) {
      fiveBtn.textContent = '珍藏五连召唤 · 1 签';
      fiveBtn.className = 'featured';
    } else if (rewards.folio > 0) {
      fiveBtn.textContent = '领升级珍藏签';
      fiveBtn.className = 'featured';
    } else {
      fiveBtn.textContent = bookLevel(state) >= 2 ? '去市场换珍藏签' : '回常驻镜签升级';
      fiveBtn.className = 'secondary-pill';
    }
  } else {
    hint.textContent = '轻拨或点镜免费抽 3 张';
    fiveBtn.textContent = '免费抽三位 · 1 签';
    fiveBtn.className = 'featured';
  }

  $('mirror').setAttribute('aria-label', chosen.name + '（余 ' + chosen.qty + '），' + hint.textContent);
  const series = SERIES[state.series], unlocked = canVisitEnough(state);
  $('seriesChoice').textContent = series.label + ' · ' + series.name + (unlocked ? ' ⇄' : '');
  $('seriesChoice').disabled = !unlocked;
  $('seriesChoice').setAttribute('aria-label', unlocked ? '当前' + series.label + series.name + '，点击切换辑数' : series.label + series.name + '（2级解锁第二辑）');
}

function useMirror() {
  const chosen = homeStock().find(t => t.id === selectedStock) || homeStock()[0];
  freshStockId = '';
  if (chosen.id === 'basic') {
    if (chosen.qty === 0) {
      if (refillBasic(state)) { playRewardCue(); save(); }
      return;
    }
    return summon();
  }
  if (!chosen.qty) {
    const rewards = balanceReward(state);
    if ((chosen.id === 'theme' && rewards.theme) || (chosen.id === 'folio' && rewards.folio)) { openChest(); return; }
    if (bookLevel(state) < 2) { selectedStock = 'basic'; syncStock(); return; }
    openProgressHub('shop');
    return;
  }
  if (chosen.group) { openCollectionPack(state, chosen.id, chosen.group); return; }
  openCollectionPack(state, chosen.id);
}

function handlePrimaryBtn() {
  const chosen = homeStock().find(t => t.id === selectedStock) || homeStock()[0];
  freshStockId = '';
  if (chosen.id === 'basic') {
    if (chosen.qty >= 5) { beginDraw(5); return; }
    if (refillBasic(state)) { playRewardCue(); save(); }
    return;
  }
  if (chosen.id === 'theme') {
    if (chosen.qty > 0) { openProgressHub('packs'); return; }
    if (balanceReward(state).theme > 0) { openChest(); return; }
    if (bookLevel(state) < 2) { selectedStock = 'basic'; syncStock(); return; }
    openProgressHub('shop');
    return;
  }
  if (chosen.id === 'folio') {
    if (chosen.qty > 0) { openCollectionPack(state, 'folio'); return; }
    if (balanceReward(state).folio > 0) { openChest(); return; }
    if (bookLevel(state) < 2) { selectedStock = 'basic'; syncStock(); return; }
    openProgressHub('shop');
    return;
  }
  if (chosen.group) openCollectionPack(state, chosen.id, chosen.group);
}

function setMainNav(page) {
  const nav = $('homeNav'), slot = page && page !== 'draw' ? $('sheetNav') : $('navSlot');
  if (nav.parentElement !== slot) slot.append(nav);
  const currentTab = page === 'level' || page === 'packs' || page === 'salon' ? '' : (page || 'draw');
  for (const button of nav.children) {
    if (button.dataset.page === currentTab) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
}

function syncHeader() {
  syncSoundUi();
  if (!state.sound) summonAudio.stopAll();
  const level = bookLevel(state), xp = bookXp(state) % 10, earned = balanceReward(state);
  const ready = earned.theme + earned.folio;
  const daily = level >= 2 && state.progress.day < collectionDay();
  const nextLv = level + 1;

  $('levelCount').textContent = 'Lv.' + level;
  $('homeXp').textContent = xp + '/10';
  $('xpMarks').innerHTML = Array.from({length: 10}, (_, i) => '<i' + (i < xp ? ' class="lit"' : '') + '></i>').join('');
  $('levelBtn').setAttribute('aria-label', level + ' 级，当前经验 ' + xp + '/10，查看等级与奖励');

  $('chestLabel').textContent = ready
    ? '领宝箱 ×' + ready
    : (nextLv % 5 === 0 ? nextLv + '级送珍藏签' : nextLv + '级送三连签');
  $('chestBtn').classList.toggle('ready', !!ready);

  const trophies = readyGoals(state);
  $('trophyBadge').textContent = trophies;
  $('trophyBadge').hidden = !trophies;

  const available = Number(daily) + Number(state.progress.basic < 5);
  $('marketBadge').textContent = available;
  $('marketBadge').hidden = !available;

  $('giftBtn').querySelector('i').hidden = !daily;
  $('drawTotal').textContent = '已召唤 ' + state.draws + ' 张 · 拓墨 ' + state.ink;

  syncStock();
  document.body.dataset.series = state.series;
  mirrorModel?.setArt(state.series);
}

function openChest() {
  const earned = balanceReward(state);
  if (!claimLevelReward(state)) { openProgressHub('level'); return; }
  const targetSku = earned.folio ? 'folio' : 'theme';
  selectHomeStock(targetSku);
  playRewardCue();
  const contents = [
    earned.theme ? '主题三连签 ×' + earned.theme : '',
    earned.folio ? '珍藏五连签 ×' + earned.folio : ''
  ].filter(Boolean).join('　');
  save();

  document.querySelectorAll('.xp-receipt button, .spread-extra').forEach(b => {
    const span = document.createElement('span');
    span.className = 'claimed-inline';
    span.textContent = '已领：' + contents;
    b.replaceWith(span);
  });

  const onSpread = !$('spread').hidden;
  dialog(
    '升至 Lv.' + bookLevel(state),
    '宝箱已开启',
    '<div class="chest-loot"><svg class="ui-icon" aria-hidden="true"><use href="#i-chest"/></svg><p>' + contents + '</p><small>已放入首页签匣并自动选中</small></div>' +
    '<div class="chest-actions"><button id="useLoot" class="primary">立即用新签召唤</button>' +
    (onSpread ? '<button id="staySpread" class="secondary">留在当前结果</button>' : '') + '</div>',
    'packs'
  );
  $('useLoot').onclick = () => {
    if (targetSku === 'folio') { openCollectionPack(state, 'folio'); }
    else { openProgressHub('packs', '已备好升级赠签，选一册即可召唤三位。'); }
  };
  if ($('staySpread')) $('staySpread').onclick = () => $('dialog').close();
}

function reportXp(id, payout, play = false) {
  const el = $(id);
  el.hidden = !payout;
  if (!payout) return;
  const leveled = payout.level > payout.before;
  el.classList.toggle('leveled', leveled);
  const sumNote = Array.isArray(payout.perCard) && payout.perCard.length > 1
    ? '（' + payout.perCard.join('+') + '）'
    : '';
  const rewards = balanceReward(state), hasBox = rewards.theme + rewards.folio > 0;
  el.innerHTML =
    (leveled ? '<i class="xp-seal" aria-hidden="true">升级</i>' : '') +
    '<b>经验 +' + payout.gain + '</b>' +
    (sumNote ? '<small class="xp-sum">' + sumNote + '</small>' : '') +
    '<span>' + (leveled ? 'Lv.' + payout.before + ' → Lv.' + payout.level : 'Lv.' + payout.level + ' · ' + payout.remainder + '/10') + '</span>' +
    (hasBox ? '<button type="button" class="xp-chest-btn">当场领宝箱 ×' + (rewards.theme + rewards.folio) + '</button>' : '');
  if (hasBox) {
    el.querySelector('.xp-chest-btn').onclick = openChest;
  }
  if (leveled && play) summonAudio.play('level');
  if (play && !motion.matches && el.animate) {
    el.animate([{opacity: 0, transform: 'translateY(5px)'}, {opacity: 1, transform: 'none'}], {duration: 300, easing: 'ease-out'});
  }
}

function chooseSeries(id) {
  if (!SERIES[id] || (id === 'enough' && !canVisitEnough(state))) return;
  state.series = id;
  save();
  if (!$('dialog').open) home();
}

function dialog(kicker, title, html, page = '') {
  setMainNav(page);
  catalogResize?.disconnect();
  catalogResize = null;
  $('dlgKicker').textContent = kicker;
  $('dlgTitle').textContent = title;
  $('sheetTools').replaceChildren();
  $('sheetFoot').hidden = true;
  const body = $('dialogBody');
  body.onscroll = null;
  body.innerHTML = html;
  if (!$('dialog').open) $('dialog').showModal();
  body.scrollTop = 0;
}

function screen(id) {
  $('resultXp').hidden = $('spreadXp').hidden = true;
  for (const name of ['home', 'spread', 'result']) $(name).hidden = name !== id;
  window.scrollTo(0, 0);
}

function home() {
  if (opening) return;
  if ($('dialog').open) $('dialog').close();
  screen('home');
  spreadView = null;
  current = null;
  cardReturn = null;
  document.title = '哲人图录 · ' + SERIES[state.series].name;
  mirrorModel?.wake();
}

function setUpMirror() {
  const disc = $('mirror'), air = disc.closest('.mirror-air');
  let start = null, consumed = false, lastTick = 0;

  function reset() {
    start = null;
    disc.classList.remove('dragging');
    disc.style.removeProperty('--angle');
    disc.style.removeProperty('--tilt-x');
    disc.style.removeProperty('--tilt-y');
    disc.style.removeProperty('--charge');
    air?.style.removeProperty('--charge');
    mirrorModel?.wake();
  }

  disc.onpointerdown = e => {
    if (e.button !== 0 || !e.isPrimary || opening) return;
    const rect = disc.getBoundingClientRect();
    start = {
      x: e.clientX,
      y: e.clientY,
      cx: rect.left + rect.width / 2,
      cy: rect.top + rect.height / 2,
      r: rect.width / 2,
      id: e.pointerId,
      travel: Math.max(42, Math.min(74, disc.clientWidth * .24))
    };
    consumed = false;
    lastTick = 0;
    disc.setPointerCapture(e.pointerId);
    disc.classList.add('dragging');
    const nx = Math.max(-1, Math.min(1, (e.clientX - start.cx) / start.r));
    const ny = Math.max(-1, Math.min(1, (e.clientY - start.cy) / start.r));
    disc.style.setProperty('--tilt-x', (-ny * 12).toFixed(2) + 'deg');
    disc.style.setProperty('--tilt-y', (nx * 14).toFixed(2) + 'deg');
    summonAudio.activate();
    if (state.sound) summonAudio.startBgm();
    mirrorModel?.wake();
  };

  disc.onpointermove = e => {
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (Math.abs(dy) > 28 && Math.abs(dy) > Math.abs(dx) * 1.2) { consumed = true; reset(); return; }
    const progress = Math.min(1, Math.hypot(dx, dy * .4) / start.travel);
    const nx = Math.max(-1, Math.min(1, (e.clientX - start.cx) / start.r));
    const ny = Math.max(-1, Math.min(1, (e.clientY - start.cy) / start.r));
    disc.style.setProperty('--angle', (dx * .58).toFixed(2) + 'deg');
    disc.style.setProperty('--tilt-x', (-ny * 13).toFixed(2) + 'deg');
    disc.style.setProperty('--tilt-y', (nx * 16).toFixed(2) + 'deg');
    disc.style.setProperty('--charge', String(progress));
    air?.style.setProperty('--charge', String(progress));
    const tick = Math.floor(progress * 4);
    if (tick > lastTick) { lastTick = tick; summonAudio.play('grip'); }
    if (progress === 1) { consumed = true; reset(); useMirror(); }
  };

  disc.onpointercancel = () => { consumed = true; reset(); };
  disc.onlostpointercapture = () => { if (start) { consumed = true; reset(); } };
  disc.onpointerup = e => {
    if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12) consumed = true;
    reset();
  };
  disc.onclick = e => { if (e.detail === 0 || !consumed) useMirror(); consumed = false; };
}

function showCard(item, back = home, quoteFirst = false, returnLabel = '') {
  current = item;
  cardReturn = back;
  screen('result');
  mountPrint(item.card, item.edition, quoteFirst);
  $('backBtn').textContent = '‹ ' + (returnLabel || '召唤台');
  if (returnLabel) {
    $('again').textContent = returnLabel;
    $('again').onclick = () => { if (!opening) back(); };
  } else if (item.preview) {
    $('again').textContent = '重播演出';
    $('again').onclick = () => reveal(item, back);
  } else {
    $('again').textContent = state.progress.basic > 0 ? '再抽 1 张 · 1 签' : '免费领 15 枚镜签';
    $('again').onclick = () => {
      if (state.progress.basic === 0) {
        if (refillBasic(state)) { playRewardCue(); save(); showCard(item, back, false); }
        return;
      }
      summon();
    };
  }
  $('shareBtn').textContent = item.preview ? '返回召唤台' : '送给朋友';
  $('shareBtn').onclick = () => item.preview ? home() : openPrintShare([item], {kind: 'single'});
  $('resultKicker').textContent = item.headline || '馆藏印本';
  document.title = item.card.name + ' · 哲人图录';
}

function settle() {
  if (!opening) return;
  film?.stop();
  film = null;
  opening = false;
  summonAudio.stopCues();
  $('theatre').hidden = true;
  document.querySelector('.shell').inert = false;
  $('result').classList.remove('in-film');
  $('nextFilm').onclick = null;
  const finish = afterFilm;
  afterFilm = null;
  finish?.();
}

function renderFilmProgress(items, activeIndex, revealedCount) {
  const pos = $('filmPosition');
  const pips = items.map((it, i) => {
    const done = i < revealedCount;
    const cur = i === activeIndex;
    return '<i class="film-pip' + (cur ? ' is-current' : '') + (done ? ' is-done' : '') + '"' +
      (done ? ' data-tier="' + it.card.rarity + '"' : '') + '></i>';
  }).join('');
  pos.innerHTML = '<span class="film-pips" aria-hidden="true">' + pips + '</span><b>' + (activeIndex + 1) + ' / ' + items.length + '</b>';
}

function playFilms(items, targets, finish) {
  const multiple = items.length > 1;
  if (motion.matches && !multiple) { finish(); return; }
  opening = true;
  afterFilm = finish;
  summonAudio.activate();
  if (state.sound) summonAudio.startBgm();
  document.querySelector('.shell').inert = true;
  document.title = '铜镜召唤 · 哲人图录';
  const position = $('filmPosition'), next = $('nextFilm');
  position.hidden = next.hidden = !multiple;
  $('skip').textContent = multiple ? '跳过全部 ›' : '跳过 ›';
  let index = 0;

  function show() {
    const item = items[index], target = targets[index];
    const land = () => target.closest('.spread-entry')?.classList.remove('waiting');
    if (multiple) renderFilmProgress(items, index, index);
    $('skip').hidden = multiple && index === items.length - 1;
    next.firstElementChild.textContent = '点屏揭晓 ›';
    $('filmAnnouncement').textContent = '';
    film = projectMirror({
      card: item.card,
      ink: item.ink,
      isNew: item.isNew,
      target,
      sequence: multiple,
      reduced: motion.matches,
      sound: summonAudio,
      onName: () => {
        if (multiple) renderFilmProgress(items, index, index + 1);
        next.firstElementChild.textContent = index + 1 === items.length ? '查看整组 ›' : '下一位 ›';
        $('filmAnnouncement').textContent = (multiple ? '第 ' + (index + 1) + ' 位，' : '') + item.card.name + '，' + item.card.rarity + (item.ink === 3 ? '，墨花，拓墨加三' : '');
      },
      onLand: land,
      done: () => {
        land();
        index++;
        if (index === items.length) settle(); else show();
      }
    });
  }
  next.onclick = () => film?.advance();
  show();
  (multiple ? next : $('skip')).focus({preventScroll: true});
}

function reveal(item, back = home, payout = null) {
  showCard(item, back);
  $('result').classList.add('in-film');
  playFilms([item], [$('cardMount').querySelector('.art-card')], () => {
    $('result').classList.remove('in-film');
    document.title = item.card.name + ' · 哲人图录';
    $('again').focus({preventScroll: true});
    reportXp('resultXp', payout, true);
  });
}

function gain(c, ed) {
  const id = key(c, ed), isNew = !hasPerson(state, c);
  state.counts[id] = (state.counts[id] || 0) + 1;
  return {card: c, edition: ed, isNew, headline: isNew ? '首次收录' : '重逢印本 · 已藏 ' + owned(state, c) + ' 张'};
}

function displaySpread(view, animate = false) {
  spreadView = view;
  current = null;
  screen('spread');
  document.title = '本次召唤 · 哲人图录';

  const reward = balanceReward(state), canClaim = reward.theme + reward.folio > 0;
  const newCount = view.items.filter(i => i.isNew).length;
  const ink = view.items.reduce((sum, i) => sum + savedInk(i.ink), 0);
  const summary = [
    newCount ? '新收录 ' + newCount + ' 位' : '全部已入册',
    ink ? '拓墨 +' + ink : ''
  ].filter(Boolean).join('　·　');

  const canFive = state.progress.basic >= 5;
  const againLabel = view.preview
    ? '重播五档演出'
    : canFive ? '再抽五连 · 5 签' : '免费补领 15 枚镜签';

  const options = {
    earnedXp: !!view.payout,
    themeName: view.name || (SERIES[state.series].label + ' · ' + SERIES[state.series].name),
    againLabel,
    notice: view.preview ? '五档演出试映 · 不计入图鉴与经验' : summary,
    onBack: home,
    onAgain: view.preview
      ? () => displaySpread(view, true)
      : () => {
        if (state.progress.basic < 5) {
          if (refillBasic(state)) { playRewardCue(); save(); displaySpread(view, false); }
          return;
        }
        beginDraw(5);
      },
    onShare: view.preview ? null : () => openPrintShare(view.items, {kind: 'batch', title: view.name || '五连召唤记录'}),
    onInspect: index => showCard(view.items[index], () => displaySpread(view), true, '返回本组'),
    extraAction: !view.preview && canClaim && !view.payout ? {
      label: '当场领宝箱 ×' + (reward.theme + reward.folio),
      run: openChest
    } : null
  };

  if (!view.preview && CARDS.filter(c => hasPerson(state, c)).length >= 2) {
    options.onSalon = () => openSalon(view.items.map(item => item.card.id));
  }

  const tiles = renderSpread(view.items, options);
  if (!animate) { reportXp('spreadXp', view.payout); return; }
  $('spread').classList.add('dealing');
  tiles.forEach(t => t.classList.add('waiting'));
  playFilms(view.items, tiles.map(t => t.firstElementChild), () => {
    tiles.forEach(t => t.classList.remove('waiting'));
    $('spread').classList.remove('dealing');
    document.title = '本次召唤 · 哲人图录';
    $('spreadAgain').focus({preventScroll: true});
    reportXp('spreadXp', view.payout, true);
  });
}

function beginDraw(count, {cards, themeName = '', guarantee, wholeVolume = true} = {}) {
  if (opening || $('dialog').open || ![1, 3, 5].includes(count)) return false;
  const pool = cards || CARDS.filter(c => c.series === state.series);
  if (!pool.length) return false;
  if (!cards && state.progress.basic < count) {
    openProgressHub('shop', '现有 ' + state.progress.basic + ' 枚常驻镜签，可先免费补领 15 枚。');
    return false;
  }
  if (!cards) state.progress.basic -= count;
  const min = chanceOrder.indexOf(guarantee), results = [];
  summonAudio.stopCues();
  summonAudio.activate();
  if (state.sound) summonAudio.startBgm();
  for (let i = 0; i < count; i++) {
    const last = i === count - 1 && min > 0 && !results.some(r => chanceOrder.indexOf(r.card.rarity) >= min);
    const pick = rollPrint(state, pool, last ? guarantee : 'N', Math.random, wholeVolume);
    const dup = !!state.counts[key(pick.card, pick.edition)], item = gain(pick.card, pick.edition);
    if (dup) {
      item.ink = repeatInk(pick.card.rarity);
      state.ink += item.ink;
      item.headline += item.ink === 3 ? ' · 墨花 · 拓墨 +3' : ' · 拓墨 +1';
    }
    results.push(item);
  }
  const payout = progressAfterDraw(state, results);
  if (count > 1) {
    state.lastSpread = {
      name: themeName,
      items: results.map(r => ({id: r.card.id, ed: r.edition, isNew: r.isNew, ink: r.ink || 0}))
    };
  }
  save();
  if (count === 1) reveal(results[0], home, payout);
  else displaySpread({name: themeName, items: results, payout}, true);
  return true;
}

function summon() { return beginDraw(1); }

function restoreSpread() {
  const rec = state.lastSpread;
  if (!rec) return;
  $('dialog').close();
  displaySpread({
    name: rec.name,
    items: rec.items.map(t => ({card: cardById.get(t.id), edition: t.ed, isNew: t.isNew, ink: t.ink, headline: '上次连抽记录'}))
  });
}

function binder(filter = 'all', volume = 0, search = '', scroll = 0, focusId = '') {
  const count = CARDS.filter(c => hasPerson(state, c)).length;
  dialog('已收录 ' + count + ' / ' + CARDS.length + ' 位', '哲人图鉴', '<div id="catalogGrid"></div>', 'binder');
  $('sheetTools').innerHTML =
    '<div class="catalog-controls"><label class="catalog-search"><span aria-hidden="true"></span><input id="findName" type="search" aria-label="搜中文名、外文名或学派" placeholder="搜姓名、外文名或主题"></label><button id="filterToggle" aria-expanded="' + (filter !== 'all' || volume !== 0) + '" aria-controls="catalogFilters">筛选</button></div>' +
    '<div id="catalogFilters"' + (filter === 'all' && volume === 0 ? ' hidden' : '') + '><select id="filterGrade" aria-label="稀有度"><option value="all">全部稀有度</option>' +
      chanceOrder.map(r => '<option value="' + r + '">' + r + ' · ' + RARITIES[r].label + '</option>').join('') +
    '</select><select id="filterBook" aria-label="辑数"><option value="0">两辑全览</option><option value="1">第一辑 · 问道</option><option value="2">第二辑 · 回声</option></select></div>';

  const field = $('findName'), grade = $('filterGrade'), vol = $('filterBook'), body = $('dialogBody'), foot = $('sheetFoot');
  field.value = search;
  grade.value = filter;
  vol.value = String(volume);

  $('filterToggle').onclick = () => {
    const hide = !$('catalogFilters').hidden;
    $('catalogFilters').hidden = hide;
    $('filterToggle').setAttribute('aria-expanded', String(!hide));
    pageMark();
  };

  const grid = $('catalogGrid');
  let sections = [], total = 0;

  function pageMark() {
    if (!total || !$('dialog').open) return;
    const top = body.getBoundingClientRect().top;
    const atEnd = body.scrollTop + body.clientHeight >= body.scrollHeight - 2;
    const visible = sections.find(el => el.getBoundingClientRect().bottom > top + 2) || sections[sections.length - 1];
    const tiles = visible.querySelector('.catalog-grid'), first = tiles.firstElementChild;
    const cols = getComputedStyle(tiles).gridTemplateColumns.split(' ').length;
    const row = Math.max(0, Math.floor((top - first.getBoundingClientRect().top) / (first.offsetHeight + parseFloat(getComputedStyle(tiles).rowGap))));
    const position = Math.min(total, Number(visible.dataset.start) + row * cols);
    const fits = body.scrollHeight <= body.clientHeight + 2;
    foot.dataset.more = String(!atEnd);
    foot.firstElementChild.textContent = fits ? '当前筛选' : atEnd ? '已到卷末' : body.scrollTop < 2 ? '上滑翻阅 ↑' : visible.querySelector('h3').textContent;
    foot.lastElementChild.textContent = fits ? total + ' 席' : (atEnd ? total : position) + ' / ' + total;
  }

  function tile(c) {
    if (!hasPerson(state, c)) {
      return '<div class="catalog-slot unseen" aria-label="编号 ' + c.no + '，尚未遇见"><small>№ ' + c.no + '</small><i class="closed-seal" aria-hidden="true"></i><span>待遇见</span></div>';
    }
    return '<button type="button" class="catalog-slot owned" data-rarity="' + c.rarity + '" style="' + rankVars(c) + '" data-id="' + c.id + '"><small>' + c.rarity + ' · ' + RARITIES[c.rarity].label + '</small><b>' + escapeCollectionText(c.name) + '</b><span>已藏 ×' + owned(state, c) + '</span></button>';
  }

  function update(resetScroll = true) {
    const q = field.value.trim().toLowerCase();
    const found = CARDS.filter(c =>
      (!Number(vol.value) || c.volume === Number(vol.value)) &&
      ((!q && grade.value === 'all') ||
        (hasPerson(state, c) && (grade.value === 'all' || c.rarity === grade.value) &&
          (!q || (c.name + ' ' + c.latin + ' ' + c.role + ' ' + c.roleZh + ' ' + (c.school || c.theme) + ' ' + c.no).toLowerCase().includes(q))))
    );
    total = 0;
    grid.innerHTML = Object.values(SERIES).map((series, i) => {
      const group = found.filter(c => c.volume === i + 1);
      if (!group.length) return '';
      const start = total + 1;
      total += group.length;
      return '<section class="catalog-volume" data-start="' + start + '"><header><h3>' + series.label + ' · ' + series.name + '</h3><small>' + group.length + ' 席</small></header><div class="catalog-grid">' + group.map(tile).join('') + '</div></section>';
    }).join('') || '<p class="catalog-empty">尚未遇见符合条件的哲人，可回召唤台抽取或到市场定向补齐。</p>';
    sections = [...grid.children].filter(el => el.matches('section'));
    foot.hidden = !total;
    foot.innerHTML = '<span></span><span></span>';
    $('filterToggle').textContent = grade.value === 'all' && vol.value === '0' ? '筛选' : '已筛选';
    if (resetScroll) body.scrollTop = 0;
    pageMark();
  }

  field.oninput = () => update(true);
  grade.onchange = () => update(true);
  vol.onchange = () => update(true);
  update(false);

  const restorePos = () => {
    if (scroll) body.scrollTop = scroll;
    if (focusId) grid.querySelector('[data-id="' + focusId + '"]')?.focus({preventScroll: true});
    pageMark();
  };
  restorePos();
  requestAnimationFrame(restorePos);

  body.onscroll = pageMark;
  if (typeof ResizeObserver !== 'undefined') {
    catalogResize = new ResizeObserver(pageMark);
    catalogResize.observe(body);
  }
  grid.onclick = e => {
    const b = e.target.closest('button[data-id]');
    if (!b) return;
    const c = cardById.get(b.dataset.id), ed = state.counts[key(c, 'gold')] ? 'gold' : 'plain';
    const args = [grade.value, Number(vol.value), field.value, body.scrollTop, c.id];
    $('dialog').close();
    showCard({card: c, edition: ed, headline: '图鉴馆藏 · 已藏 ' + owned(state, c) + ' 张'}, () => { home(); binder(...args); }, false, '返回图鉴');
  };
}

function claimLink(code) {
  if (!/^https?:$/.test(location.protocol) || ['localhost', 'localhost.', '127.0.0.1', '[::1]'].includes(location.hostname)) return '';
  const u = new URL(location.href);
  u.search = ''; u.hash = ''; u.searchParams.set('gift', code);
  return u.href;
}

function findGift(raw) {
  const code = String(raw || '').trim().toUpperCase();
  for (const c of CARDS) for (const ed of Object.keys(EDITIONS)) {
    const legacy = ORIGINAL_IDS.indexOf(c.id);
    if (code === giftCode(c, ed) || (legacy >= 0 && code === (legacy < 3 ? 'MENG' : 'ZU') + '-' + String(legacy + 1).padStart(2, '0') + '-' + EDITIONS[ed].code)) {
      return {card: c, edition: ed};
    }
  }
}

function gifts(code = '') {
  const gift = findGift(code);
  if (!gift) {
    const daily = bookLevel(state) >= 2 && state.progress.day < collectionDay();
    dialog(
      '赠卡与礼包',
      '礼物',
      (daily ? '<button type="button" class="gift-daily" id="todayGift"><span>今日免费三连赠签可领</span><b>去领取 ›</b></button>' : '') +
      '<form class="gift-form"><label for="giftInput">输入朋友分享的赠卡码</label><input id="giftInput" required placeholder="例如 PH-001-G" maxlength="20"><button class="primary">收下赠卡</button><p id="giftStatus" role="status"></p></form>',
      'draw'
    );
    if (daily) $('todayGift').onclick = () => openProgressHub('shop');
    $('dialogBody').querySelector('form').onsubmit = e => {
      e.preventDefault();
      const value = $('giftInput').value;
      if (findGift(value)) gifts(value);
      else $('giftStatus').textContent = '未识别该赠卡码，请核对格式（如 PH-001-G）。';
    };
    return;
  }
  const {card, edition} = gift, id = key(card, edition), taken = state.gifts.includes(id);
  dialog(
    '朋友的赠卡',
    card.name,
    '<div class="gift-nameplate" style="' + rankVars(card) + '">' + card.rarity + ' · ' + RARITIES[card.rarity].label + '　·　' + escapeCollectionText(card.roleZh) + '</div>' +
    '<button id="claim" class="primary">' + (taken ? '查看已收录印本' : '收进图鉴并揭晓') + '</button>',
    'draw'
  );
  $('claim').onclick = () => {
    let item = {card, edition, headline: '已领朋友赠卡'};
    const fresh = !state.gifts.includes(id);
    if (fresh) {
      item = gain(card, edition);
      state.gifts.push(id);
      item.headline = '好友赠卡 · 已入图鉴';
      save();
    }
    $('dialog').close();
    if (fresh) reveal(item); else showCard(item);
  };
}

function preview(rank = 'UR') {
  const card = CARDS.find(c => c.rarity === rank);
  if ($('dialog').open) $('dialog').close();
  reveal({card, edition: 'gold', preview: true, headline: '演出试映 · 不计入图鉴'});
}

function previewGrades() {
  $('dialog').close();
  const items = chanceOrder.map(rank => ({
    card: CARDS.find(c => c.rarity === rank),
    edition: ['SSR', 'UR'].includes(rank) ? 'gold' : 'plain',
    preview: true,
    headline: '演出试映 · 不计入图鉴'
  }));
  displaySpread({name: '五档试映', items, preview: true}, true);
}

function more() {
  dialog(
    '哲人图录',
    '圆桌与记录',
    '<div class="menu-list">' +
      '<button type="button" id="salonBtn"><span>哲人圆桌组队</span><small>对读领拓墨 ›</small></button>' +
      (state.lastSpread ? '<button type="button" id="lastBtn"><span>查看上次连抽</span><small>翻读与分享 ›</small></button>' : '') +
      '<button type="button" id="soundBtn"><span>背景乐与音效</span><small>' + (state.sound ? '已开启' : '已静音') + '</small></button>' +
    '</div>',
    'salon'
  );
  if (sessionOnly) {
    const notice = document.createElement('p');
    notice.textContent = '当前浏览器限制本地存储，进度仅在本次打开期间保留。';
    $('dialogBody').append(notice);
  }
  $('salonBtn').onclick = openSalon;
  if ($('lastBtn')) $('lastBtn').onclick = restoreSpread;
  $('soundBtn').onclick = () => {
    toggleSound();
    $('soundBtn').querySelector('small').textContent = state.sound ? '已开启' : '已静音';
  };
}

$('close').onclick = () => $('dialog').close();
$('dialog').addEventListener('click', e => { if (e.target === $('dialog')) $('dialog').close(); });
$('soundToggle').onclick = toggleSound;
$('fiveBtn').onclick = handlePrimaryBtn;
$('skip').onclick = settle;
$('backBtn').onclick = () => { if (!opening) (cardReturn || home)(); };
$('binderBtn').onclick = () => binder();
$('seriesChoice').onclick = () => {
  if (!canVisitEnough(state)) return;
  chooseSeries(state.series === 'dream' ? 'enough' : 'dream');
};
$('moreBtn').onclick = more;
$('levelBtn').onclick = () => openProgressHub('level');
$('chestBtn').onclick = openChest;
$('drawNav').onclick = () => { home(); $('mirror').focus({preventScroll: true}); };
$('marketBtn').onclick = () => openProgressHub('shop');
$('trophyBtn').onclick = () => openProgressHub('achievements');
$('packsBtn').onclick = () => openProgressHub('packs');
$('giftBtn').onclick = () => gifts();
$('stockTray').onclick = e => {
  const b = e.target.closest('[data-stock]');
  if (b) {
    selectedStock = b.dataset.stock;
    if (freshStockId === selectedStock) freshStockId = '';
    syncStock();
  }
};

const wakeAmbientOnce = () => {
  if (state.sound && !document.hidden) summonAudio.startBgm();
};
document.addEventListener('pointerdown', wakeAmbientOnce, {passive: true});
document.addEventListener('keydown', e => {
  wakeAmbientOnce();
  if (e.key === 'Escape' && opening) settle();
});

$('dialog').addEventListener('close', () => { if (!$('dialog').open) setMainNav('draw'); });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    syncHeader();
    if (state.sound) summonAudio.startBgm();
  }
});
window.addEventListener('storage', e => {
  if (e.key !== storageKey) return;
  if (opening) settle();
  const wasHub = $('collectionHub')?.dataset.tab;
  state = loadBook();
  home();
  syncHeader();
  if (wasHub) openProgressHub(wasHub);
});

summonAudio.preload();
setUpMirror();
syncHeader();
setMainNav('draw');
mirrorModel = mountBronzeMirror($('mirror'), state.series);

const params = new URLSearchParams(location.search), tryRank = params.get('show')?.toUpperCase();
if (['UR', 'SSR'].includes(tryRank)) {
  dialog('铜镜召唤', tryRank + ' 演出试映', '<button id="startPreview" class="primary">播放演出</button>');
  $('startPreview').onclick = () => preview(tryRank);
}
if (params.has('gift') && findGift(params.get('gift'))) gifts(params.get('gift'));
if (tryRank === 'TIERS') {
  dialog('铜镜召唤', '五档逐张试映', '<button id="startPreview" class="primary">播放演出</button>');
  $('startPreview').onclick = previewGrades;
}
if (tryRank === 'MILL') showCard({card: cardById.get('mill'), edition: 'plain', preview: true, headline: '印本试阅 · 不计入图鉴'});
