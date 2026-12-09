'use strict';

const PRINT_SERIF = '"Songti SC","STSong","Noto Serif CJK SC",SimSun,serif';
const PRINT_SANS = '"Microsoft YaHei","PingFang SC",sans-serif';
const PRINT_INK = '#222920';
const PRINT_MUTED = '#596052';
const PRINT_PAPER = '#f8f4e8';

function printLines(ctx, text, width) {
  const lines = [];
  for (const paragraph of String(text || '').split(/\r?\n/)) {
    let line = '';
    for (const ch of paragraph) {
      if (line && ctx.measureText(line + ch).width > width) {
        lines.push(line);
        line = '';
      }
      line += ch;
    }
    lines.push(line);
  }
  return lines;
}

function splitNameLines(ctx, name, width) {
  if (!name.includes('·')) return printLines(ctx, name, width);
  const raw = name.split('·').map((p, i, arr) => p + (i < arr.length - 1 ? '·' : ''));
  const lines = [];
  let cur = '';
  for (const seg of raw) {
    if (cur && ctx.measureText(cur + seg).width > width) {
      lines.push(cur);
      cur = seg;
    } else {
      cur += seg;
    }
  }
  if (cur) lines.push(cur);
  return lines.flatMap(l => ctx.measureText(l).width > width ? printLines(ctx, l, width) : [l]);
}

function printText(ctx, text, x, y, width, font, leading, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  const lines = printLines(ctx, text, width);
  for (const line of lines) {
    ctx.fillText(line, x, y);
    y += leading;
  }
  ctx.textAlign = 'left';
  return y;
}

function printName(ctx, name, x, y, width, height, maxSize, ink = PRINT_INK) {
  let size = maxSize;
  ctx.font = 'bold ' + size + 'px ' + PRINT_SERIF;
  while (size > 34 && ctx.measureText(name).width > width && !name.includes('·')) {
    size -= 2;
    ctx.font = 'bold ' + size + 'px ' + PRINT_SERIF;
  }
  if (name.includes('·') && ctx.measureText(name).width > width) {
    size = Math.max(42, Math.round(maxSize * .76));
    ctx.font = 'bold ' + size + 'px ' + PRINT_SERIF;
  }
  const lines = splitNameLines(ctx, name, width);
  const leading = size * 1.26;
  const top = y + (height - leading * lines.length) / 2;
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  lines.forEach((line, i) => ctx.fillText(line, x + width / 2, top + i * leading));
  ctx.textAlign = 'left';
}

function printQuoteBlock(ctx, card, x, y, width, bodySize, sourceSize) {
  const prov = citationProvenance(card);
  const quoteText = card.quote ? '「' + card.quote + '」' : '';
  if (quoteText) y = printText(ctx, quoteText, x, y, width, '600 ' + bodySize + 'px ' + PRINT_SERIF, Math.ceil(bodySize * 1.62), PRINT_INK);
  const sourceLine = '[' + prov.badge + ']  ' + [prov.source, prov.version].filter(Boolean).join(' · ');
  y = printText(ctx, sourceLine, x, y + 8, width, sourceSize + 'px ' + PRINT_SANS, Math.ceil(sourceSize * 1.58), PRINT_MUTED);
  return y;
}

function printRule(ctx, x, y, width, color = '#c7c0ad') {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, 2);
}

function printCardGrade(card) {
  const rarity = RARITIES[card.rarity];
  if (card.rarity === 'UR') return 'UR · 超级珍稀';
  return card.rarity + (rarity.label && rarity.label !== card.rarity ? ' · ' + rarity.label : '');
}

function drawTraitBar(ctx, card, x, y, width) {
  const colW = width / 3;
  SPIRIT_TRAITS.forEach((label, i) => {
    const val = card.traits[i], peak = val === 5;
    const cx = x + i * colW;
    ctx.font = (peak ? 'bold ' : '') + '24px ' + PRINT_SANS;
    ctx.fillStyle = peak ? '#8a4a24' : PRINT_MUTED;
    ctx.fillText(label + ' ' + val + (peak ? ' ★' : ''), cx, y);
    const pipX = cx + 116;
    for (let j = 0; j < 5; j++) {
      ctx.fillStyle = j < val ? (peak ? '#a85b2b' : RARITIES[card.rarity].color) : '#d5cfc0';
      ctx.fillRect(pipX + j * 14, y + 8, 9, 9);
    }
  });
  return y + 40;
}

