/* ============================================================
 * app.js —— 小小英语岛 · 主逻辑
 * 语音与插画同步：音频 currentTime 驱动逐词高亮与角色表情
 * ============================================================ */
(function () {
  'use strict';
  const D = window.KIDS_DATA;
  const M = window.AUDIO_MANIFEST || { lines: {}, chants: {} };
  const CHAPTERS = D.chapters;
  const BYID = {};
  CHAPTERS.forEach((c) => (BYID[c.id] = c));

  const KEY = 'kids_island_v1';
  const pad2 = (n) => String(n).padStart(2, '0');
  const dayStr = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const todayStr = () => dayStr(new Date());

  /* ---------------- 状态 ---------------- */
  const DEF = {
    settings: { cn: true, auto: true, speed: 1, music: true },
    progress: {},
    days: {},
    streak: { last: '', count: 0 },
    stats: { lines: 0, chants: 0 }
  };
  let S = load();
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
      return {
        settings: Object.assign({}, DEF.settings, raw.settings || {}),
        progress: raw.progress || {},
        days: raw.days || {},
        streak: Object.assign({}, DEF.streak, raw.streak || {}),
        stats: Object.assign({}, DEF.stats, raw.stats || {})
      };
    } catch (e) { return JSON.parse(JSON.stringify(DEF)); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  function chapProg(cid) {
    if (!S.progress[cid]) S.progress[cid] = { heard: {}, chant: false };
    return S.progress[cid];
  }
  function heardCount(cid) { return Object.keys(chapProg(cid).heard).length; }
  function chapDone(cid) { return heardCount(cid) >= BYID[cid].lines.length && chapProg(cid).chant; }
  function today() {
    const k = todayStr();
    if (!S.days[k]) S.days[k] = { listen: 0, read: 0, chant: 0 };
    return S.days[k];
  }
  function touchStreak() {
    const k = todayStr();
    if (S.streak.last === k) return;
    const y = new Date(); y.setDate(y.getDate() - 1);
    S.streak.count = S.streak.last === dayStr(y) ? (S.streak.count || 0) + 1 : 1;
    S.streak.last = k;
    save();
  }

  /* ---------------- 工具 ---------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function toast(msg, ms) {
    const t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t.__t);
    t.__t = setTimeout(() => t.classList.remove('show'), ms || 1600);
  }

  function confetti() {
    const wrap = document.createElement('div');
    wrap.className = 'confetti';
    const colors = ['#FF8A5B', '#FFC94A', '#6FD3C0', '#B79CFF', '#FF9BB3', '#7EC8F0'];
    for (let i = 0; i < 26; i++) {
      const b = document.createElement('i');
      b.style.left = Math.random() * 100 + '%';
      b.style.background = colors[i % colors.length];
      b.style.animationDuration = 1.4 + Math.random() * 1.2 + 's';
      b.style.animationDelay = Math.random() * 0.5 + 's';
      wrap.appendChild(b);
    }
    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 3200);
  }

  function syllableGuess(w) {
    const s = w.toLowerCase().replace(/[^a-z]/g, '');
    const m = s.match(/[aeiouy]+/g);
    return Math.max(1, m ? m.length : 1);
  }
  /** 时长表缺失时，按音节数粗估逐词时间，保证高亮仍然跟得上 */
  function fallbackMarks(text, dur) {
    const ws = text.split(/\s+/).filter(Boolean);
    const wt = ws.map((w) => 0.12 + 0.17 * syllableGuess(w));
    const sum = wt.reduce((a, b) => a + b, 0) || 1;
    let acc = 0;
    return ws.map((w, i) => {
      const s = (acc / sum) * dur;
      acc += wt[i];
      return { w, s, e: (acc / sum) * dur };
    });
  }

  /* ---------------- 音频 ---------------- */
  const player = $('#player');
  let playing = false;
  let curMeta = null;

  const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA=';
  function unlockAudio() {
    // 关键：先清掉 data-src，否则回到章节时 setSrc() 会误判"同一个文件"而跳过，
    // 结果播放的是这段静音——iOS 微信里表现为"切页回来就没声音了"。
    try { player.removeAttribute('data-src'); player.src = SILENT; player.load(); } catch (e) {}
    safePlay(player);
    setTimeout(() => { try { if (player.paused !== false) player.pause(); } catch (e) {} }, 30);
  }
  document.addEventListener('WeixinJSBridgeReady', unlockAudio, false);

  /** play() 在部分 WebView 上返回值不一致，统一兜住，避免 .catch 报错 */
  function safePlay(el, onFail) {
    try {
      const p = el.play();
      if (p && typeof p.then === 'function') p.catch(() => onFail && onFail());
    } catch (e) { if (onFail) onFail(); }
  }

  function setSrc(url) {
    if (player.getAttribute('data-src') === url) return;
    player.setAttribute('data-src', url);
    player.src = url;
    try { player.load(); } catch (e) {}
  }

  function playClip(url, onEnd, quietFail) {
    stopTick();
    setSrc(url);
    player.playbackRate = S.settings.speed;
    player.__onEnd = onEnd || null;
    safePlay(player, () => setTimeout(() => safePlay(player, () => {
      setPlayIcon(false);
      setChantIcon(false);
      if (!quietFail) toast('点一下播放键再试试 🔊');
    }), 120));
    playing = true;
    startTick();
  }

  // 兜底同步：即使 rAF 被系统节流，timeupdate 也会推进高亮
  player.addEventListener('timeupdate', () => {
    if (curMeta) syncWords(player.currentTime);
  });

  player.addEventListener('ended', () => {
    playing = false;
    stopTick();
    const cb = player.__onEnd;
    player.__onEnd = null;
    if (cb) cb();
  });
  player.addEventListener('error', () => {
    if (player.getAttribute('data-src') === SILENT) return;
    toast('音频没加载出来，检查一下网络～');
    playing = false;
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { try { player.pause(); } catch (e) {} playing = false; stopTick(); Music.stop(); }
  });

  /* ---------------- 逐词同步 ---------------- */
  let raf = null;
  let lastWordIdx = -99;
  let wordNodes = [];

  function startTick() {
    stopTick();
    const loop = () => {
      if (!playing) { raf = null; return; }
      syncWords(player.currentTime);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }
  function stopTick() { if (raf) cancelAnimationFrame(raf); raf = null; }

  function syncWords(t) {
    if (!curMeta || !curMeta.words || !wordNodes.length) return;
    const ws = curMeta.words;
    let idx = -1;
    for (let i = 0; i < ws.length; i++) if (t >= ws[i].s - 0.03) idx = i;
    if (idx === lastWordIdx) return;
    lastWordIdx = idx;
    wordNodes.forEach((n, i) => n.classList.toggle('on', i === idx));
  }

  /* ---------------- 插画 ---------------- */
  function renderScene(chapter, line) {
    const host = $('#sceneHost');
    const stage = $('#stage');
    try {
      host.innerHTML = window.SCENES.build(chapter, line || null);
    } catch (e) {
      host.innerHTML = '';
      return;
    }
    const fx = (line && line.fx) || 'none';
    stage.setAttribute('data-fx', fx);
    const layer = $('#fxLayer');
    // 特效已经画在 build() 生成的 svg 里，这里只同步 data-fx 供 CSS 使用，避免重复注入
  if (layer) layer.innerHTML = '';

    const cast = host.querySelector('.cast');
    if (cast && line) cast.setAttribute('data-speaker', line.who);

    $$('.ch', host).forEach((ch) => {
      const kind = ch.getAttribute('data-kind');
      const face = ch.getAttribute('data-face');
      const isSpeaker = !!(line && kind === line.who);
      if (ch.parentNode && ch.parentNode.classList) ch.parentNode.classList.toggle('speaking', isSpeaker);
      let motion = 'idle';
      if (face === 'sleep') motion = 'sleep';
      else if (isSpeaker) motion = fx === 'wave' ? 'wave' : 'bounce';
      else if (face === 'happy') motion = 'sway';
      ch.setAttribute('data-motion', motion);
    });
  }

  /* ---------------- 对话学习 ---------------- */
  const L = { cid: null, idx: 0 };

  function metaFor(cid, i) {
    const m = M.lines[`${cid}-${i}`];
    const text = BYID[cid].lines[i].en;
    if (m && m.words && m.words.length === text.split(/\s+/).filter(Boolean).length) return m;
    const dur = (m && m.dur) || Math.max(1.6, text.split(/\s+/).length * 0.45);
    return { dur, file: (m && m.file) || `audio/${cid}-${i}.mp3`, words: fallbackMarks(text, dur) };
  }

  function openChapter(cid, idx) {
    L.cid = cid;
    L.idx = typeof idx === 'number' ? idx : 0;
    const c = BYID[cid];
    $('#learnEn').textContent = c.title;
    $('#learnCn').textContent = c.cn;
    go('learn');
    showLine(L.idx, true);
  }

  function renderPills() {
    const c = BYID[L.cid];
    const heard = chapProg(L.cid).heard;
    $('#pills').innerHTML = c.lines
      .map((_, i) => `<span class="pill ${i === L.idx ? 'on' : heard[i] ? 'heard' : ''}"></span>`)
      .join('');
  }

  function showLine(i, autoplay) {
    const c = BYID[L.cid];
    const line = c.lines[i];
    L.idx = i;
    curMeta = metaFor(L.cid, i);
    lastWordIdx = -99;

    renderScene(c, line);

    const sp = D.speakers[line.who] || { name: line.who, color: '#FF8A5B' };
    const who = $('#who');
    who.textContent = sp.name;
    who.style.background = sp.color;

    const words = line.en.split(/\s+/).filter(Boolean);
    wordNodes = words.map((w) => {
      const n = document.createElement('span');
      n.className = 'w';
      n.textContent = w;
      return n;
    });
    const enLine = $('#enLine');
    enLine.innerHTML = '';
    wordNodes.forEach((n, wi) => { n.dataset.i = wi; enLine.appendChild(n); });

    $('#cnLine').textContent = line.cn;
    $('#cnLine').classList.toggle('hide', !S.settings.cn);
    renderPills();

    if (autoplay) playLine();
    else markHeard(L.cid, i, 'listen');
  }

  function playLine() {
    const url = (curMeta && curMeta.file) || `audio/${L.cid}-${L.idx}.mp3`;
    setPlayIcon(true);
    playClip(url, () => {
      markHeard(L.cid, L.idx, 'listen');
      if (S.settings.auto) {
        setTimeout(() => {
          if (L.idx < BYID[L.cid].lines.length - 1) showLine(L.idx + 1, true);
          else toast('这一章听完了，去唱儿歌吧 🎵');
        }, 420);
      } else {
        setPlayIcon(false);
      }
    });
  }

  function markHeard(cid, i, kind) {
    const p = chapProg(cid);
    if (!p.heard[i]) {
      p.heard[i] = 1;
      S.stats.lines = (S.stats.lines || 0) + 1;
    }
    if (kind === 'read') { today().read++; }
    else { today().listen++; }
    touchStreak();
    save();
    renderPills();
  }

  function setPlayIcon(p) {
    const b = $('#btnPlay');
    if (!b) return;
    b.textContent = p ? '❚❚' : '▶';
    b.classList.toggle('playing', !!p);
  }

  function stopPlay() {
    try { player.pause(); } catch (e) {}
    playing = false;
    stopTick();
    setPlayIcon(false);
  }

  $('#btnPlay').addEventListener('click', () => {
    if (playing && !player.paused) { stopPlay(); return; }
    if (player.currentTime > 0.25 && player.getAttribute('data-src') === (curMeta && curMeta.file)) {
      safePlay(player); playing = true; startTick(); setPlayIcon(true);
    } else {
      playLine();
    }
  });
  $('#btnPrev').addEventListener('click', () => {
    if (L.idx > 0) { stopPlay(); showLine(L.idx - 1, true); }
    else toast('已经是第一句啦');
  });
  $('#btnNext').addEventListener('click', () => {
    if (L.idx < BYID[L.cid].lines.length - 1) { stopPlay(); showLine(L.idx + 1, true); }
    else toast('已经是最后一句啦');
  });
  $('#btnRepeat').addEventListener('click', () => {
    if (!curMeta) return;
    try { player.currentTime = Math.max(0, (curMeta.words[0] ? curMeta.words[0].s : 0) - 0.15); } catch (e) {}
    player.playbackRate = S.settings.speed;
    safePlay(player);
    playing = true; startTick(); setPlayIcon(true);
  });

  // 点单词：只播这一个词的区间
  $('#enLine').addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('.w') : null;
    if (!t || !curMeta || !curMeta.words) return;
    const i = +t.dataset.i;
    const w = curMeta.words[i];
    if (!w) return;
    try { player.pause(); } catch (e2) {}
    setSrc(curMeta.file || `audio/${L.cid}-${L.idx}.mp3`);
    try { player.currentTime = Math.max(0, w.s - 0.06); } catch (e2) {}
    player.playbackRate = S.settings.speed;
    safePlay(player);
    playing = true;
    startTick();
    wordNodes.forEach((n, k) => n.classList.toggle('on', k === i));
    lastWordIdx = i;
    const stopAt = w.e + 0.14;
    const iv = setInterval(() => {
      if (player.currentTime >= stopAt || player.paused) {
        clearInterval(iv);
        if (!player.paused) { try { player.pause(); } catch (e3) {} }
        playing = false; stopTick(); setPlayIcon(false);
      }
    }, 40);
  });

  $('#chipCn').addEventListener('click', () => {
    S.settings.cn = !S.settings.cn; save();
    $('#cnLine').classList.toggle('hide', !S.settings.cn);
    syncSwitches();
  });
  $('#chipAuto').addEventListener('click', () => {
    S.settings.auto = !S.settings.auto; save();
    syncSwitches();
  });
  $('#chipSlow').addEventListener('click', () => {
    S.settings.speed = S.settings.speed === 1 ? 0.8 : 1; save();
    player.playbackRate = S.settings.speed;
    syncSwitches();
  });

  $('#btnReadDone').addEventListener('click', () => {
    markHeard(L.cid, L.idx, 'read');
    confetti();
    toast('很棒！读一遍就记住啦 👏');
    if (L.idx < BYID[L.cid].lines.length - 1) { stopPlay(); showLine(L.idx + 1, true); }
  });

  $('#btnToChant').addEventListener('click', () => openChant(L.cid));
  $('#learnBack').addEventListener('click', () => { stopPlay(); go('home'); });

  // 左右滑动切句
  (function swipe() {
    const stage = $('#stage');
    let sx = 0, sy = 0, t0 = 0;
    stage.addEventListener('touchstart', (e) => {
      const t = e.touches[0]; sx = t.clientX; sy = t.clientY; t0 = Date.now();
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      const t = e.changedTouches[0];
      const dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) && Date.now() - t0 < 800) {
        if (dx < 0) $('#btnNext').click();
        else $('#btnPrev').click();
      }
    }, { passive: true });
  })();

  /* ---------------- 儿歌 ---------------- */
  const chantState = { cid: null, idx: 0 };

  function openChant(cid) {
    chantState.cid = cid;
    chantState.idx = 0;
    const c = BYID[cid];
    $('#chantEn').textContent = c.chant.title;
    $('#chantCn').textContent = c.chant.cn;
    $('#chantMusic').classList.toggle('off', !S.settings.music);
    renderLyrics();
    go('chant');
    setTimeout(() => playChantLine(true), 150);
  }

  function renderLyrics() {
    const c = BYID[chantState.cid];
    $('#lyrics').innerHTML = c.chant.lines.map((ln, i) => {
      const ws = ln.en.split(/\s+/).filter(Boolean)
        .map((w, k) => `<span class="w" data-l="${i}" data-i="${k}">${esc(w)}</span>`).join(' ');
      return `<div class="lyric ${i === chantState.idx ? 'on' : ''}" data-l="${i}">
        <div class="en en-font">${ws}</div><div class="cn">${esc(ln.cn)}</div></div>`;
    }).join('');
  }

  function chantMeta(i) {
    const m = M.chants[`${chantState.cid}-c${i}`];
    const text = BYID[chantState.cid].chant.lines[i].en;
    const n = text.split(/\s+/).filter(Boolean).length;
    if (m && m.words && m.words.length === n) return m;
    const dur = (m && m.dur) || Math.max(1.6, n * 0.45);
    return { dur, file: (m && m.file) || `audio/${chantState.cid}-c${i}.mp3`, words: fallbackMarks(text, dur) };
  }

  function playChantLine(quietFail) {
    const c = BYID[chantState.cid];
    if (chantState.idx >= c.chant.lines.length) chantState.idx = 0;
    const meta = chantMeta(chantState.idx);
    curMeta = meta;
    lastWordIdx = -99;
    $$('.lyric').forEach((el) => el.classList.toggle('on', +el.dataset.l === chantState.idx));
    wordNodes = $$(`.lyric[data-l="${chantState.idx}"] .w`);
    setChantIcon(true);
    if (S.settings.music) Music.start();
    playClip(meta.file, () => {
      chapProg(chantState.cid).chantHeard = chapProg(chantState.cid).chantHeard || {};
      chapProg(chantState.cid).chantHeard[chantState.idx] = 1;
      save();
      chantState.idx++;
      if (chantState.idx < c.chant.lines.length) {
        setTimeout(playChantLine, 280);
      } else {
        Music.stop();
        chantState.idx = 0;
        setChantIcon(false);
        $$('.lyric').forEach((el) => el.classList.toggle('on', +el.dataset.l === 0));
        toast('整首唱完啦！点「打卡」记录一下 🎉');
      }
    }, quietFail);
  }

  function setChantIcon(p) {
    const b = $('#chantPlay');
    if (!b) return;
    b.textContent = p ? '❚❚' : '▶';
    b.classList.toggle('playing', !!p);
  }

  $('#chantPlay').addEventListener('click', () => {
    if (playing && !player.paused) { stopPlay(); Music.stop(); setChantIcon(false); return; }
    playChantLine();
  });
  $('#chantPrev').addEventListener('click', () => {
    stopPlay(); Music.stop();
    chantState.idx = Math.max(0, chantState.idx - 1);
    playChantLine();
  });
  $('#chantNext').addEventListener('click', () => {
    stopPlay(); Music.stop();
    chantState.idx = Math.min(BYID[chantState.cid].chant.lines.length - 1, chantState.idx + 1);
    playChantLine();
  });
  $('#chantAll').addEventListener('click', () => { stopPlay(); chantState.idx = 0; playChantLine(); });
  $('#chantMusic').addEventListener('click', () => {
    S.settings.music = !S.settings.music; save();
    $('#chantMusic').classList.toggle('off', !S.settings.music);
    if (!S.settings.music) Music.stop();
    else if (playing) Music.start();
    syncSwitches();
  });

  // 儿歌里点单词：单独念这一个词，方便抠发音
  $('#lyrics').addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('.w') : null;
    if (!t || !chantState.cid) return;
    const i = +t.dataset.i;
    const li = +t.dataset.l;
    const meta = chantMeta(li);
    const w = meta.words && meta.words[i];
    if (!w) return;
    Music.stop();
    try { player.pause(); } catch (e2) {}
    setSrc(meta.file);
    try { player.currentTime = Math.max(0, w.s - 0.06); } catch (e2) {}
    player.playbackRate = S.settings.speed;
    safePlay(player);
    playing = true;
    startTick();
    $$(`.lyric[data-l="${li}"] .w`).forEach((n, k) => n.classList.toggle('on', k === i));
    lastWordIdx = i;
    setChantIcon(false);
    const stopAt = w.e + 0.16;
    const iv = setInterval(() => {
      if (player.currentTime >= stopAt || player.paused) {
        clearInterval(iv);
        if (!player.paused) { try { player.pause(); } catch (e3) {} }
        playing = false; stopTick();
      }
    }, 40);
  });
  $('#chantDone').addEventListener('click', () => {
    const p = chapProg(chantState.cid);
    if (!p.chant) { p.chant = true; S.stats.chants = (S.stats.chants || 0) + 1; }
    today().chant++;
    touchStreak(); save();
    confetti(); Music.ding();
    toast('儿歌打卡成功 ⭐️');
    Music.stop();
    setTimeout(() => { stopPlay(); go('home'); }, 800);
  });
  $('#chantBack').addEventListener('click', () => { stopPlay(); Music.stop(); go('learn'); });

  /* ---------------- 伴奏（WebAudio 实时生成，无需音频文件） ---------------- */
  const Music = (function () {
    let ctx = null, timer = null, step = 0, nextTime = 0, master = null;
    const BPM = 92, STEP = 60 / BPM / 2;
    const chords = [
      [261.63, 329.63, 392.00, 523.25],
      [220.00, 261.63, 329.63, 440.00],
      [174.61, 261.63, 349.23, 523.25],
      [196.00, 293.66, 392.00, 493.88]
    ];
    const pattern = [0, 2, 1, 3, 0, 2, 3, 1];
    function ensure() {
      if (ctx) return ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
      master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);
      return ctx;
    }
    function note(freq, t, dur, vol, type) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'triangle';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + dur + 0.02);
    }
    function schedule() {
      while (nextTime < ctx.currentTime + 0.3) {
        const bar = Math.floor(step / 8) % 4;
        const chord = chords[bar];
        note(chord[pattern[step % 8]] * 2, nextTime, 0.4, 0.07, 'triangle');
        if (step % 8 === 0) note(chord[0] / 2, nextTime, 0.85, 0.05, 'sine');
        if (step % 8 === 2) note(chord[1] * 2, nextTime + 0.05, 0.26, 0.03, 'sine');
        nextTime += STEP;
        step++;
      }
    }
    return {
      start() {
        if (!ensure()) return;
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
        if (timer) return;
        step = 0;
        nextTime = ctx.currentTime + 0.06;
        try {
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), ctx.currentTime);
          master.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 0.5);
        } catch (e) {}
        timer = setInterval(schedule, 90);
        schedule();
      },
      stop() {
        if (!ctx) return;
        if (timer) { clearInterval(timer); timer = null; }
        try {
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), ctx.currentTime);
          master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
        } catch (e) {}
      },
      ding() {
        if (!ensure()) return;
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
        const t = ctx.currentTime;
        [880, 1318.5].forEach((f, i) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine'; o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, t + i * 0.09);
          g.gain.exponentialRampToValueAtTime(0.16, t + i * 0.09 + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.5);
          o.connect(g); g.connect(ctx.destination);
          o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.6);
        });
      }
    };
  })();

  /* ---------------- 首页 ---------------- */
  let todayChap = null;

  function updateHome() {
    $('#streakNum').textContent = S.streak.count || 0;
    const t = today();
    const doneN = [t.listen, t.read, t.chant].filter((x) => x > 0).length;
    $('#taskCount').textContent = doneN + '/3';
    $$('.task').forEach((el) => el.classList.toggle('done', t[el.dataset.task] > 0));

    let pick = null;
    for (const c of CHAPTERS) { if (!chapDone(c.id)) { pick = c; break; } }
    if (!pick) pick = CHAPTERS[new Date().getDate() % CHAPTERS.length];
    todayChap = pick;
    $('#startToday').textContent = `开始学习 · 第 ${pick.no} 章 ${pick.cn}`;

    const grid = $('#chapGrid');
    grid.innerHTML = '';
    CHAPTERS.forEach((c) => {
      const el = document.createElement('button');
      el.className = 'chap' + (chapDone(c.id) ? ' finished' : '');
      const pct = Math.round((heardCount(c.id) / c.lines.length) * 100);
      el.innerHTML = `<div class="thumb">${window.SCENES.build(c, null)}<span class="no">CH${c.no}</span></div>
        <div class="meta">
          <div class="en en-font">${esc(c.title)}</div>
          <div class="cn">${esc(c.cn)} · ${c.lines.length} 句 · 🎵</div>
          <div class="bar"><i style="width:${pct}%"></i></div>
        </div>`;
      el.addEventListener('click', () => {
        const p = chapProg(c.id);
        let start = 0;
        for (let i = 0; i < c.lines.length; i++) { if (!p.heard[i]) { start = i; break; } }
        openChapter(c.id, start);
      });
      grid.appendChild(el);
    });

    const learned = CHAPTERS.filter((c) => chapDone(c.id)).length;
    $('#chapSum').textContent = `${learned}/6 个场景已学完`;
    $('#wordCount').textContent = CHAPTERS.reduce((a, c) => a + c.words.length, 0);
    syncSwitches();
    syncStats();
  }

  function syncStats() {
    const learned = CHAPTERS.filter((c) => chapDone(c.id)).length;
    $('#stChap').textContent = `${learned} / 6 个场景`;
    const n = $('#stChapN');
    if (n) n.textContent = learned;
    $('#stLines').textContent = S.stats.lines || 0;
    $('#stChant').textContent = S.stats.chants || 0;
    $('#stStreak').textContent = (S.streak.count || 0) + ' 天';
  }

  function syncSwitches() {
    const set = (sel, v) => { const el = $(sel); if (el) el.classList.toggle('on', !!v); };
    set('#swCn', S.settings.cn);
    set('#swAuto', S.settings.auto);
    set('#swMusic', S.settings.music);
    set('#chipCn', S.settings.cn);
    set('#chipAuto', S.settings.auto);
    set('#chipSlow', S.settings.speed !== 1);
    $$('#segSpeed button').forEach((b) => b.classList.toggle('on', +b.dataset.v === S.settings.speed));
    const m = $('#chantMusic');
    if (m) m.classList.toggle('off', !S.settings.music);
  }

  $('#startToday').addEventListener('click', () => {
    unlockAudio();
    if (!todayChap) return;
    const p = chapProg(todayChap.id);
    let start = 0;
    for (let i = 0; i < todayChap.lines.length; i++) { if (!p.heard[i]) { start = i; break; } }
    openChapter(todayChap.id, start);
  });

  /* ---------------- 单词卡 ---------------- */
  const CHAP_COLOR = { morning: '#FF8A5B', breakfast: '#FFC94A', kindergarten: '#7EC8F0', playground: '#6FD3C0', animal: '#FF9BB3', bedtime: '#B79CFF' };

  function buildWordIndex() {
    const list = [];
    CHAPTERS.forEach((c) => {
      c.words.forEach((w) => {
        let ref = null;
        const target = w.w.toLowerCase().replace(/[^a-z']/g, '');
        for (let i = 0; i < c.lines.length && !ref; i++) {
          const meta = M.lines[`${c.id}-${i}`];
          if (!meta || !meta.words) continue;
          meta.words.forEach((mw) => {
            if (!ref && mw.w.toLowerCase().replace(/[^a-z']/g, '') === target) ref = { file: meta.file, s: mw.s, e: mw.e };
          });
        }
        if (!ref && M.lines[`${c.id}-0`]) {
          const meta = M.lines[`${c.id}-0`];
          ref = { file: meta.file, s: 0, e: Math.min(1.1, meta.dur) };
        }
        list.push({ w: w.w, ipa: w.ipa, cn: w.cn, cid: c.id, chap: c.cn, color: CHAP_COLOR[c.id] || '#6FD3C0', ref });
      });
    });
    return list;
  }

  function renderWords() {
    const box = $('#wordList');
    box.innerHTML = '';
    const groups = {};
    buildWordIndex().forEach((w) => (groups[w.cid] = groups[w.cid] || []).push(w));
    CHAPTERS.forEach((c) => {
      const items = groups[c.id];
      if (!items || !items.length) return;
      const h = document.createElement('div');
      h.className = 'sec-title';
      h.innerHTML = `${esc(c.cn)} <small>${esc(c.title)} · 点一下听发音</small>`;
      box.appendChild(h);
      const g = document.createElement('div');
      g.className = 'wgrid';
      box.appendChild(g);
      items.forEach((w) => {
        const card = document.createElement('div');
        card.className = 'wcard';
        card.innerHTML = `<span class="wtag" style="background:${w.color}">${esc(w.chap)}</span>
          <div class="w-en en-font">${esc(w.w)}</div>
          <div class="w-ipa">${esc(w.ipa)}</div>
          <div class="w-cn">${esc(w.cn)}</div>`;
        card.addEventListener('click', () => {
          if (!w.ref) { toast('这个单词暂时没有音频'); return; }
          try { player.pause(); } catch (e) {}
          playing = false; stopTick(); setPlayIcon(false);
          const a = new window.Audio(w.ref.file);
          a.playbackRate = S.settings.speed;
          const go2 = () => {
            try { a.currentTime = Math.max(0, w.ref.s - 0.08); } catch (e) {}
            safePlay(a, () => setTimeout(() => safePlay(a), 150));
            const stopAt = w.ref.e + 0.16;
            const iv = setInterval(() => {
              if (a.currentTime >= stopAt || a.paused) { clearInterval(iv); try { a.pause(); } catch (e) {} }
            }, 40);
          };
          a.addEventListener('loadedmetadata', go2, { once: true });
          setTimeout(go2, 400);
          card.classList.add('hit');
          setTimeout(() => card.classList.remove('hit'), 180);
        });
        g.appendChild(card);
      });
    });
  }

  /* ---------------- 家长页 ---------------- */
  $('#segSpeed').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    S.settings.speed = +b.dataset.v; save();
    player.playbackRate = S.settings.speed;
    syncSwitches();
  });
  const bindSwitch = (sel, key, after) => {
    const el = $(sel);
    if (!el) return;
    el.addEventListener('click', () => {
      S.settings[key] = !S.settings[key]; save();
      syncSwitches();
      if (after) after();
    });
  };
  bindSwitch('#swCn', 'cn', () => $('#cnLine').classList.toggle('hide', !S.settings.cn));
  bindSwitch('#swAuto', 'auto');
  bindSwitch('#swMusic', 'music', () => { if (!S.settings.music) Music.stop(); });
  $('#rowReset').addEventListener('click', () => {
    if (!window.confirm('清空所有学习记录？（内容不会删除）')) return;
    S.progress = {}; S.days = {}; S.streak = { last: '', count: 0 }; S.stats = { lines: 0, chants: 0 };
    save(); updateHome(); renderWords();
    toast('已清空学习记录');
  });
  $('#rowAbout').addEventListener('click', () => {
    window.alert('小小英语岛 v1.0\n\n· 6 个生活场景，42 句亲子对话 + 6 首韵律儿歌 + 24 张单词卡\n· 配音逐词高亮，点单词单独听\n· 内容全部在本地，可离线使用，不联网上传任何数据\n\n建议：每天 10 分钟 —— 听 3 遍、跟读 1 遍、唱一首儿歌。');
  });

  /* ---------------- 导航 ---------------- */
  function go(name) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === name));
    const sub = name === 'learn' || name === 'chant';
    $('#tabbar').style.display = sub ? 'none' : 'flex';
    document.body.classList.toggle('has-tabbar', !sub);
    $$('#tabbar button').forEach((b) => b.classList.toggle('on', b.dataset.tab === name));
    if (name === 'home') updateHome();
    if (name === 'parent') { syncStats(); syncSwitches(); }
    if (name === 'words') renderWords();
    const sc = $('#' + name + ' .scroll');
    if (sc) sc.scrollTop = 0;
    window.scrollTo(0, 0);
  }
  $$('#tabbar button').forEach((b) => b.addEventListener('click', () => {
    unlockAudio();
    if (b.dataset.tab === 'home') { stopPlay(); Music.stop(); }
    go(b.dataset.tab);
  }));

  /* ---------------- 启动 ---------------- */
  function boot() {
    updateHome();
    renderWords();
    syncSwitches();
    const goBtn = $('#splashGo');
    const hideSplash = () => {
      const sp = $('#splash');
      if (!sp) return;
      unlockAudio();
      sp.classList.add('hide');
      setTimeout(() => sp.remove(), 420);
    };
    if (goBtn) goBtn.addEventListener('click', hideSplash);
    setTimeout(() => {
      const sp = $('#splash');
      if (sp && !sp.classList.contains('hide')) hideSplash();
    }, 7000);

    const hour = new Date().getHours();
    const gn = $('#greetName');
    if (gn) gn.textContent = hour < 11 ? '早上好呀，小宝贝' : hour < 18 ? '下午好呀，小宝贝' : '晚上好呀，小宝贝';
    const tips = [
      '先听后读：一句话听 3 遍，再跟着读 1 遍，最后点单词听发音。',
      '不用纠到完美，敢开口最重要。读错了笑一下，再来一遍。',
      '把句子带到生活里：起床说 Good morning，吃饭说 Yummy！',
      '儿歌边走边念也行，节奏比音准更重要。',
      '每天固定时间学（比如睡前 10 分钟），比一次学一小时有用得多。'
    ];
    const tip = $('#tipText');
    if (tip) tip.textContent = tips[new Date().getDate() % tips.length];
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.__island = { S, openChapter, openChant, go };
})();


/* 离线：注册 Service Worker（微信里第二次打开也能用） */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
