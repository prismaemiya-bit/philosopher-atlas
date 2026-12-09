'use strict';

function rankVars(card) {
  const r = RARITIES[card.rarity];
  return '--accent:' + r.color + ';--tint:' + r.fill + ';';
}

function traitStrip(values, limit) {
  return '<dl class="trait-strip" aria-label="哲学配点">' + SPIRIT_TRAITS.map((label, i) => {
    const value = values[i];
    const peak = limit === 5 && value === 5;
    const marks = limit === 5
      ? '<span class="trait-marks" aria-hidden="true">' + Array.from({length: 5}, (_, j) => '<i class="' + (j < value ? 'marked' : '') + '"></i>').join('') + '</span>'
      : '';
    return '<div class="' + (peak ? 'is-peak' : '') + '"><dt>' + label + '</dt><dd>' + value + (limit > 5 ? '<small> / ' + limit + '</small>' : '') + '</dd>' + marks + '</div>';
  }).join('') + '</dl>';
}

function formatSplitName(name, esc) {
  if (!name.includes('·')) return esc(name);
  const parts = name.split('·');
  return parts.map((part, i) =>
    '<span class="name-part">' + esc(part) + (i < parts.length - 1 ? '·' : '') + '</span>' + (i < parts.length - 1 ? '<wbr>' : '')
  ).join('');
}

function mountPrint(card, edition, quoteFirst = false, onFlip) {
  const gold = card.rarity === 'UR' || card.rarity === 'SSR', r = RARITIES[card.rarity], mount = $('cardMount');
  const esc = escapeCollectionText;
  const prov = citationProvenance(card);
  const size = card.name.length <= 4 ? 'clamp(32px,7svh,62px)' : card.name.length <= 7 ? 'clamp(24px,4.8svh,44px)' : 'clamp(20px,3.8svh,35px)';
  const nameHtml = formatSplitName(card.name, esc);

  mount.innerHTML =
    '<div class="handled-print" role="button" tabindex="0" style="' + rankVars(card) + '--size:' + size + '">' +
      '<div class="print-leaf">' +
        '<article class="art-card print-front grade-' + card.rarity + (gold ? ' gold' : '') + '">' +
          '<div class="print-cap"><small>№ ' + card.no + '</small><span class="rank-stamp">' + card.rarity + ' · ' + r.label + '</span></div>' +
          '<div class="spirit-class"><em>' + esc(card.role) + '</em><span>' + esc(card.roleZh) + '</span></div>' +
          '<div class="spirit-nameplate"><b class="print-name">' + nameHtml + '</b><div class="print-foot">' + esc(card.latin) + '</div></div>' +
          '<div class="spirit-school">' + esc(card.school || card.theme) + '</div>' +
          traitStrip(card.traits, 5) +
          '<small class="print-turn">点卡翻读原句 ↻</small>' +
          (gold ? '<span class="foil-glint" aria-hidden="true"></span>' : '') +
          '<span class="touch-foil" aria-hidden="true"></span>' +
        '</article>' +
        '<article class="print-back grade-back-' + card.rarity + '">' +
          '<header class="verso-head"><span>№ ' + card.no + ' · ' + esc(card.name) + '</span><em class="cite-badge is-' + prov.kind + '">' + esc(prov.badge) + '</em></header>' +
          '<blockquote>' + esc(card.quote) + '</blockquote>' +
          '<footer>' +
            '<p class="cite-source">' + esc(prov.source) + (prov.version ? ' <span class="cite-ver">· ' + esc(prov.version) + '</span>' : '') + '</p>' +
            '<div class="verso-links"><a href="' + esc(card.url) + '" target="_blank" rel="noopener noreferrer">核对原文出处 ↗</a><span>点卡翻回正面 ↻</span></div>' +
          '</footer>' +
        '</article>' +
      '</div>' +
    '</div>';

  const object = mount.firstElementChild, front = object.querySelector('.art-card'), back = object.querySelector('.print-back');
  let turned = false, press = null, moved = false;

  function showSide(next) {
    turned = next;
    object.classList.toggle('turned', turned);
    object.setAttribute('aria-pressed', String(turned));
    object.setAttribute('aria-label', turned
      ? card.quote + '（' + prov.badge + '：' + prov.source + (prov.version ? '，' + prov.version : '') + '）。翻回卡面'
      : [card.name, card.rarity + ' ' + r.label, card.roleZh + ' ' + card.role, card.school || card.theme, ...SPIRIT_TRAITS.map((s, i) => s + card.traits[i]), '点卡翻读原句'].join('，'));
    front.setAttribute('aria-hidden', String(turned));
    back.setAttribute('aria-hidden', String(!turned));
    back.querySelector('a').tabIndex = turned ? 0 : -1;
    onFlip?.(turned);
  }

  function tilt(e) {
    if (turned || motion.matches) return;
    const box = mount.getBoundingClientRect(), unit = v => Math.max(0, Math.min(1, v));
    const x = unit((e.clientX - box.left) / box.width), y = unit((e.clientY - box.top) / box.height);
    object.classList.add('tilted');
    object.style.setProperty('--lean-x', ((.5 - y) * 13) + 'deg');
    object.style.setProperty('--lean-y', ((x - .5) * 18) + 'deg');
    object.style.setProperty('--light-x', x * 100 + '%');
    object.style.setProperty('--light-y', y * 100 + '%');
  }

  function release() {
    press = null;
    object.classList.remove('tilted');
    object.style.removeProperty('--lean-x');
    object.style.removeProperty('--lean-y');
  }

  object.onpointerdown = e => {
    if (e.target.closest('a') || !e.isPrimary || e.button !== 0) return;
    press = [e.clientX, e.clientY]; moved = false;
    object.setPointerCapture(e.pointerId);
    tilt(e);
  };
  object.onpointermove = e => {
    if (!e.isPrimary) return;
    if (press && Math.hypot(e.clientX - press[0], e.clientY - press[1]) > 8) moved = true;
    if (!press && e.pointerType !== 'mouse') return;
    tilt(e);
  };
  object.onpointerup = release;
  object.onpointerleave = () => { if (!press) release(); };
  object.onpointercancel = () => { moved = true; release(); };
  object.onclick = e => {
    if (e.target.closest('a')) return;
    if (e.detail === 0 || !moved) { release(); showSide(!turned); }
    moved = false;
  };
  object.onkeydown = e => {
    if (e.target.closest('a')) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) showSide(!turned); }
  };

  showSide(quoteFirst);
  return {flip: () => showSide(!turned), isTurned: () => turned};
}