function printPlate(ctx, card, x, y, width, height, size, detailed = false) {
  const r = RARITIES[card.rarity];
  if (card.rarity === 'UR') {
    const face = ctx.createLinearGradient(x, y, x + width, y + height * .85);
    const stripes = [[0, '#223e3f'], [.19, '#2b505d'], [.31, '#5e8e88'], [.38, '#66789e'], [.48, '#464159'], [.62, '#23293a'], [.78, '#69506a'], [.86, '#7a696c'], [1, '#3f354b']];
    for (const [stop, color] of stripes) face.addColorStop(stop, color);
    ctx.fillStyle = face;
    ctx.fillRect(x, y, width, height);
    ctx.save();
    ctx.beginPath(); ctx.rect(x + 10, y + 10, width - 20, height - 20); ctx.clip();
    ctx.lineWidth = 1; ctx.strokeStyle = '#c4e7dc36';
    for (let rad = 28; rad < width * .68; rad += 18) {
      ctx.beginPath(); ctx.ellipse(x - width * .14, y + height * 1.04, rad, rad * .76, -.55, 0, 2 * Math.PI); ctx.stroke();
    }
    ctx.restore();
    const spectrum = ctx.createLinearGradient(x, y, x + width, y + height);
    ['#973454', '#c05a38', '#d4a638', '#31856f', '#2863a2', '#684993', '#a63563'].forEach((c, i, arr) => spectrum.addColorStop(i / (arr.length - 1), c));
    ctx.strokeStyle = spectrum; ctx.lineWidth = 7;
    ctx.strokeRect(x + 3.5, y + 3.5, width - 7, height - 7);
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#cbbd9d88';
    ctx.strokeRect(x + 13, y + 13, width - 26, height - 26);
  } else {
    const bg = ctx.createLinearGradient(x, y, x + width, y + height);
    if (card.rarity === 'SSR') {
      bg.addColorStop(0, '#f4e2b3'); bg.addColorStop(.48, '#fffcf2'); bg.addColorStop(1, '#efdcab');
    } else {
      bg.addColorStop(0, r.fill); bg.addColorStop(.52, '#fffdf7'); bg.addColorStop(1, r.fill);
    }
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = card.rarity === 'SSR' ? '#b88c42' : r.color;
    ctx.lineWidth = card.rarity === 'SSR' || card.rarity === 'SR' ? 4 : 2.5;
    ctx.strokeRect(x + 2, y + 2, width - 4, height - 4);
    ctx.strokeStyle = card.rarity === 'SSR' ? '#d7b774' : r.fill;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 11, y + 11, width - 22, height - 22);
  }

  const fg = card.rarity === 'UR' ? '#f4ebd4' : r.color;
  if (detailed) {
    ctx.font = 'bold 22px monospace';
    ctx.fillStyle = fg;
    ctx.fillText('№ ' + card.no, x + 28, y + 26);
    const badgeText = printCardGrade(card);
    ctx.font = 'bold 21px ' + PRINT_SANS;
    const bw = ctx.measureText(badgeText).width + 24;
    ctx.fillStyle = card.rarity === 'UR' ? '#dfd3f3' : r.color;
    ctx.fillRect(x + width - 28 - bw, y + 22, bw, 32);
    ctx.fillStyle = card.rarity === 'UR' ? '#202634' : '#ffffff';
    ctx.fillText(badgeText, x + width - 16 - bw, y + 27);

    ctx.textAlign = 'center';
    ctx.fillStyle = fg;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(card.role.toUpperCase() + ' · ' + card.roleZh, x + width / 2, y + 72);
    ctx.textAlign = 'left';

    printName(ctx, card.name, x + 34, y + 104, width - 68, height - 186, size, card.rarity === 'UR' ? '#fff2cd' : PRINT_INK);

    ctx.textAlign = 'center';
    ctx.fillStyle = card.rarity === 'UR' ? '#ded8c8' : PRINT_MUTED;
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText(card.latin, x + width / 2, y + height - 64);
    ctx.textAlign = 'left';
  } else {
    printName(ctx, card.name, x + 24, y, width - 48, height, size, card.rarity === 'UR' ? '#fff2cd' : PRINT_INK);
  }
}

