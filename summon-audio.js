'use strict';

function createSummonAudio(enabled) {
  const BASE_BGM = .14;
  let context, decoded, decoding, resuming;
  let bgmSource = null, bgmGain = null, bgmPending = false;
  const active = new Set();

  function preload() {
    if (!enabled() || decoded || decoding) return decoding;
    try {
      const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const decoder = context || (Offline && new Offline(2, 1, 44100));
      if (!decoder) return;
      const bytes = Uint8Array.from(atob(SUMMON_MP3), char => char.charCodeAt(0));
      decoding = decoder.decodeAudioData(bytes.buffer).then(buffer => {
        decoded = buffer;
        return buffer;
      }).catch(() => null).finally(() => { decoding = null; });
    } catch { /* The graphic reveal also works without a decoder. */ }
    return decoding;
  }

  function activate() {
    if (!enabled() || document.hidden) return;
    try {
      context ||= new (window.AudioContext || window.webkitAudioContext)();
      if (context.state !== 'running' && !resuming)
        resuming = context.resume().catch(() => {}).finally(() => { resuming = null; });
      preload();
    } catch { /* Audio output is optional. */ }
  }

  function startBgm() {
    if (!enabled() || document.hidden || !SUMMON_REGIONS.bgm || bgmSource || bgmPending) return;
    activate();
    if (!context) return;
    bgmPending = true;
    Promise.all([decoded || preload(), resuming]).then(([buffer]) => {
      bgmPending = false;
      if (!buffer || bgmSource || !enabled() || document.hidden || context.state !== 'running') return;
      const [begin, , loopIn, loopOut] = SUMMON_REGIONS.bgm;
      const now = context.currentTime;
      const src = context.createBufferSource();
      const gain = context.createGain();
      src.buffer = buffer;
      src.loop = true;
      if (loopIn && loopOut) {
        src.loopStart = loopIn;
        src.loopEnd = loopOut;
      }
      gain.gain.setValueAtTime(0, now);
      gain.gain.setTargetAtTime(BASE_BGM, now, .45);
      src.connect(gain).connect(context.destination);
      src.onended = () => {
        if (bgmSource === src) { bgmSource = null; bgmGain = null; }
        src.disconnect();
        gain.disconnect();
      };
      bgmSource = src;
      bgmGain = gain;
      src.start(now, loopIn || begin);
    });
  }

  function stopBgm() {
    bgmPending = false;
    if (!bgmSource || !context) return;
    const src = bgmSource, gain = bgmGain;
    bgmSource = null; bgmGain = null;
    const now = context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0, now, .015);
    src.stop(now + .05);
  }

  function duck(holdSeconds = 1.6, floor = .018, delaySeconds = .22) {
    if (!bgmGain || !context || !enabled()) return;
    const now = context.currentTime;
    const dropAt = now + Math.max(0, delaySeconds);
    bgmGain.gain.cancelScheduledValues(now);
    bgmGain.gain.setTargetAtTime(BASE_BGM * floor, dropAt, .07);
    bgmGain.gain.setTargetAtTime(BASE_BGM, dropAt + Math.max(.2, holdSeconds), .55);
  }

  function restoreBgm() {
    if (!bgmGain || !context || !enabled()) return;
    const now = context.currentTime;
    bgmGain.gain.cancelScheduledValues(now);
    bgmGain.gain.setTargetAtTime(BASE_BGM, now, .28);
  }

  function play(region, offset = 0) {
    if (!context || !enabled() || document.hidden || !SUMMON_REGIONS[region]) return;
    const requested = performance.now();
    let source, envelope;
    function stop() {
      if (!active.delete(stop) || !source) return;
      const now = context.currentTime;
      envelope.gain.cancelScheduledValues(now);
      envelope.gain.setTargetAtTime(0, now, .006);
      source.stop(now + .03);
    }
    active.add(stop);
    Promise.all([decoded || preload(), resuming]).then(([buffer]) => {
      const [begin, duration] = SUMMON_REGIONS[region];
      // Late decode or a slow first frame must not play the beginning over a later image.
      const elapsed = offset + (performance.now() - requested) / 1000;
      if (!buffer || !active.has(stop) || !enabled() || document.hidden ||
          context.state !== 'running' || elapsed >= duration) {
        active.delete(stop);
        return;
      }
      const now = context.currentTime;
      source = context.createBufferSource();
      source.buffer = buffer;
      envelope = context.createGain();
      envelope.gain.setValueAtTime(0, now);
      envelope.gain.linearRampToValueAtTime(.92, now + .006);
      source.connect(envelope).connect(context.destination);
      source.onended = () => {
        active.delete(stop);
        source.disconnect();
        envelope.disconnect();
      };
      source.start(now, begin + elapsed, duration - elapsed);
    });
    return stop;
  }

  function stopCues() {
    for (const stop of active) stop();
    restoreBgm();
  }

  function stopAll() {
    for (const stop of active) stop();
    stopBgm();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAll();
  });

  return {preload, activate, startBgm, stopBgm, duck, restoreBgm, play, stopCues, stopAll};
}
