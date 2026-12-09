'use strict';
// One clock drives the mirror, sound cues, artwork and type. A replay never rolls a card.
const FILM_GRADES = {
  N: {duration: .98, impact: .16, motes: 8, shards: 0},
  R: {duration: 1.28, impact: .26, motes: 22, shards: 12},
  SR: {duration: 1.85, impact: .52, motes: 38, shards: 28},
  SSR: {duration: 3.05, impact: 1.35, motes: 58, shards: 68},
  UR: {duration: 3.85, impact: 1.35, motes: 80, shards: 98}
};

function projectMirror({card, ink = 0, isNew = false, target, sequence = false, reduced = false, sound, onName, onLand, done}) {
  const stage = document.getElementById('theatre'), canvas = document.getElementById('film');
  const ctx = canvas.getContext('2d'), ur = card.rarity === 'UR', gold = ur || card.rarity === 'SSR';
  const tier = card.rarity, profile = FILM_GRADES[tier], impact = profile.impact;
  const duration = reduced ? .92 : profile.duration - (tier === 'N' && !sequence ? .18 : 0);
  const clamp = x => Math.min(1, Math.max(0, x)), ease = x => 1 - (1 - clamp(x)) ** 3;
  let stopped = false, frame = 0, start = 0, w = 0, h = 0, pixel = 1, named = false, landed = false;
  let snappedAt = 0, trauma = 0;

  const mirror = new Image();
  mirror.src = mirrorArt(card.series);
  const splash = stage.querySelector('.splash');
  const landing = document.getElementById('landingPrint');
  let destination;
  landing.textContent = card.name;
  landing.style.setProperty('--tint', RARITIES[card.rarity].fill);
  landing.hidden = true;
  stage.style.background = '';
  canvas.style.opacity = '1';
  stage.className = 'theatre ' + (gold ? 'gold' : 'plain') + (ur ? ' is-ur' : '');
  stage.dataset.rarity = tier;

  const grade = document.getElementById('grade');
  const badges = [];
  if (isNew) badges.push('<small class="reveal-tag is-new">新入藏</small>');
  if (ink === 3) badges.push('<small class="ink-flower">墨花 · 拓墨 +3</small>');
  else if (ink === 1) badges.push('<small class="reveal-tag">重逢 · 拓墨 +1</small>');
  grade.innerHTML = '<b>' + card.rarity + '</b><span>' + RARITIES[card.rarity].label + '</span>' + badges.join('');

  document.getElementById('cue').textContent = card.role.toUpperCase() + ' · ' + card.roleZh;
  document.getElementById('splashTitle').textContent = card.name;
  document.getElementById('splashName').textContent = card.latin;
  stage.hidden = false;

  const label = stage.querySelector('.theatre-label');
  label.setAttribute('aria-hidden', 'true');
  label.style.opacity = grade.style.opacity = splash.style.opacity = '0';

  function size() {
    w = stage.clientWidth; h = stage.clientHeight; pixel = Math.min(devicePixelRatio || 1, 1.65);
    canvas.width = Math.round(w * pixel); canvas.height = Math.round(h * pixel);
    destination = target.getBoundingClientRect();
  }
  size();
  window.addEventListener('resize', size);

  const track = tier === 'N' && Number(card.no) % 2 === 0 ? 'N2' : tier;
  let stopTrack, stopAccent, fastReveal = false, hitFelt = false;
  function syncSound(elapsed) {
    stopTrack?.();
    if (reduced) return;
    if (elapsed < .25) {
      if (ur) sound.duck?.(2.50, .01, Math.max(0, .24 - elapsed));
      else if (gold) sound.duck?.(1.88, .03, Math.max(0, .24 - elapsed));
      else if (tier === 'SR') sound.duck?.(.88, .35, Math.max(0, .18 - elapsed));
    }
    stopTrack = sound.play(track, elapsed);
  }

  const tau = Math.PI * 2;
  const cracks = Array.from({length: 9}, (_, i) => {
    const a = i * tau / 9 + .14 * Math.sin(i * 7), pts = [[0, 0]];
    for (let j = 1; j <= 7; j++) {
      const angle = a + (j % 2 ? 1 : -1) * (.09 + .06 * Math.sin(i + j));
      pts.push([Math.cos(angle) * j / 7, Math.sin(angle) * j / 7]);
    }
    return pts;
  });

  function drawCracks(radius, p, prismMix) {
    ctx.lineWidth = 1.7 + prismMix * .5;
    for (let idx = 0; idx < cracks.length; idx++) {
      const pts = cracks[idx];
      if (prismMix > 0) {
        const hue = (idx * 41 + 185 + p * 85) % 360;
        ctx.strokeStyle = 'hsl(' + hue + ' 90% ' + (80 - prismMix * 4) + '%)';
        ctx.shadowColor = ctx.strokeStyle;
      } else {
        ctx.strokeStyle = '#ffe294';
        ctx.shadowColor = '#ffb545';
      }
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let j = 1; j < pts.length; j++) {
        const part = clamp(p * 7 - j + 1);
        if (!part) break;
        const [x, y] = pts[j], [ox, oy] = pts[j - 1];
        ctx.lineTo((ox + (x - ox) * part) * radius, (oy + (y - oy) * part) * radius);
        if (j === 4 && part === 1) {
          ctx.lineTo((x * .89 - y * .22) * radius, (y * .89 + x * .22) * radius);
          ctx.moveTo(x * radius, y * radius);
        }
      }
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  }

  function orbit(t, r, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    // Common opening turn (0..0.26s); for SSR/UR, locks dead still during 1.06..1.35s breath-hold!
    const spinTime = gold ? Math.min(t, 1.06) : t;
    const spin = ease(spinTime / (gold ? .96 : .65)) * (gold ? 1.32 : .88);
    const hush = gold ? clamp((t - 1.06) / .26) : 0;
    const rad = r * (.92 + .09 * ease(t / .48) - .035 * hush);

    ctx.strokeStyle = gold && t > .28 ? (ur && t > .68 ? '#b8dcff' : '#e5c176') : '#86aba6';
    ctx.lineWidth = 1.1;
    ctx.globalAlpha = .46 * (1 - hush * .4);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, rad * (1.11 + i * .09), rad * (.48 + i * .16), spin - i * .74, 0, tau);
      ctx.stroke();
    }

    // UR second-stage astrolabe ring at 0.68s
    if (ur && t > .68) {
      const pr = ease((t - .68) / .34);
      ctx.save();
      ctx.rotate(-t * .9);
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = .85 * pr;
      const prismColors = ['#8ef5e8', '#9ec5ff', '#e5b2ff', '#ffe08c'];
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = prismColors[i];
        ctx.beginPath();
        ctx.arc(0, 0, rad * (1.06 + .05 * pr), i * tau / 4 + .12, (i + 1) * tau / 4 - .12);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    ctx.save();
    ctx.rotate(spin - .28);
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, tau);
    ctx.clip();
    if (mirror.complete && mirror.naturalWidth) ctx.drawImage(mirror, -rad, -rad, 2 * rad, 2 * rad);
    else { ctx.fillStyle = '#173c41'; ctx.fillRect(-rad, -rad, 2 * rad, 2 * rad); }
    ctx.restore();

    // Anomaly rim leak: starts ONLY after the common 0.26s beat so Card 3 suddenly breaks rhythm!
    if (tier === 'SR' && t > .22) {
      const vLight = ease((t - .22) / .24);
      ctx.strokeStyle = '#ceb6ff';
      ctx.lineWidth = 2.2;
      ctx.globalAlpha = .78 * vLight;
      ctx.beginPath();
      ctx.arc(0, 0, rad, t * 1.1, t * 1.1 + 2.2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    if (gold && t > .27) {
      const anomaly = ease((t - .27) / .28);
      const prismMix = ur ? ease((t - .68) / .25) : 0;
      ctx.lineWidth = 2.4 + anomaly * 1.6;
      ctx.globalAlpha = .92 * anomaly;
      for (let i = 0; i < 3; i++) {
        const pal = prismMix > .2 ? ['#95f2e9', '#dcaeff', '#ffe294'] : ['#ffe39a', '#ffc864', '#fff1c2'];
        ctx.strokeStyle = pal[i];
        ctx.shadowColor = pal[i];
        ctx.shadowBlur = 12;
        const a = (gold ? Math.min(t, 1.08) : t) * .85 + i * tau / 3;
        ctx.beginPath();
        ctx.arc(0, 0, rad, a, a + .72 + anomaly * .45);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      if (t > .50) drawCracks(rad * .95, ease((t - .50) / .52), prismMix);
    }

    // Center core condensation during breath-hold pause
    const core = ctx.createRadialGradient(0, 0, 0, 0, 0, rad * (gold ? (.72 - .42 * hush) : .68));
    if (gold && t > .28) {
      core.addColorStop(0, ur && t > .68 ? 'rgba(235,248,255,.92)' : 'rgba(255,232,168,.82)');
      core.addColorStop(.45, ur && t > .68 ? 'rgba(186,158,255,.36)' : 'rgba(255,186,78,.32)');
    } else {
      core.addColorStop(0, 'rgba(180,238,233,.40)');
    }
    core.addColorStop(1, 'transparent');
    ctx.globalAlpha = gold ? (.35 + .65 * ease((t - .26) / .75)) : ease(t / .45);
    ctx.fillStyle = core;
    ctx.fillRect(-rad, -rad, 2 * rad, 2 * rad);
    ctx.restore();
  }

  function motes(t, cx, cy, r) {
    const p = clamp(t / impact);
    for (let i = 0; i < profile.motes; i++) {
      const a = i * 2.39996 + p * .42, d = r * ((i % 13) / 7 + .62) * (1 - .82 * ease(p));
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      const goldMote = gold && t > .28;
      ctx.fillStyle = goldMote
        ? (ur && t > .68 ? 'rgba(222,235,255,' : 'rgba(255,228,162,') + (.25 + .65 * Math.sin((i + 1) * .37 + t) ** 2) + ')'
        : 'rgba(209,228,208,' + (.18 + .56 * Math.sin((i + 1) * .37 + t) ** 2) + ')';
      ctx.fillRect(x, y, i % 5 === 0 ? 2.8 : 1.5, 1.7);
    }
  }

  function shatter(t, cx, cy, r) {
    const p = clamp((t - impact) / .96);
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < profile.shards; i++) {
      const a = i * 2.39996, d = r * .42 + ease(p) * (r * (.74 + (i % 11) * .25)), s = (1 - p) * (4.2 + i % 13);
      ctx.save();
      ctx.translate(Math.cos(a) * d, Math.sin(a) * d);
      ctx.rotate(a + p * (i % 5 - 2) * 1.85);
      ctx.globalAlpha = (1 - p) * .88;
      ctx.fillStyle = ur
        ? 'hsl(' + ((i * 43 + p * 36) % 360) + ' 82% 78%)'
        : gold ? (i % 3 === 0 ? '#fff5c0' : '#eab159') : tier === 'SR' ? '#ceadff' : '#98dbca';
      ctx.beginPath();
      ctx.moveTo(-s, 0);
      ctx.lineTo(s * .36, -s * .40);
      ctx.lineTo(s * 1.85, s * .20);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function signature(t) {
    const p = clamp((t - impact) / 2.4);
    ctx.save();
    ctx.globalAlpha = Math.min(1, p * 4) * .78;
    for (let i = 0; i < 18; i++) {
      const x = ((i * .131 + p * .12) % 1) * w, y = ((i * .193 + 1 - p * .24) % 1) * h;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(i + p * 2) * .48);
      ctx.fillStyle = ur ? 'hsl(' + ((i * 37 + t * 22) % 360) + ' 82% 83%)' : i % 2 ? '#f2ca80' : '#ffe8b3';
      const s = 3.2 + i % 5;
      if (card.id === 'zhuangzi') {
        const fw = s * (.55 + Math.abs(Math.cos(t * 4.2 + i)) * .68);
        ctx.beginPath();
        ctx.ellipse(-fw * .55, -s * .22, fw, s * .54, .54, 0, tau);
        ctx.ellipse(fw * .55, -s * .22, fw, s * .54, -.54, 0, tau);
        ctx.fill();
      } else if (card.id === 'nietzsche') {
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.9); ctx.lineTo(s * .42, -s * .42); ctx.lineTo(s * 1.9, 0);
        ctx.lineTo(s * .42, s * .42); ctx.lineTo(0, s * 1.9); ctx.lineTo(-s * .42, s * .42);
        ctx.lineTo(-s * 1.9, 0); ctx.lineTo(-s * .42, -s * .42); ctx.closePath();
        ctx.fill();
      } else if (card.id === 'descartes') {
        ctx.beginPath(); ctx.moveTo(-s, -s * .5); ctx.lineTo(s * .8, -s * .8); ctx.lineTo(s, s * .5); ctx.lineTo(-s * .6, s); ctx.closePath(); ctx.fill();
      } else if (card.id === 'epicurus') {
        ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -s * 1.3, s * 1.5, 0); ctx.quadraticCurveTo(0, s, -s, 0); ctx.fill();
      } else if (card.id === 'mozi') {
        ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.2; ctx.rotate(t * .25);
        ctx.beginPath(); ctx.arc(0, 0, s * 1.4, 0, tau); ctx.moveTo(-s * 1.4, 0); ctx.lineTo(s * 1.4, 0); ctx.moveTo(0, -s * 1.4); ctx.lineTo(0, s * 1.4); ctx.stroke();
      } else {
        ctx.fillRect(-s * .18, -s * 1.4, s * .34, s * 2.8);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function rings(elapsed, cx, cy, r) {
    const violet = tier === 'SR', count = violet ? 3 : 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineWidth = violet ? 1.9 : 1.4;
    ctx.strokeStyle = violet ? '#d6baff' : '#a3efce';
    for (let i = 0; i < count; i++) {
      const p = ease((elapsed - i * .08) / .64);
      if (!p) continue;
      const radius = r * (.30 + p * (1.02 + i * .15));
      ctx.globalAlpha = (1 - .7 * p) * .84;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, radius * (violet ? .54 : .96), i * 1.04 + elapsed * .32, 0, tau);
      ctx.stroke();
    }
    ctx.restore();
  }

  function goldRays(elapsed, cx, cy, r) {
    const p = ease(elapsed / .44);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalCompositeOperation = 'screen';
    ctx.rotate(elapsed * .085);
    for (let i = 0; i < 24; i++) {
      ctx.rotate(tau / 24);
      const reach = r * (1.14 + (i % 5) * .50) * p;
      const ray = ctx.createLinearGradient(0, -r * .46, 0, -Math.max(r * .47, reach));
      ray.addColorStop(0, '#edc37500');
      ray.addColorStop(.32, '#ffd9825c');
      ray.addColorStop(1, '#edc37500');
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(0, -r * .46);
      ctx.lineTo(-reach * .026, -reach);
      ctx.lineTo(reach * .044, -reach);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function prismHalo(t, cx, cy, r) {
    const age = t - impact, enter = ease(age / .62);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalCompositeOperation = 'screen';
    const hues = [168, 204, 262, 320, 40];
    const radius = r * (.68 + .54 * enter);
    for (let i = 0; i < 36; i++) {
      const a = i * tau / 36 + age * .072, span = tau / 36;
      const light = .20 + .48 * Math.pow(.5 + .5 * Math.cos(a * 3 - age * 2.7), 3);
      const outer = radius * (1.03 + .15 * Math.sin(i * 7.1) ** 2), inner = radius * (.85 + .06 * Math.sin(i * 2.4));
      const polar = (distance, angle) => [Math.cos(angle) * distance, Math.sin(angle) * distance];
      const A = polar(outer, a), B = polar(outer, a + span * .92), C = polar(inner, a + span * .5);
      const hue = hues[Math.floor(i * 5 / 36)];
      const sheen = ctx.createLinearGradient(...A, ...C);
      sheen.addColorStop(0, 'hsla(' + hue + ',92%,81%,' + light * enter + ')');
      sheen.addColorStop(.45, 'hsla(' + ((hue + 28) % 360) + ',80%,68%,' + light * .54 * enter + ')');
      sheen.addColorStop(1, 'hsla(' + hue + ',70%,57%,0)');
      ctx.fillStyle = sheen;
      ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.lineTo(...C); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'hsla(' + hue + ',88%,86%,' + (light + .14) * enter + ')';
      ctx.lineWidth = i % 4 === 0 ? 1.8 : .75;
      ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const a = age * .21 + i * tau / 3, hue = hues[i * 2];
      ctx.strokeStyle = 'hsla(' + hue + ',78%,80%,' + .28 * enter + ')';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.14, radius * (.78 + i * .06), a, a + .1, a + 3.6);
      ctx.stroke();
    }
    ctx.restore();
  }

  let hiddenAt = 0;
  function visibility() {
    if (document.hidden) { hiddenAt = performance.now(); cancelAnimationFrame(frame); stopTrack?.(); stopAccent?.(); return; }
    if (start && hiddenAt) { start += performance.now() - hiddenAt; sound.activate(); syncSound((performance.now() - start) / 1000); }
    hiddenAt = 0;
    if (!stopped) frame = requestAnimationFrame(paint);
  }
  document.addEventListener('visibilitychange', visibility);

  function cleanup() {
    stopped = true;
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', size);
    document.removeEventListener('visibilitychange', visibility);
    stage.style.transform = '';
    stopTrack?.();
    stopAccent?.();
    landing.hidden = true;
  }
  function finish() { if (!stopped) { cleanup(); done(); } }

  // Grade crest lands right after impact; Philosopher's Name rises on the answering harmonic (+0.30s for SSR/UR)
  const sigilAt = impact + (gold ? .04 : .02);
  const nameAt = impact + (gold ? .30 : .04);

  function announce() {
    if (!named) {
      named = true;
      onName?.();
      if (ink === 3 && !reduced) stopAccent = sound.play('ink');
    }
  }

  function advance() {
    if (stopped) return;
    const now = performance.now();
    // Brief protection right after snapping into a brand-new SSR/UR so mashing N,N never swallows gold by mistake
    if (gold && isNew && snappedAt && now - snappedAt < 180) return;
    if (named || reduced) { finish(); return; }
    const elapsed = start ? (now - start) / 1000 : 0;
    fastReveal = true;
    snappedAt = now;
    if (elapsed < impact) {
      start = now - impact * 1000;
      syncSound(impact);
    }
    cancelAnimationFrame(frame);
    paint(now);
  }

  let prevNow = 0;
  function paint(now) {
    if (stopped) return;
    if (!start) { start = now; prevNow = now; syncSound(0); }
    const dt = Math.min(.05, Math.max(0, (now - prevNow) / 1000));
    prevNow = now;
    const t = (now - start) / 1000;

    if (reduced) {
      announce();
      splash.style.opacity = label.style.opacity = grade.style.opacity = '1';
      label.style.transform = grade.style.transform = splash.style.transform = 'none';
      canvas.style.opacity = '0';
      if (t >= duration) finish(); else frame = requestAnimationFrame(paint);
      return;
    }

    if (!hitFelt && t >= impact) {
      hitFelt = true;
      if (gold) {
        trauma = ur ? .85 : .62;
        if (t - impact < .16) navigator.vibrate?.(ur ? [24, 40, 38, 30, 45] : [20, 45, 32]);
      } else if (tier === 'SR') {
        trauma = .28;
      }
    }

    if (trauma > 0) {
      trauma = Math.max(0, trauma - dt * 2.8);
      const shake = trauma * trauma;
      const sx = Math.sin(t * 47) * 7 * shake, sy = Math.cos(t * 59) * 5 * shake;
      stage.style.transform = shake > .002 ? 'translate(' + sx.toFixed(2) + 'px,' + sy.toFixed(2) + 'px)' : '';
    }

    const cx = w * .5, cy = h * .47, r = Math.min(w * .31, h * .32, 280);
    if (ctx) {
      ctx.setTransform(pixel, 0, 0, pixel, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (t < impact) {
        // Sudden stage darkening at 0.28s for SSR/UR so the golden/prism rim blazes out of obsidian night!
        if (gold && t > .26) {
          const night = ease((t - .26) / .38) * .78;
          ctx.fillStyle = 'rgba(3, 8, 11, ' + night + ')';
          ctx.fillRect(0, 0, w, h);
        }
        const hushDim = gold ? clamp((t - 1.10) / .22) * .55 : 0;
        ctx.save();
        ctx.globalAlpha = 1 - hushDim;
        orbit(t, r, cx, cy);
        motes(t, cx, cy, r);
        ctx.restore();
      } else {
        const elapsed = t - impact, show = ease(elapsed / (gold ? .40 : .22));
        splash.style.opacity = String(show);
        splash.style.transform = 'scale(' + (1 + (1 - show) * .12 + .022 * (1 - clamp(elapsed / 2.2))) + ')';
        if (elapsed < .98) shatter(t, cx, cy, r);
        if (gold && elapsed < .45) {
          const bloom = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * .72);
          bloom.addColorStop(0, ur ? 'rgba(242,248,255,' + (.90 * (1 - show)) + ')' : 'rgba(255,241,192,' + (.88 * (1 - show)) + ')');
          bloom.addColorStop(.5, ur ? 'rgba(182,150,255,' + (.35 * (1 - show)) + ')' : 'rgba(238,168,78,' + (.28 * (1 - show)) + ')');
          bloom.addColorStop(1, 'rgba(238,159,83,0)');
          ctx.fillStyle = bloom;
          ctx.fillRect(0, 0, w, h);
        }
        if (ur) prismHalo(t, cx, h * .50, r);
        else if (gold) goldRays(elapsed, cx, h * .50, r);
        else if (tier === 'R' || tier === 'SR') rings(elapsed, cx, h * .50, r);
        if (gold) signature(t);
      }
    } else if (t >= impact) splash.style.opacity = '1';

    if (fastReveal || t >= nameAt) announce();
    const sigil = fastReveal ? 1 : ease((t - sigilAt) / (gold ? .18 : .13));
    const lettering = fastReveal ? 1 : ease((t - nameAt) / (gold ? .28 : .12));
    grade.style.opacity = String(sigil);
    grade.style.transform = 'scale(' + (1 + (1 - sigil) * .45) + ')';
    label.style.opacity = String(lettering);
    label.style.transform = 'translateY(' + (1 - lettering) * 20 + 'px)';

    const closing = gold ? .50 : .21, progress = clamp((t - duration + closing) / closing);
    if (progress > 0) {
      const p = progress * progress * (3 - 2 * progress), d = destination;
      if (!landed) { landed = true; onLand?.(); }
      landing.hidden = false;
      splash.style.opacity = String(1 - p);
      canvas.style.opacity = String(1 - p);
      stage.style.background = 'rgba(8,20,19,' + (.92 * (1 - p)) + ')';
      const cardH = Math.min(h * .48, w * .92, 380), cardW = cardH * .66;
      landing.style.left = ((w - cardW) * .5 * (1 - p) + d.left * p) + 'px';
      landing.style.top = ((h - cardH) * .5 * (1 - p) + d.top * p) + 'px';
      landing.style.width = cardW + (d.width - cardW) * p + 'px';
      landing.style.height = cardH + (d.height - cardH) * p + 'px';
      landing.style.opacity = String(Math.min(1, p * 9) * (1 - clamp((p - .78) / .22)));
      label.style.opacity = grade.style.opacity = String(1 - clamp(p * 4));
    }
    if (t >= duration) { finish(); return; }
    frame = requestAnimationFrame(paint);
  }

  frame = requestAnimationFrame(paint);
  return {stop: cleanup, advance};
}
