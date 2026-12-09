'use strict';

function openSalon(seed) {
  const people = CARDS.filter(c => hasPerson(state, c));
  if (people.length < 2) {
    dialog('哲人圆桌', '组队对读', '<p>目前已收录 ' + people.length + ' / 2 位哲人。集满两位后即可同席对读议题。</p>', 'salon');
    return;
  }
  const fromDraw = Array.isArray(seed) ? [...new Set(seed)].filter(id => people.some(c => c.id === id)).slice(0, 3) : [];
  const chosen = fromDraw.length ? fromDraw : state.seats.length ? [...state.seats] : people.slice(0, 2).map(c => c.id);
  if (chosen.length === 1) chosen.push(people.find(c => c.id !== chosen[0]).id);
  const firstLineup = chosen.map(id => cardById.get(id));
  let topic = SALON_TOPICS.find(t => !state.progress.salons.includes(t.id) && salonFit(t, firstLineup).ready)
    || SALON_TOPICS.find(t => !state.progress.salons.includes(t.id)) || SALON_TOPICS[0];

  function share(lineup, title) {
    openPrintShare(lineup.map(card => ({card, edition: state.counts[key(card, 'gold')] ? 'gold' : 'plain'})), {kind: 'team', title});
  }

  function readSession(lineup) {
    const earned = finishSalon(state, topic.id, chosen);
    if (earned && typeof playRewardCue === 'function') playRewardCue();
    state.seats = chosen.slice();
    save();
    const quotes = lineup.map(card => {
      const prov = citationProvenance(card);
      return '<figure><figcaption><b>' + escapeCollectionText(card.name) + '</b> <small>' + escapeCollectionText(card.roleZh) + '</small> <em class="cite-badge is-' + prov.kind + '">' + escapeCollectionText(prov.badge) + '</em></figcaption><blockquote>' + escapeCollectionText(card.quote) + '</blockquote><a target="_blank" rel="noopener noreferrer" href="' + escapeCollectionText(card.url) + '">' + escapeCollectionText([prov.source, prov.version].filter(Boolean).join(' · ')) + ' ↗</a></figure>';
    }).join('');
    dialog(
      '圆桌对读',
      topic.question,
      '<p class="salon-receipt" role="status">' + (earned ? '首通达成 · 拓墨 +3' : state.progress.salons.includes(topic.id) ? '已通关议题 · 自由对读' : '自由对读 · 调整阵容可拿首通 3 拓墨') + '</p><div class="salon-quotes">' + quotes + '</div><div class="salon-actions"><button id="backToTeam" class="secondary">调整席位</button><button id="shareSalon" class="primary">分享这场对读</button></div>',
      'salon'
    );
    $('backToTeam').onclick = renderTeam;
    $('shareSalon').onclick = () => share(lineup, topic.question);
    if (earned) {
      const receipt = $('dialogBody').querySelector('.salon-receipt');
      receipt.classList.add('earned');
      if (bookLevel(state) >= 2) {
        const shop = document.createElement('button');
        shop.textContent = '去换主题签 ›';
        shop.onclick = () => openProgressHub('shop');
        receipt.append(shop);
      } else {
        receipt.append(' · Lv.2 可换主题签');
      }
    }
  }

  function renderTeam() {
    const lineup = chosen.map(id => cardById.get(id));
    const seats = lineup.map((c, i) =>
      '<li style="' + rankVars(c) + '"><div class="team-person"><b>' + escapeCollectionText(c.name) + '</b><small>' + c.rarity + ' · ' + escapeCollectionText(c.roleZh + ' ' + c.role) + '</small></div><button data-up="' + i + '" aria-label="' + escapeCollectionText(c.name) + '前移" ' + (i ? '' : 'disabled') + '>↑</button><button data-out="' + i + '" aria-label="' + escapeCollectionText(c.name) + '离席">×</button></li>'
    ).join('');
    const totals = teamTraits(lineup);
    const reading = lineup.length >= 2 ? '<section class="team-reading"><h3>' + teamStyle(totals) + '</h3>' + traitStrip(totals, 5 * lineup.length) + '</section>' : '';
    dialog(
      '哲人圆桌',
      '组队对读',
      reading +
        '<ol class="team-seats">' + seats + '</ol>' +
        '<div class="team-picker"><select id="teamSelect" aria-label="选择入席哲人">' +
          people.filter(c => !chosen.includes(c.id)).map(c => '<option value="' + c.id + '">' + escapeCollectionText(c.name + ' · ' + c.roleZh + ' · ' + c.traits.join('/')) + '</option>').join('') +
        '</select><button id="invite" class="secondary" ' + (chosen.length >= 3 || chosen.length >= people.length ? 'disabled' : '') + '>入席</button></div>' +
        '<details class="team-rules"><summary>配点与首通规则</summary><p>每位哲人固定 9 点（论证、洞察、践行），单项最高 5。选 2 至 3 人入席，至少 1 人契合议题主题且对应项总和达人数 3 倍，首次对读即获 3 拓墨。</p></details>' +
        '<div class="team-foot-actions"><button id="keepTeam" type="button">保存席位</button><button id="teamShare" type="button" ' + (chosen.length < 2 ? 'disabled' : '') + '>生成小队卡图</button></div>',
      'salon'
    );
    const fit = salonFit(topic, lineup);
    const options = SALON_TOPICS.map(t => '<option value="' + t.id + '" ' + (t === topic ? 'selected' : '') + '>' + escapeCollectionText(t.question) + '</option>').join('');
    const agenda = document.createElement('section');
    agenda.className = 'salon-agenda';
    agenda.innerHTML =
      '<label for="salonTopic">选择议题 <small>已通 ' + state.progress.salons.length + ' / 5</small></label>' +
      '<select id="salonTopic">' + options + '</select>' +
      '<p>「' + escapeCollectionText(topic.theme) + '」成员 ' + (fit.fitsTheme ? '✓ 已齐' : '0/1') + '　·　' + SPIRIT_TRAITS[topic.trait] + ' ' + fit.score + '/' + fit.target + '</p>' +
      '<button id="holdSalon" class="primary" ' + (chosen.length < 2 ? 'disabled' : '') + '>' +
        (state.progress.salons.includes(topic.id) ? '再次对读' : fit.ready ? '开启对读 · 领 3 拓墨' : '自由对读') +
      '</button>';
    $('dialogBody').querySelector('.team-seats').before(agenda);
    $('salonTopic').onchange = e => { topic = SALON_TOPICS.find(t => t.id === e.target.value); renderTeam(); $('salonTopic').focus(); };
    $('holdSalon').onclick = () => readSession(lineup);
    $('dialogBody').querySelectorAll('[data-up]').forEach(b => b.onclick = () => {
      const i = Number(b.dataset.up);
      if (i) { [chosen[i - 1], chosen[i]] = [chosen[i], chosen[i - 1]]; renderTeam(); }
    });
    $('dialogBody').querySelectorAll('[data-out]').forEach(b => b.onclick = () => { chosen.splice(Number(b.dataset.out), 1); renderTeam(); });
    $('invite').onclick = () => { if (chosen.length < 3 && $('teamSelect').value) { chosen.push($('teamSelect').value); renderTeam(); } };
    function keep() { state.seats = chosen.slice(); save(); }
    $('keepTeam').onclick = () => { keep(); $('keepTeam').textContent = '已保存 ✓'; };
    $('teamShare').onclick = () => { keep(); share(lineup, teamStyle(totals) + ' · 哲人圆桌'); };
  }
  renderTeam();
}