function renderPrintCanvas(items, kind, title) {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 20;
  const ctx = canvas.getContext('2d');
  const left = 60, width = 840;

  function layout() {
    ctx.textBaseline = 'top';
    ctx.fillStyle = PRINT_PAPER;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#d3cbb8';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, canvas.width - 40, Math.max(40, canvas.height - 40));

    let y = 48;
    ctx.font = 'bold 30px ' + PRINT_SERIF;
    ctx.fillStyle = '#203b31';
    ctx.textAlign = 'left';
    ctx.fillText('哲人图录', left, y);
    ctx.textAlign = 'right';
    ctx.font = '24px ' + PRINT_SANS;
    ctx.fillStyle = PRINT_MUTED;
    ctx.fillText(kind === 'single' ? '哲人藏书票' : kind === 'team' ? '哲人圆桌席次' : '五连召唤手记', left + width, y + 3);
    ctx.textAlign = 'left';
    printRule(ctx, left, y + 50, width);
    y += 76;

    if (kind === 'single') {
      const {card, edition} = items[0];
      printPlate(ctx, card, left, y, width, 386, 92, true);
      y += 408;
      y = printText(ctx, (card.school || card.theme) + '　·　第' + (card.volume === 1 ? '一' : '二') + '辑《' + SERIES[card.series].name + '》', left, y, width, '26px ' + PRINT_SANS, 40, PRINT_INK);
      y = drawTraitBar(ctx, card, left, y + 4, width) + 12;
      printRule(ctx, left, y, width, '#ded8c8');
      y = printQuoteBlock(ctx, card, left, y + 22, width, 38, 24);
      y += 28;
      ctx.fillStyle = '#efe9d8';
      ctx.fillRect(left, y, width, 96);
      ctx.strokeStyle = '#c5bca6';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(left, y, width, 96);
      ctx.font = '22px ' + PRINT_SANS;
      ctx.fillStyle = PRINT_MUTED;
      ctx.fillText('同款赠卡码', left + 24, y + 18);
      ctx.font = 'bold 38px monospace';
      ctx.fillStyle = '#203b31';
      ctx.fillText(giftCode(card, edition), left + 24, y + 48);
      ctx.textAlign = 'right';
      ctx.font = '22px ' + PRINT_SANS;
      ctx.fillStyle = '#6f5c3e';
      ctx.fillText('首页右下角「礼物」输入即领', left + width - 24, y + 56);
      ctx.textAlign = 'left';
      y += 116;
    } else {
      y = printText(ctx, title, left, y, width, 'bold 48px ' + PRINT_SERIF, 66, PRINT_INK) + 10;
      if (kind === 'team') {
        const totals = teamTraits(items.map(({card}) => card));
        y = printText(ctx, SPIRIT_TRAITS.map((s, i) => s + ' ' + totals[i]).join('　'), left, y, width, '27px ' + PRINT_SANS, 42, PRINT_MUTED) + 10;
      }
      for (let i = 0; i < items.length; i++) {
        const {card, edition} = items[i];
        const prefix = kind === 'team' ? '第 ' + (i + 1) + ' 席' : '第 ' + (i + 1) + ' 张';
        ctx.font = 'bold 23px ' + PRINT_SANS;
        ctx.fillStyle = PRINT_MUTED;
        ctx.fillText(prefix + '  ·  № ' + card.no + '  ·  ' + card.role + ' ' + card.roleZh, left, y);
        ctx.textAlign = 'right';
        ctx.fillStyle = RARITIES[card.rarity].color;
        ctx.fillText(printCardGrade(card) + '   ' + giftCode(card, edition), left + width, y);
        ctx.textAlign = 'left';
        y += 36;
        const plateHeight = kind === 'team' ? 124 : 104;
        printPlate(ctx, card, left, y, width, plateHeight, kind === 'team' ? 58 : 50, false);
        y += plateHeight + 14;
        y = printQuoteBlock(ctx, card, left, y, width, 30, 21) + 18;
      }
      printRule(ctx, left, y, width);
      y += 18;
    }
    y = printText(ctx, '打开《哲人图录》点首页右下角「礼物」，输入上方赠卡码即可收藏同款哲人。', left, y + 4, width, '22px ' + PRINT_SANS, 34, PRINT_MUTED);
    return Math.ceil(y + 38);
  }

  canvas.height = layout();
  layout();
  return canvas;
}

