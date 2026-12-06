'use strict';
/* Navon's English News for kids: core app (router, articles, word lookup, stars). */
window.NEN = (() => {
  /* ---------- which issue is on the front page ---------- */
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const ISSUES = window.ISSUES || [window.ISSUE];
  const todayStr = ymd(new Date());
  const wanted = new URLSearchParams(location.search).get('issue');
  window.ISSUE = ISSUES.find(i => i.id === wanted) || ISSUES.find(i => i.from && i.from <= todayStr && todayStr <= i.to) || ISSUES[0];
  const I = window.ISSUE;

  /** Where are we in this issue's holiday? Used for the "tonight" strip and the hanukkiah. */
  function tonight() {
    const hd = I.holiday; if (!hd) return null;
    const first = new Date(hd.firstNight + 'T00:00:00');
    const now = new Date(); now.setHours(0, 0, 0, 0);
    const diff = Math.round((now - first) / 864e5);
    const s = n => (n === 1 ? '' : 's');
    if (diff < 0) return { night: 1, phase: 'before', text: `${hd.name} starts in ${-diff} day${s(-diff)}!`, sub: 'Get ready to light the first candle.' };
    if (diff < hd.nights) return { night: diff + 1, phase: 'during', text: `Tonight is night ${diff + 1} of ${hd.name}`, sub: `Light ${diff + 1} candle${s(diff + 1)} and the shamash.` };
    if (diff === hd.nights) return { night: hd.nights, phase: 'last', text: `Today is the last day of ${hd.name}`, sub: 'What a week of lights!' };
    return { night: hd.nights, phase: 'after', text: `Happy ${hd.name}!`, sub: 'Thank you for reading. See you in the next issue!' };
  }
  const G = window.GLOSSARY || {};
  const app = document.getElementById('app');
  const views = {};
  const widgets = {};
  let cleanups = [];

  /* ---------- tiny DOM helper ---------- */
  function h(tag, attrs, ...children) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'text') e.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of children.flat(Infinity)) {
      if (c == null || c === false) continue;
      e.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return e;
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- saved progress (this browser only) ---------- */
  const KEY = 'nen-kids-' + I.id;
  const store = {
    data: (() => {
      const base = { stars: 0, awards: {}, read: {}, quiz: {}, games: {}, trivia: {}, words: [], mistakes: [], answers: {}, votes: {}, sound: true, size: 1 };
      try { return Object.assign(base, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return base; }
    })(),
    save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* private mode */ } }
  };
  const D = () => store.data;

  function updateStarChip(bump) {
    document.getElementById('starCount').textContent = D().stars;
    if (bump) {
      const c = document.getElementById('starsChip');
      c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
    }
  }
  /** Give stars once per key (or every time when key is null). */
  function award(n, why, key) {
    if (key) { if (D().awards[key]) return false; D().awards[key] = true; }
    D().stars += n; store.save(); updateStarChip(true);
    sfx('star'); toast(`+${n} ⭐ ${why}`);
    return true;
  }

  /* ---------- feedback: toast, confetti, sounds ---------- */
  function toast(msg) {
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const t = h('div', { class: 'toast', role: 'status' }, msg);
    document.body.append(t); setTimeout(() => t.remove(), 2700);
  }
  function confetti(n = 70) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#f5b301', '#2f6bff', '#e5484d', '#1fa463', '#7c5cff', '#ff4fa3', '#1597e5'];
    for (let i = 0; i < n; i++) {
      const c = h('i', { class: 'confetti' });
      Object.assign(c.style, { left: Math.random() * 100 + 'vw', background: pick(colors), animationDuration: 1.6 + Math.random() * 1.8 + 's', animationDelay: Math.random() * .4 + 's', transform: `rotate(${Math.random() * 360}deg)` });
      document.body.append(c); setTimeout(() => c.remove(), 4200);
    }
  }
  let actx = null;
  function sfx(kind) {
    if (!D().sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = { good: [[660, 0], [880, .09]], bad: [[220, 0], [180, .12]], star: [[784, 0], [988, .07], [1319, .14]], tap: [[520, 0]], win: [[523, 0], [659, .1], [784, .2], [1047, .3]] }[kind] || [[440, 0]];
      const now = actx.currentTime;
      for (const [f, t] of notes) {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = kind === 'bad' ? 'square' : 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(.0001, now + t); g.gain.exponentialRampToValueAtTime(kind === 'bad' ? .05 : .12, now + t + .02);
        g.gain.exponentialRampToValueAtTime(.0001, now + t + .22);
        o.connect(g).connect(actx.destination); o.start(now + t); o.stop(now + t + .25);
      }
    } catch (e) { /* audio not available */ }
  }

  /* ---------- speech ---------- */
  let voice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices();
    voice = vs.find(v => /en[-_]US/i.test(v.lang) && /Google|Samantha|Aria|Jenny|Natural/i.test(v.name)) || vs.find(v => /en[-_](US|GB)/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function utter(text, rate = .9) {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = rate; if (voice) u.voice = voice;
    return u;
  }
  function speak(text, rate) {
    if (!('speechSynthesis' in window)) { toast('Sorry, this device cannot read aloud.'); return; }
    speechSynthesis.cancel(); speechSynthesis.speak(utter(text, rate));
  }

  /* ---------- glossary lookup ---------- */
  const norm = w => w.toLowerCase().replace(/[‘’]/g, "'").replace(/^'+|'+$/g, '');
  function baseForms(word) {
    const w = norm(word); const out = [w];
    if (w.endsWith("'s")) out.push(w.slice(0, -2));
    for (const [suf, rep] of [['ies', 'y'], ['es', ''], ['s', ''], ['ed', ''], ['ed', 'e'], ['d', ''], ['ing', ''], ['ing', 'e'], ['ly', ''], ['er', ''], ['est', '']])
      if (w.endsWith(suf) && w.length > suf.length + 2) out.push(w.slice(0, -suf.length) + rep);
    return [...new Set(out)];
  }
  function lookup(word) {
    for (const f of baseForms(word)) if (G[f]) return Object.assign({ key: f }, G[f]);
    return null;
  }
  const autoCache = new Map();
  function autoLookup(word) {
    const k = norm(word);
    if (!autoCache.has(k)) autoCache.set(k, (async () => {
      let he = '', en = '';
      try {
        const r = await fetch('https://api.mymemory.translated.net/get?langpair=en|he&q=' + encodeURIComponent(word));
        if (r.ok) { const j = await r.json(); const t = (j.responseData?.translatedText || '').trim(); if (/[֐-׿]/.test(t) && !/MYMEMORY|INVALID/i.test(t)) he = t; }
      } catch (e) { /* offline */ }
      for (const f of baseForms(word)) {
        try {
          const r = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(f));
          if (!r.ok) continue; const j = await r.json();
          const d = j?.[0]?.meanings?.[0]?.definitions?.[0]?.definition;
          if (d) { en = d.length > 150 ? d.slice(0, 147).replace(/\s+\S*$/, '') + '…' : d; break; }
        } catch (e) { /* offline */ }
      }
      return { he, en };
    })());
    return autoCache.get(k);
  }

  /* ---------- word sheet (tap a word) ---------- */
  function closeSheet() { document.querySelectorAll('.sheet, .sheet-backdrop').forEach(x => x.remove()); document.querySelectorAll('.w.lit').forEach(x => x.classList.remove('lit')); }
  function isSaved(w) { return D().words.some(x => x.w === w); }
  function showWord(word, span) {
    closeSheet(); sfx('tap');
    if (span) span.classList.add('lit');
    const clean = word.replace(/[‘’]/g, "'");
    const entry = lookup(clean);
    const display = entry && entry.key.includes(' ') ? entry.key : clean;
    const heEl = h('div', { class: 'he he-big', lang: 'he' }, entry ? entry.he : '…');
    const defEl = h('div', { class: 'def' }, entry ? (entry.en || '') : 'Looking it up…');
    const saveBtn = h('button', { class: 'btn light', type: 'button' });
    const refreshSave = () => { const s = isSaved(norm(display)); saveBtn.textContent = s ? '✅ Saved' : '⭐ Save word'; saveBtn.disabled = false; };
    saveBtn.onclick = () => {
      const k = norm(display);
      if (isSaved(k)) { D().words = D().words.filter(x => x.w !== k); store.save(); refreshSave(); return; }
      D().words.push({ w: k, he: heEl.textContent, en: defEl.textContent }); store.save(); refreshSave();
      toast('⭐ Saved to My Words'); sfx('good');
      if (D().words.length >= 5) award(2, 'Word Collector badge!', 'badge-collector');
    };
    refreshSave();
    const sheet = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Meaning of ' + display },
      h('div', { class: 'grab' }),
      h('h3', {}, display), heEl, defEl,
      h('div', { class: 'row' },
        h('button', { class: 'btn', type: 'button', onclick: () => speak(display, .85) }, '🔊 Listen'),
        h('button', { class: 'btn light', type: 'button', onclick: () => speak(display, .45) }, '🐢 Slowly'),
        saveBtn),
      h('div', { class: 'row', style: { marginTop: '10px' } },
        h('button', { class: 'btn light block', type: 'button', onclick: closeSheet }, 'Close'))
    );
    if (!entry) {
      autoLookup(clean).then(r => {
        if (!sheet.isConnected) return;
        if (!r.he && !r.en) {
          heEl.textContent = '';
          defEl.innerHTML = 'We could not find this word. <a target="_blank" rel="noopener" href="https://translate.google.com/?sl=en&tl=he&text=' + encodeURIComponent(clean) + '">Try Google Translate</a>';
          return;
        }
        heEl.textContent = r.he; defEl.textContent = r.en;
        defEl.after(h('div', { class: 'auto' }, 'Automatic translation'));
      });
    }
    document.body.append(h('div', { class: 'sheet-backdrop', onclick: closeSheet }), sheet);
    sheet.querySelector('.btn').focus({ preventScroll: true });
    speak(display, .85);
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
  document.addEventListener('click', e => {
    const w = e.target.closest('.w');
    if (w) { e.preventDefault(); showWord(w.dataset.w || w.textContent, w); }
  });

  /* ---------- text with tappable words ---------- */
  function deskSet(a) {
    const s = new Set();
    for (const w of (a && a.desk) || []) for (const part of w.toLowerCase().split(' ')) s.add(part);
    return s;
  }
  function wordsHTML(text, desk) {
    return text.split(/([A-Za-z][A-Za-z’'-]*[A-Za-z]|[A-Za-z])/).map((part, i) => {
      if (i % 2 === 0) return esc(part);
      const forms = baseForms(part.replace(/-/g, ''));
      const isDesk = desk && forms.some(f => desk.has(f));
      return `<span class="w${isDesk ? ' desk' : ''}">${esc(part)}</span>`;
    }).join('');
  }

  /* ---------- helpers for content ---------- */
  const article = id => I.articles.find(a => a.id === id);
  const wordCount = a => JSON.stringify(a.blocks).split(/\s+/).length;
  const readMins = a => Math.max(1, Math.round(wordCount(a) / 110));
  const palette = ['#2f6bff', '#e5484d', '#1fa463', '#7c5cff', '#f26b0f', '#e0378c', '#0e9f93', '#1597e5', '#c58a00'];
  function avatar(name) {
    const initials = name.split(/[\s-]+/).filter(Boolean).map(p => p[0]).slice(0, 2).join('').toUpperCase();
    let hsh = 0; for (const c of name) hsh = (hsh * 31 + c.charCodeAt(0)) >>> 0;
    return h('span', { class: 'avatar', 'aria-hidden': 'true', style: { background: palette[hsh % palette.length] } }, initials);
  }
  function photo(key, cls, caption) {
    const p = I.photos[key]; if (!p) return null;
    return h('figure', { class: cls || 'art-hero', style: { margin: 0 } },
      h('img', { src: p.src, alt: p.alt, loading: 'lazy' }),
      h('figcaption', {}, caption ? h('span', {}, caption, ' ') : null,
        h('span', { class: 'credit' }, 'Photo: ', h('a', { href: p.link, target: '_blank', rel: 'noopener' }, p.credit))));
  }
  const decorations = { teal: ['✏️', '📰', '🎤', '🎨', '📷', '💡'], blue: ['⭐', '✏️', '📰', '🎈'], pink: ['🔤', '🔎', '✨', '🧩'], gold: ['✨', '🕎', '⭐', '🍩'] };
  function emojiHero(a, small) {
    const deco = decorations[a.color] || ['✨', '⭐'];
    const spots = [[8, 12], [80, 10], [14, 70], [86, 66], [48, 82], [62, 18], [30, 38], [72, 44]];
    return h('div', { class: (small ? 'emoji-art' : 'emoji-hero') + ' c-' + a.color, style: small ? { background: 'var(--accent)' } : null, 'aria-hidden': 'true' },
      spots.map(([x, y], i) => h('i', { style: { left: x + '%', top: y + '%', transform: `rotate(${(i * 37) % 50 - 25}deg)`, position: 'absolute', fontStyle: 'normal', opacity: .35, fontSize: small ? '1.4rem' : '2rem' } }, deco[i % deco.length])),
      h('span', { class: 'main', style: small ? { fontSize: '3.2rem', filter: 'drop-shadow(0 4px 0 #0003)' } : null }, a.emoji));
  }

  /* ---------- views ---------- */
  const titleOf = a => a.title === 'Dear Readers,' ? "Editor's Note" : a.title;
  function dek(a) {
    if (a.dek) return a.dek;
    if (a.subtitle) return a.subtitle;
    const q = a.blocks.find(b => b.q); if (q) return q.q;
    const p = a.blocks.find(b => b.p); if (!p) return '';
    const first = (p.p.match(/^[^.!?]+[.!?]/) || [p.p])[0];
    return first.length > 120 ? first.slice(0, 117).replace(/\s+\S*$/, '') + '…' : first;
  }
  const byline = a => 'By ' + a.author.replace(' | ', ' & ');

  /** A newspaper "brief": kicker, headline, one line, byline, small picture. */
  function brief(a) {
    const done = D().read[a.id];
    return h('a', { class: 'brief c-' + a.color, href: '#/a/' + a.id },
      h('div', {},
        h('span', { class: 'kick' }, a.kicker),
        h('h3', {}, titleOf(a)),
        h('p', {}, dek(a)),
        h('p', { class: 'by' }, byline(a), done ? h('span', { class: 'read-tag' }, ' · ✓ Read') : ' · ' + readMins(a) + ' min')),
      h('div', { class: 'thumb', 'aria-hidden': 'true' }, a.image ? h('img', { src: I.photos[a.image].src, alt: '', loading: 'lazy' }) : a.emoji));
  }

  /** The games and activities of the issue (shown on the front page and the Games page). */
  function games() {
    const t = tonight();
    return [
      ['🧠', 'Word Quiz', 'Trivia with the words of this issue', '#/trivia', 'c-purple'],
      ['🔎', 'Word Search', 'Find all six words', '#/a/word-search/wordsearch', 'c-pink'],
      ['🕎', 'Light the Hanukkiah', t && t.phase === 'during' ? 'Tonight is night ' + t.night : 'Choose a night and light it', '#/a/history/hanukkiah', 'c-gold'],
      ['🎲', 'Spin the Dreidel', 'Win the chocolate coins', '#/a/history/dreidel', 'c-blue'],
      ['⚽', 'Penalty Shoot-out', 'Kick the ball to the right meaning', '#/a/gaming/penalty', 'c-orange'],
      ['💰', 'Can Money Buy It?', 'Yes or no? Sort the things', '#/a/money/moneysort', 'c-green'],
      ['🦍', 'The Big Vote', '100 men or 1 gorilla?', '#/a/gorilla/vote-gorilla', 'c-red'],
      ['🍩', 'Your Turn', 'Hanukkah questions and a flavor maker', '#/a/questionnaire/questionnaire', 'c-sky']
    ];
  }

  function wordOfTheDay() {
    const all = [...new Set(I.articles.flatMap(a => a.desk))].filter(w => w !== 'yizhak' && lookup(w));
    const w = all[Math.floor(Date.now() / 864e5) % all.length], e = lookup(w);
    return h('div', { class: 'wotd-line' },
      h('span', { class: 'small muted' }, 'Word of the day:'),
      h('b', {}, w), h('span', { class: 'he', lang: 'he' }, e.he),
      h('button', { class: 'chip-btn icon-btn', type: 'button', 'aria-label': 'Listen to ' + w, onclick: () => speak(w, .85) }, '🔊'));
  }

  function weekBar() {
    const t = tonight(); if (!t) return null;
    return h('a', { class: 'weekbar', href: '#/a/history/hanukkiah' },
      h('span', { class: 'wb-ico', 'aria-hidden': 'true' }, '🕎'),
      h('span', {}, h('b', {}, t.text), h('br'), h('span', { class: 'small' }, t.sub)),
      h('span', { class: 'wb-go', 'aria-hidden': 'true' }, '→'));
  }

  views.home = () => {
    const lead = article(I.lead) || I.articles[0];
    const ledeP = lead.blocks.find(b => b.p);
    const leadPhoto = lead.image ? I.photos[lead.image] : null;
    const briefs = I.articles.filter(a => ![lead.id, 'editors-note', 'team', 'word-search', 'questionnaire'].includes(a.id));
    const editor = article('editors-note');
    return h('div', { class: 'front' },
      weekBar(),
      h('article', { class: 'lead c-' + lead.color },
        leadPhoto ? h('a', { class: 'lead-photo', href: '#/a/' + lead.id, 'aria-hidden': 'true', tabindex: '-1' }, h('img', { src: leadPhoto.src, alt: leadPhoto.alt })) : null,
        leadPhoto ? h('p', { class: 'photo-cap' }, I.coverLine || lead.caption || '', ' ', h('span', { class: 'credit' }, 'Photo: ' + leadPhoto.credit)) : null,
        h('span', { class: 'kick' }, lead.kicker),
        h('h2', {}, h('a', { href: '#/a/' + lead.id }, titleOf(lead))),
        h('p', { class: 'dek' }, dek(lead)),
        h('p', { class: 'by' }, byline(lead)),
        ledeP ? h('p', { class: 'lede' }, ledeP.p + ' ', h('a', { class: 'more', href: '#/a/' + lead.id }, 'Read the story →')) : null),
      h('section', { class: 'index-box', 'aria-label': 'Inside this issue' },
        h('div', { class: 'box-head' }, h('span', {}, 'Inside this issue'), h('span', {}, 'Page')),
        h('div', { class: 'idx' }, I.articles.slice().sort((x, y) => x.page - y.page).map(a =>
          h('a', { href: '#/a/' + a.id },
            h('span', {}, titleOf(a)), D().read[a.id] ? h('span', { class: 'tick', 'aria-label': 'read' }, '✓') : null,
            h('span', { class: 'dots', 'aria-hidden': 'true' }), h('span', { class: 'pg' }, a.page))))),
      h('section', { class: 'briefs', 'aria-label': 'More stories' }, briefs.map(brief)),
      h('aside', { class: 'side' },
        h('section', { class: 'games-box' },
          h('div', { class: 'box-head' }, h('span', {}, 'Fun & Games'), h('a', { href: '#/games' }, 'All games →')),
          h('div', { class: 'games-mini' }, games().slice(0, 4).map(([e, name, , href, c]) => h('a', { href, class: c }, h('span', { 'aria-hidden': 'true' }, e), name))),
          wordOfTheDay()),
        editor ? h('a', { class: 'note-box', href: '#/a/editors-note' },
          h('div', { class: 'box-head' }, h('span', {}, "Editor's Note")),
          h('p', { class: 'note-quote' }, '“' + editor.blocks.find(b => b.q).q + '”'),
          h('span', { class: 'small muted' }, 'Dear Readers, welcome to the new edition of our school newspaper! →')) : null,
        h('a', { class: 'note-box', href: '#/a/team' },
          h('div', { class: 'box-head' }, h('span', {}, 'Meet the Team')),
          h('span', { class: 'small muted' }, I.team.leads.map(l => l.name + ' (' + l.role + ')').join(' · ') + ' and ' + I.team.group.length + ' more reporters →'))),
      h('div', { class: 'front-foot' }, I.tagline, h('small', {}, 'Written by our students. Shared with our school community.')),
      footer());
  };

  views.stories = () => {
    const readN = I.articles.filter(a => D().read[a.id]).length;
    return h('div', {},
      h('div', { class: 'page-head' }, h('span', { class: 'kick' }, I.edition + ' · ' + I.issue), h('h1', {}, 'All Stories'),
        h('p', { class: 'muted' }, `You have read ${readN} of ${I.articles.length} stories. Every story you finish gives you a ⭐`)),
      h('div', { class: 'briefs all' }, I.articles.slice().sort((x, y) => x.page - y.page).map(brief)),
      footer());
  };

  views.games = () => h('div', {},
    h('div', { class: 'page-head' }, h('span', { class: 'kick' }, I.edition + ' · ' + I.issue), h('h1', {}, 'Fun & Games'),
      h('p', { class: 'muted' }, 'Play with the words and stories of this issue and collect ⭐ stars.')),
    h('div', { class: 'games-grid' }, games().map(([e, name, desc, href, c]) =>
      h('a', { class: 'game-tile ' + c, href }, h('span', { class: 'e', 'aria-hidden': 'true' }, e), h('b', {}, name), h('span', { class: 'small muted' }, desc)))),
    h('div', { class: 'games-box', style: { marginTop: '18px' } }, wordOfTheDay()),
    footer());

  function footer() {
    const photos = Object.values(I.photos);
    return h('footer', { class: 'footer' },
      h('p', {}, h('b', {}, I.name), ' · ', I.edition, ' · ', I.school),
      h('p', {}, 'The stories were written by the students of the school newspaper. ',
        h('a', { href: I.original, target: '_blank', rel: 'noopener' }, 'See the original newspaper'), ' · ',
        h('a', { href: I.pdf, target: '_blank', rel: 'noopener' }, 'PDF')),
      h('details', {}, h('summary', {}, 'Photo credits'),
        h('ul', { class: 'credits-list' }, photos.map(p => h('li', {}, p.alt + ': ', h('a', { href: p.link, target: '_blank', rel: 'noopener' }, p.credit))))));
  }

  /* ----- article ----- */
  function renderBlocks(a, desk) {
    const out = [];
    for (const b of a.blocks) {
      if (b.p) out.push(h('p', { class: 'para', html: wordsHTML(b.p, desk) }));
      else if (b.h) out.push(h('h2', { class: 'para', html: wordsHTML(b.h, desk) }));
      else if (b.q) out.push(h('blockquote', { class: 'pull para', html: wordsHTML(b.q, desk) }));
      else if (b.note) out.push(h('p', { class: 'note', html: wordsHTML(b.note, desk) }));
      else if (b.card) out.push(h('section', { class: 'reason' },
        h('h2', { class: 'para' }, h('span', { class: 'ico', 'aria-hidden': 'true' }, b.card.icon), h('span', { html: wordsHTML(b.card.h, desk) })),
        b.card.p.map(t => h('p', { class: 'para', html: wordsHTML(t, desk) }))));
      else if (b.gallery) out.push(h('div', { class: 'gallery' }, b.gallery.map(([k, en, he]) =>
        h('figure', {}, h('img', { src: I.photos[k].src, alt: I.photos[k].alt, loading: 'lazy' }), h('figcaption', {}, h('span', { class: 'w', 'data-w': en.toLowerCase() }, en), h('span', { class: 'he', lang: 'he' }, he))))));
      else if (b.modes) out.push(h('div', { class: 'modes' }, b.modes.map(([e, name, d]) => {
        const m = h('button', { class: 'mode', type: 'button', 'aria-expanded': 'false' }, h('span', { class: 'e', 'aria-hidden': 'true' }, e), h('b', {}, name), h('span', { class: 'hint' }, 'Tap to read'), h('span', { class: 'd para', html: wordsHTML(d, desk) }));
        m.addEventListener('click', ev => { if (ev.target.closest('.w')) return; const o = m.classList.toggle('open'); m.setAttribute('aria-expanded', String(o)); sfx('tap'); });
        return m;
      })));
      else if (b.widget) {
        const box = h('div', { id: b.widget });
        out.push(box);
        if (widgets[b.widget]) {
          try { widgets[b.widget](box, a); } catch (err) { console.error(b.widget, err); }
        }
      }
    }
    return out;
  }

  function deskSection(a) {
    if (!a.desk.length) return null;
    return h('section', {},
      h('h2', { class: 'section-title' }, h('span', { class: 'badge-ico' }, '📒'), h('span', {}, 'The Word Desk ', h('small', { class: 'muted', style: { fontSize: '.95rem', fontFamily: 'var(--font-body)' } }, 'English → Hebrew'))),
      h('p', { class: 'muted small' }, 'Tap a card to flip it and hear the word. ', h('span', { class: 'he', lang: 'he' }, 'לחצו על כרטיס כדי להפוך אותו')),
      h('div', { class: 'desk-grid' }, a.desk.map(w => {
        const e = lookup(w) || { he: '', en: '' };
        const label = w === 'yizhak' ? 'Yizhak' : w;
        const card = h('button', { class: 'flip', type: 'button', 'aria-label': label + ': ' + e.he },
          h('div', { class: 'flip-inner' },
            h('div', { class: 'flip-face' }, h('b', {}, label), h('small', {}, 'tap to flip')),
            h('div', { class: 'flip-face flip-back' }, h('span', { class: 'he', lang: 'he' }, e.he), h('small', {}, e.en))));
        card.onclick = () => { card.classList.toggle('flipped'); if (card.classList.contains('flipped')) speak(label, .85); };
        return card;
      })),
      h('div', { class: 'row', style: { marginTop: '14px' } },
        h('a', { class: 'btn c-purple', href: '#/trivia/' + a.id }, '🧠 Play a Word Quiz with these words')));
  }

  function quizSection(a) {
    if (!a.quiz.length) return null;
    const box = h('section', { class: 'card' });
    box.append(h('h2', { class: 'section-title', style: { marginTop: 0 } }, h('span', { class: 'badge-ico' }, '❓'), 'Did you get it?'));
    a.quiz.forEach((qq, qi) => {
      const fb = h('div', { class: 'feedback', role: 'status' });
      const key = a.id + ':' + qi;
      const opts = h('div', { class: 'opts' });
      qq.a.forEach((txt, i) => {
        const b = h('button', { class: 'opt', type: 'button' }, h('span', { class: 'lt' }, 'ABC'[i]), h('span', {}, txt));
        b.onclick = () => {
          if (i === qq.ok) {
            b.classList.add('right'); opts.querySelectorAll('.opt').forEach(o => o.disabled = true);
            fb.className = 'feedback good'; fb.textContent = pick(['Correct! 🎉', 'Great job! 👏', 'You got it! ⭐', 'Excellent! 🌟']);
            sfx('good');
            if (!D().quiz[key]) { D().quiz[key] = 1; store.save(); award(1, 'Correct answer!', 'quiz-' + key); }
            checkQuizChamp();
          } else {
            b.classList.add('wrong'); b.disabled = true; sfx('bad');
            fb.className = 'feedback bad'; fb.textContent = 'Not quite. Try again! 💪';
            if (D().quiz[key] == null) { D().quiz[key] = 0; store.save(); }
          }
        };
        opts.append(b);
      });
      box.append(h('div', { class: 'quiz-item' }, h('p', { class: 'quiz-q' }, (qi + 1) + '. ' + qq.q), opts, fb));
    });
    return box;
  }
  function checkQuizChamp() {
    const total = I.articles.reduce((n, a) => n + a.quiz.length, 0);
    const got = Object.values(D().quiz).filter(v => v === 1).length;
    if (got >= total) { award(3, 'Quiz Champ badge!', 'badge-quizchamp'); confetti(); }
  }

  function markRead(a) {
    if (D().read[a.id]) return;
    D().read[a.id] = Date.now(); store.save();
    award(1, 'You finished "' + (a.title === 'Dear Readers,' ? "Editor's Note" : a.title) + '"', 'read-' + a.id);
    if (Object.keys(D().read).length >= I.articles.length) { award(3, 'Bookworm badge! You read everything!', 'badge-bookworm'); confetti(120); sfx('win'); }
  }

  /* read aloud */
  let reading = null;
  function stopReading() {
    if (reading) { reading.stop = true; reading = null; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    document.querySelectorAll('.speaking').forEach(x => x.classList.remove('speaking'));
    const b = document.getElementById('readBtn'); if (b) { b.classList.remove('on'); b.textContent = '🔊 Read to me'; }
  }
  function readAloud(btn) {
    if (!('speechSynthesis' in window)) { toast('Sorry, this device cannot read aloud.'); return; }
    if (reading) { stopReading(); return; }
    const paras = [...document.querySelectorAll('.art-head h1, .art-head .sub, .content .para')].filter(p => p.offsetParent !== null);
    const job = { stop: false }; reading = job;
    btn.classList.add('on'); btn.textContent = '⏹ Stop reading';
    let i = 0;
    const next = () => {
      if (job.stop) return;
      document.querySelectorAll('.speaking').forEach(x => x.classList.remove('speaking'));
      if (i >= paras.length) { stopReading(); return; }
      const p = paras[i++]; p.classList.add('speaking');
      p.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const sentences = p.textContent.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*["”]?\s*/g) || [p.textContent];
      sentences.forEach((s, k) => {
        const u = utter(s.trim(), .88);
        if (k === sentences.length - 1) u.onend = () => setTimeout(next, 250);
        speechSynthesis.speak(u);
      });
    };
    speechSynthesis.cancel(); next();
  }

  views.article = (id, anchor) => {
    const a = article(id);
    if (!a) return views.home();
    const desk = deskSet(a);
    const idx = I.articles.indexOf(a), nxt = I.articles[idx + 1];
    const authors = a.author.split(/ \| | and /);
    const sizeBtn = h('button', { class: 'chip-btn', type: 'button', 'aria-label': 'Change text size' }, 'A↕ Text size');
    const sizes = ['1.08rem', '1.2rem', '1.36rem'];
    const applySize = () => document.documentElement.style.setProperty('--text-size', sizes[D().size % 3]);
    applySize();
    sizeBtn.onclick = () => { D().size = (D().size + 1) % 3; store.save(); applySize(); sfx('tap'); toast(['Normal text', 'Bigger text', 'Biggest text'][D().size]); };
    const readBtn = h('button', { class: 'chip-btn', id: 'readBtn', type: 'button' }, '🔊 Read to me');
    readBtn.onclick = () => readAloud(readBtn);
    const end = h('div', { class: 'finish card c-' + a.color },
      h('div', { class: 'big', 'aria-hidden': 'true' }, D().read[a.id] ? '✅' : '🎉'),
      h('b', {}, 'You reached the end of the story!'));

    const view = h('article', { class: 'c-' + a.color },
      h('div', { class: 'art-top' }, h('a', { class: 'back', href: '#/' }, '← Front page'), h('span', {}, a.kicker), h('span', {}, 'Page ' + a.page)),
      h('header', { class: 'art-head' },
        h('h1', {}, a.title),
        a.subtitle ? h('p', { class: 'sub' }, a.subtitle) : null,
        h('div', { class: 'byline' }, h('span', { style: { display: 'flex' } }, authors.map((n, i) => { const av = avatar(n); if (i) av.style.marginLeft = '-10px'; return av; })),
          h('span', {}, 'By ', h('b', {}, a.author.replace(' | ', ' & '))), h('span', {}, '· ' + readMins(a) + ' min read'))),
      a.image ? photo(a.image, 'art-hero', a.caption) : h('div', { class: 'art-hero' }, emojiHero(a)),
      h('div', { class: 'tools' }, readBtn, sizeBtn,
        h('a', { class: 'chip-btn', href: I.original + '#page=' + a.page, target: '_blank', rel: 'noopener' }, '📄 Original page')),
      h('div', { class: 'tip' }, h('b', { 'aria-hidden': 'true' }, '👆'),
        h('div', {}, h('div', {}, 'Tap any word to see it in Hebrew and hear it.'), h('div', { class: 'he small', lang: 'he' }, 'לחצו על כל מילה כדי לראות תרגום ולשמוע אותה'))),
      h('div', { class: 'content' }, renderBlocks(a, desk)),
      deskSection(a),
      quizSection(a),
      end,
      nxt ? h('a', { class: 'card next-story c-' + nxt.color, href: '#/a/' + nxt.id },
        h('span', { class: 'ico', 'aria-hidden': 'true' }, nxt.emoji),
        h('span', {}, h('span', { class: 'small muted' }, 'Next story'), h('b', {}, nxt.title === 'Dear Readers,' ? "Editor's Note" : nxt.title)),
        h('span', { style: { marginLeft: 'auto', fontSize: '1.6rem' } }, '→'))
        : h('a', { class: 'card next-story c-purple', href: '#/trivia' }, h('span', { class: 'ico' }, '🧠'), h('span', {}, h('span', { class: 'small muted' }, 'You finished the newspaper!'), h('b', {}, 'Now play the Word Quiz')), h('span', { style: { marginLeft: 'auto', fontSize: '1.6rem' } }, '→'))
    );

    // reward reading to the end
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { markRead(a); io.disconnect(); } }, { threshold: .6 });
    setTimeout(() => io.observe(end), 600);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      document.getElementById('readProgress').style.width = (max > 0 ? Math.min(100, scrollY / max * 100) : 0) + '%';
    };
    addEventListener('scroll', onScroll, { passive: true });
    cleanups.push(() => { io.disconnect(); removeEventListener('scroll', onScroll); document.getElementById('readProgress').style.width = 0; stopReading(); });
    if (anchor) setTimeout(() => { const t = document.getElementById(anchor); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 350);
    return view;
  };

  /* ----- me ----- */
  function badgeList() {
    const d = D(), aw = d.awards;
    return [
      ['📖', 'First Story', 'Read one story', Object.keys(d.read).length >= 1],
      ['📚', 'Bookworm', 'Read every story', !!aw['badge-bookworm']],
      ['🏅', 'Quiz Champ', 'Answer every story quiz', !!aw['badge-quizchamp']],
      ['🧙', 'Word Wizard', 'Get 10/10 in a Word Quiz', !!aw['badge-wizard']],
      ['🔥', 'Super Speller', 'Score 8+ on Hard level', !!aw['badge-hard']],
      ['🔎', 'Word Hunter', 'Finish the word search', !!aw['game-wordsearch']],
      ['🕎', 'Light Keeper', 'Light the hanukkiah', !!aw['game-hanukkiah']],
      ['🎲', 'Gimel!', 'Spin a Gimel on the dreidel', !!aw['game-gimel']],
      ['⚽', 'Goal Machine', 'Score 5 of 5 penalties', !!aw['game-penalty5']],
      ['💰', 'Money Smart', 'Finish the money game', !!aw['game-moneysort']],
      ['⭐', 'Word Collector', 'Save 5 words', !!aw['badge-collector']],
      ['💬', 'My Voice', 'Answer 5 questions in Your Turn', !!aw['badge-voice']]
    ];
  }
  views.me = () => {
    const d = D();
    const list = h('div', {});
    const drawWords = () => {
      list.replaceChildren();
      if (!d.words.length) { list.append(h('p', { class: 'muted' }, 'No saved words yet. Tap a word in any story and press ⭐ Save word.')); return; }
      for (const w of d.words) {
        list.append(h('div', { class: 'myword' },
          h('button', { type: 'button', 'aria-label': 'Listen to ' + w.w, onclick: () => speak(w.w, .85) }, '🔊'),
          h('b', {}, w.w), h('span', { class: 'he', lang: 'he' }, w.he),
          h('button', { type: 'button', 'aria-label': 'Remove ' + w.w, onclick: () => { d.words = d.words.filter(x => x !== w); store.save(); drawWords(); } }, '✕')));
      }
    };
    drawWords();
    const badges = badgeList();
    const soundBtn = h('button', { class: 'chip-btn', type: 'button' });
    const drawSound = () => { soundBtn.textContent = d.sound ? '🔔 Sounds: on' : '🔕 Sounds: off'; soundBtn.setAttribute('aria-pressed', String(d.sound)); };
    soundBtn.onclick = () => { d.sound = !d.sound; store.save(); drawSound(); sfx('tap'); };
    drawSound();
    return h('div', {},
      h('div', { class: 'page-head' }, h('span', { class: 'kick' }, I.edition + ' · ' + I.issue), h('h1', {}, '⭐ My Stars'),
        h('div', { class: 'row' }, soundBtn)),
      h('div', { class: 'stat-grid' },
        h('div', { class: 'stat' }, h('b', {}, d.stars), h('small', {}, 'stars')),
        h('div', { class: 'stat' }, h('b', {}, Object.keys(d.read).length + '/' + I.articles.length), h('small', {}, 'stories read')),
        h('div', { class: 'stat' }, h('b', {}, badges.filter(b => b[3]).length), h('small', {}, 'badges'))),
      h('h2', { class: 'section-title c-gold' }, h('span', { class: 'badge-ico' }, '🏆'), 'Badges'),
      h('div', { class: 'badges' }, badges.map(([e, n, how, got]) => h('div', { class: 'badge ' + (got ? 'got' : 'locked') }, h('div', { class: 'e', 'aria-hidden': 'true' }, e), h('b', {}, n), h('small', {}, got ? 'Unlocked!' : how)))),
      h('h2', { class: 'section-title c-blue' }, h('span', { class: 'badge-ico' }, '📒'), 'My Words'),
      h('div', { class: 'card' }, list,
        d.words.length >= 4 ? h('a', { class: 'btn c-purple', href: '#/trivia/mywords', style: { marginTop: '12px' } }, '🧠 Quiz me on my words') : null),
      d.mistakes.length ? h('div', { class: 'card c-red' }, h('b', {}, '🎯 Words to practice: ' + d.mistakes.length), h('p', { class: 'muted small' }, 'These are words you missed in the Word Quiz.'), h('a', { class: 'btn', href: '#/trivia/practice' }, 'Practice them')) : null,
      h('p', { class: 'muted small', style: { marginTop: '26px' } }, 'Your stars and answers are saved only on this device.'),
      h('button', { class: 'btn light', type: 'button', onclick: () => { if (confirm('Start over? All stars, badges and answers on this device will be deleted.')) { localStorage.removeItem(KEY); location.hash = '#/'; location.reload(); } } }, '↻ Start over'),
      footer());
  };

  /* ---------- router ---------- */
  function route() {
    cleanups.forEach(f => { try { f(); } catch (e) { /* ignore */ } }); cleanups = [];
    closeSheet();
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    let v, nav = 'home';
    if (parts[0] === 'a') { v = views.article(parts[1], parts[2]); nav = 'stories'; }
    else if (parts[0] === 'stories') { v = views.stories(); nav = 'stories'; }
    else if (parts[0] === 'trivia') { v = views.trivia(parts[1]); nav = 'trivia'; }
    else if (parts[0] === 'me') { v = views.me(); nav = 'me'; }
    else if (parts[0] === 'games') { v = views.games(); nav = 'games'; }
    else v = views.home();
    app.replaceChildren(v);
    app.classList.toggle('wide', nav === 'home');
    document.body.classList.toggle('compact', nav !== 'home');
    v.classList.add('view-enter');
    if (!(parts[0] === 'a' && parts[2])) scrollTo({ top: 0 });
    document.querySelectorAll('[data-nav]').forEach(a => { const on = a.dataset.nav === nav; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const a = parts[0] === 'a' && article(parts[1]);
    document.title = (a ? (a.title === 'Dear Readers,' ? "Editor's Note" : a.title) + ' · ' : '') + "Navon's English News";
  }

  function start() {
    updateStarChip();
    const narrow = innerWidth < 520;
    document.getElementById('todayDate').textContent = new Date().toLocaleDateString('en-GB', narrow ? { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' } : { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    document.getElementById('mastSchool').textContent = I.school;
    document.getElementById('mastLine').replaceChildren(
      h('span', {}, I.edition), h('span', { 'aria-hidden': 'true' }, '•'), h('span', {}, I.issue), h('span', { 'aria-hidden': 'true' }, '•'), h('span', {}, I.month || ''));
    addEventListener('hashchange', route);
    route();
  }

  return { h, esc, shuffle, pick, store, D, award, toast, confetti, sfx, speak, lookup, baseForms, wordsHTML, deskSet, avatar, article, views, widgets, start, cleanup: f => cleanups.push(f), photo, tonight };
})();
