'use strict';

function renderSpread(items, {
  themeName = '', onInspect, onAgain, onShare, onBack, onSalon,
  notice = '', earnedXp = false, extraAction, againLabel = '再抽五连 · 5 签'
} = {}) {
  const section = $('spread');
  const grid = $('spreadGrid');
  const again = $('spreadAgain');
  const share = $('spreadShare');
  const status = $('spreadStatus');
  const count = items.length;
  const countText = ({3: '三', 5: '五'})[count] || String(count);
  const newCount = new Set(items.filter(item => item.isNew).map(item => item.card.id)).size;

  const xpList = items.map(it => DRAW_XP[it.card.rarity] ?? 1);
  const maxXp = Math.max(...xpList), minXp = Math.min(...xpList);

  $('spreadVolume').textContent = themeName;
  $('spreadTitle').textContent = countText + '连结果';
  again.textContent = againLabel;
  status.textContent = notice || (newCount ? '本组新收录 ' + newCount + ' 位' : '本组共 ' + count + ' 张');
  grid.dataset.count = String(count);
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-labelledby', 'spreadTitle');
  section.querySelector('.spread-extra')?.remove();

  const tiles = items.map(({card, isNew, ink}, index) => {
    const grade = RARITIES[card.rarity];
    const cardXp = xpList[index];
    const topContributor = earnedXp && cardXp === maxXp && (maxXp > minXp || maxXp >= 3);

    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'spread-entry' + (topContributor ? ' is-top-xp' : '');
    tile.dataset.rarity = card.rarity;
    if (ink) tile.classList.add('repeat');
    tile.style.setProperty('--spread-ink', grade.color);
    tile.style.setProperty('--spread-tint', grade.fill);
    tile.setAttribute('aria-label', [
      card.name,
      card.rarity + ' ' + grade.label,
      earnedXp ? '经验加 ' + cardXp : '',
      isNew ? '新收录' : (ink === 3 ? '墨花加3' : ink ? '拓墨加1' : ''),
      '点卡读原句'
    ].filter(Boolean).join('，'));
    tile.onclick = () => onInspect?.(index);

    const paper = document.createElement('span');
    paper.className = 'spread-paper';
    const number = document.createElement('small');
    number.className = 'plate-number';
    number.textContent = '№ ' + card.no;
    paper.append(number);

    if (earnedXp) {
      const xp = document.createElement('small');
      xp.className = 'plate-xp' + (topContributor ? ' top' : '');
      xp.textContent = (topContributor ? '★ +' : '+') + cardXp + ' EXP';
      paper.append(xp);
    }

    const name = document.createElement('strong');
    name.className = 'spread-name';
    if (card.name.length > 5) name.classList.add('long-name');
    const parts = card.name.includes('·')
      ? card.name.split('·').map((p, i, arr) => p + (i < arr.length - 1 ? '·' : ''))
      : [card.name];
    for (const part of parts) {
      const word = document.createElement('span');
      word.className = 'spread-name-word';
      word.textContent = part;
      name.append(word);
    }
    paper.append(name);

    const role = document.createElement('small');
    role.className = 'plate-role';
    role.textContent = card.role;
    paper.append(role);

    const caption = document.createElement('span');
    caption.className = 'spread-caption';
    const rarity = document.createElement('span');
    rarity.className = 'spread-rarity';
    rarity.textContent = card.rarity + ' ' + grade.label;
    caption.append(rarity);

    if (isNew) {
      const stamp = document.createElement('span');
      stamp.className = 'spread-new';
      stamp.textContent = '新';
      caption.append(stamp);
    } else if (ink) {
      const earned = document.createElement('span');
      earned.className = ink === 3 ? 'spread-ink ink-bonus' : 'spread-ink';
      earned.textContent = ink === 3 ? '墨花 +3' : '拓墨 +1';
      caption.append(earned);
    }
    tile.append(paper, caption);
    return tile;
  });
  grid.replaceChildren(...tiles);

  $('spreadBack').onclick = onBack;
  let salon = section.querySelector('.spread-salon');
  if (!salon) {
    salon = document.createElement('button');
    salon.className = 'spread-salon';
    salon.textContent = '这组开圆桌 ›';
    section.querySelector('header').append(salon);
  }
  salon.hidden = !onSalon;
  salon.onclick = onSalon || null;
  again.onclick = onAgain;
  share.hidden = !onShare;
  share.onclick = onShare || null;
  if (extraAction?.label && typeof extraAction.run === 'function') {
    const extra = document.createElement('button');
    extra.type = 'button';
    extra.className = 'spread-extra';
    extra.textContent = extraAction.label;
    extra.onclick = extraAction.run;
    status.after(extra);
  }
  return tiles;
}