function printCopyText(items, kind, title) {
  if (kind === 'single') return giftCode(items[0].card, items[0].edition);
  const listing = items.map(({card, edition}, i) => (i + 1) + '. ' + card.name + '（' + card.rarity + '）' + giftCode(card, edition));
  return [title, ...listing].join('\n');
}

async function copyPrintText(text, status, ok) {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = ok;
  } catch {
    if (!status.isConnected) return;
    const field = document.createElement('textarea');
    field.readOnly = true;
    field.rows = Math.min(8, text.split('\n').length);
    field.style.width = '100%';
    field.value = text;
    field.setAttribute('aria-label', '可复制的赠卡信息');
    status.replaceChildren(field);
    field.focus(); field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch {}
    if (copied) status.textContent = ok;
    else status.prepend('已选中文字，可手动复制。');
  }
}

async function openPrintShare(items, {title, kind = 'single'} = {}) {
  const selected = items.filter(item => item?.card && item.edition);
  if (!selected.length) return;
  if (kind === 'single') selected.splice(1);
  const single = kind === 'single';
  const subject = String(title || (single ? selected[0].card.name : kind === 'team' ? '哲人圆桌' : '五连召唤记录'));
  const heading = single ? '送给朋友' : kind === 'team' ? '分享这桌圆桌' : '分享本组结果';
  dialog('哲人图录', heading, '<p id="printShareStatus" role="status">正在生成藏书票…</p>');
  const status = $('printShareStatus'), sheet = $('dialog');
  const copy = printCopyText(selected, kind, subject);
  const actions = document.createElement('div');
  actions.className = 'share-actions';
  status.before(actions);

  const addButton = (label, onclick) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'secondary';
    button.textContent = label;
    button.onclick = onclick;
    actions.append(button);
    return button;
  };
  addButton(single ? '复制赠卡码' : '复制赠卡清单', () => copyPrintText(copy, status, single ? '已复制赠卡码，发给朋友即可在右下角「礼物」领取。' : '已复制整组赠卡码清单。'));
  const link = single ? claimLink(copy) : '';
  if (link) addButton('复制直领链接', () => copyPrintText(link, status, '已复制领取链接。'));

  try {
    const canvas = renderPrintCanvas(selected, kind, subject);
    const dataUrl = canvas.toDataURL('image/jpeg', .92);
    if (!status.isConnected || !sheet.open) return;
    const img = document.createElement('img');
    img.className = 'share-preview';
    img.alt = subject + '的分享藏书票，含' + selected.map(item => item.card.name).join('、') + '的引句和赠卡码';
    img.src = dataUrl;
    actions.before(img);

    const filename = '哲人图录-' + subject.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-').slice(0, 80) + '.jpg';
    const download = document.createElement('a');
    download.href = dataUrl;
    download.download = filename;
    download.className = 'save';
    download.textContent = '保存卡图 ↓';
    actions.prepend(download);
    status.textContent = '朋友在首页右下角「礼物」输入赠卡码，即可收藏同款。';

    if (typeof navigator.share === 'function') {
      canvas.toBlob(blob => {
        if (!blob || !status.isConnected || !sheet.open) return;
        const files = typeof File === 'function' ? {files: [new File([blob], filename, {type: 'image/jpeg'})]} : null;
        const canShare = payload => { try { return !!payload && !!navigator.canShare?.(payload); } catch { return false; } };
        const fileSupported = canShare(files);
        const textPayload = {title: subject, text: copy + (link ? '\n' + link : '')};
        let payload = fileSupported ? files : textPayload;
        if (fileSupported && canShare({...files, ...textPayload})) payload = {...files, ...textPayload};
        if (!fileSupported && navigator.canShare && !canShare(textPayload)) return;
        addButton(fileSupported ? '系统分享卡图' : '系统分享赠卡码', async () => {
          try { await navigator.share(payload); }
          catch (error) { if (error.name !== 'AbortError') status.textContent = '可保存卡图或复制赠卡码。'; }
        });
      }, 'image/jpeg', .92);
    }
  } catch {
    if (status.isConnected) status.textContent = '卡图未生成，仍可复制赠卡码发给朋友。';
  }
}
