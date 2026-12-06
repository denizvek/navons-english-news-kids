'use strict';
/* Word Quiz: trivia with the Word Desk words of the newspaper. */
(() => {
  const { h, shuffle, pick, store, D, award, toast, confetti, sfx, speak, lookup, views } = NEN;
  const I = window.ISSUE;

  /* ---------- word pool ---------- */
  const textOf = a => a.blocks.flatMap(b => [b.p, b.h, b.q, b.note, ...(b.card ? [b.card.h, ...b.card.p] : []), ...(b.modes ? b.modes.map(m => m[2]) : [])]).filter(Boolean);
  const sentences = I.articles.flatMap(a => textOf(a).flatMap(t => (t.match(/[^.!?]+[.!?]+/g) || [t]).map(s => ({ s: s.trim(), a: a.id }))));
  const FALLBACK_EN = { 'spinning top': 'a toy that spins round and round' };
  const pool = [];
  const seen = new Set();
  for (const a of I.articles) for (const w of a.desk) {
    if (seen.has(w) || w === 'yizhak') continue;
    const e = lookup(w); if (!e) continue;
    seen.add(w);
    const re = new RegExp('\\b' + w.replace(/ /g, '\\s') + '\\b', 'i');
    const found = sentences.filter(x => re.test(x.s) && x.s.length < 170).sort((p, q) => (p.a === a.id ? 0 : 1) - (q.a === a.id ? 0 : 1) || p.s.length - q.s.length)[0];
    pool.push({ w, he: e.he, en: e.en || FALLBACK_EN[w] || '', art: a.id, sent: found ? found.s : null });
  }
  const byWord = w => pool.find(p => p.w === w);

  const LEVELS = [
    { id: 'easy', e: '🌱', name: 'Easy', desc: 'English ↔ Hebrew', types: ['he', 'en'] },
    { id: 'medium', e: '🚀', name: 'Medium', desc: 'Listen, meanings & fill the gap', types: ['he', 'listen', 'blank', 'def'] },
    { id: 'hard', e: '🔥', name: 'Hard', desc: 'Spell it! Plus everything else', types: ['spell', 'blank', 'def', 'listen', 'spell', 'en'] }
  ];
  const TYPE_LABEL = { he: 'What does it mean?', en: 'How do you say it in English?', listen: 'Listen! Which word do you hear?', blank: 'Fill in the missing word', def: 'Which word means…', spell: 'Spell the word!' };

  /* ---------- menu ---------- */
  let topic = 'all';
  function topicWords(t) {
    if (t === 'mywords') return D().words.map(x => byWord(x.w) || (lookup(x.w) ? { w: x.w, he: x.he || lookup(x.w).he, en: x.en || lookup(x.w).en || '', sent: null } : null)).filter(Boolean);
    if (t === 'practice') return D().mistakes.map(byWord).filter(Boolean);
    if (t === 'all') return pool;
    return pool.filter(p => (NEN.article(t)?.desk || []).includes(p.w));
  }

  views.trivia = param => {
    if (param && (param === 'mywords' || param === 'practice' || NEN.article(param))) topic = param;
    const root = h('div', {});
    const menu = () => {
      const topics = [['all', '🌟 All words']].concat(I.articles.filter(a => topicWords(a.id).length >= 4).map(a => [a.id, a.emoji + ' ' + (a.title.length > 22 ? a.title.slice(0, 20) + '…' : a.title)]));
      if (D().words.length >= 4) topics.push(['mywords', '⭐ My words']);
      if (D().mistakes.length) topics.push(['practice', '🎯 Practice (' + D().mistakes.length + ')']);
      if (!topics.some(t => t[0] === topic)) topic = 'all';
      const chips = h('div', { class: 'topic-chips', role: 'group', 'aria-label': 'Choose words' }, topics.map(([id, label]) => {
        const c = h('button', { class: 'chip' + (id === topic ? ' on' : ''), type: 'button', 'aria-pressed': String(id === topic) }, label);
        c.onclick = () => { topic = id; sfx('tap'); root.replaceChildren(menu()); };
        return c;
      }));
      const n = topicWords(topic).length;
      return h('div', { class: 'c-purple' },
        h('div', { class: 'trivia-top' }, h('span', { class: 'big-ico', 'aria-hidden': 'true' }, '🧠'), h('h1', {}, 'Word Quiz'),
          h('p', { class: 'muted' }, 'Trivia with ' + pool.length + ' words from the newspaper\'s Word Desk. ', h('span', { class: 'he', lang: 'he' }, 'טריוויה על המילים מהעיתון'))),
        h('h2', { class: 'section-title', style: { fontSize: '1.15rem', marginTop: '14px' } }, '1. Choose your words'),
        chips,
        h('p', { class: 'muted small', style: { margin: '0 0 6px' } }, n + ' words'),
        h('h2', { class: 'section-title', style: { fontSize: '1.15rem', marginTop: '10px' } }, '2. Choose a level'),
        h('div', { class: 'levels' }, LEVELS.map(L => {
          const best = D().trivia[L.id];
          const b = h('button', { class: 'level', type: 'button' }, h('span', { class: 'e', 'aria-hidden': 'true' }, L.e),
            h('span', {}, h('b', {}, L.name), h('small', {}, L.desc)),
            h('span', { class: 'best' }, best != null ? '🏆 Best ' + best + '/10' : 'Play →'));
          b.onclick = () => { if (n < 1) { toast('No words here yet!'); return; } sfx('tap'); play(root, L, topic); };
          return b;
        })),
        h('div', { class: 'card', style: { marginTop: '22px' } },
          h('b', {}, 'How to play'),
          h('ul', { class: 'small muted', style: { margin: '6px 0 0', paddingLeft: '20px' } },
            h('li', {}, '10 questions in every round.'),
            h('li', {}, 'Answer in a row to build a 🔥 streak.'),
            h('li', {}, 'Score 5+ to win stars: 9-10 = ⭐⭐⭐'),
            h('li', {}, 'Words you miss go to 🎯 Practice.'))));
    };
    root.append(menu());
    root._menu = menu;
    return root;
  };

  /* ---------- game ---------- */
  function buildQuestions(level, words) {
    const list = shuffle(words);
    const qs = [];
    for (let i = 0; i < 10; i++) {
      const item = list[i % list.length];
      let types = level.types.slice();
      if (!item.sent) types = types.filter(t => t !== 'blank');
      if (!item.en) types = types.filter(t => t !== 'def');
      if (item.w.includes(' ') || item.w.length > 12) types = types.filter(t => t !== 'spell');
      if (!('speechSynthesis' in window)) types = types.filter(t => t !== 'listen');
      if (!types.length) types = ['he'];
      qs.push({ item, type: pick(types) });
    }
    return qs;
  }
  function distractors(item, field, n = 3) {
    const vals = new Set([item[field]]);
    const out = [];
    for (const p of shuffle(pool)) { if (out.length >= n) break; if (!p[field] || vals.has(p[field])) continue; vals.add(p[field]); out.push(p[field]); }
    return out;
  }

  function play(root, level, topicId) {
    const words = topicWords(topicId);
    const qs = buildQuestions(level, words);
    let idx = 0, score = 0, streak = 0, best = 0;
    const missed = [];
    const bar = h('i', {}), streakEl = h('span', { class: 'streak', 'aria-live': 'polite' }, '');
    const stage = h('div', {});
    const quit = h('button', { class: 'chip-btn icon-btn', type: 'button', 'aria-label': 'Stop the quiz' }, '✕');
    quit.onclick = () => { window.speechSynthesis?.cancel(); root.replaceChildren(root._menu()); };
    root.replaceChildren(h('div', { class: 'c-purple view-enter' },
      h('div', { class: 'game-head' }, quit, h('div', { class: 'pbar', role: 'progressbar', 'aria-label': 'Progress' }, bar), streakEl), stage));

    const answer = (ok, q, shownAnswer) => {
      if (ok) {
        score++; streak++; best = Math.max(best, streak); sfx('good');
        if (D().mistakes.includes(q.item.w) && topicId === 'practice') { D().mistakes = D().mistakes.filter(w => w !== q.item.w); store.save(); }
      } else {
        streak = 0; sfx('bad'); missed.push(q.item);
        if (!D().mistakes.includes(q.item.w)) { D().mistakes.push(q.item.w); store.save(); }
      }
      streakEl.textContent = streak >= 2 ? '🔥 ' + streak : '';
      streakEl.classList.toggle('hot', streak >= 2);
      const fb = stage.querySelector('.feedback');
      fb.className = 'feedback ' + (ok ? 'good' : 'bad');
      fb.textContent = ok ? pick(['Correct! 🎉', 'Super! ⭐', 'Well done! 👏', 'Yes! 💪', 'Brilliant! 🌟']) : 'The answer is: ' + shownAnswer;
      const next = h('button', { class: 'btn block', type: 'button', style: { marginTop: '12px' } }, idx === qs.length - 1 ? 'See my score 🏁' : 'Next →');
      next.onclick = () => { clearTimeout(auto); idx++; show(); };
      fb.after(next);
      if (!ok) speak(q.item.w, .85);
      next.focus({ preventScroll: true });
      const auto = ok ? setTimeout(() => { if (next.isConnected) { idx++; show(); } }, 1100) : null;
    };

    const optionButtons = (q, values, correct, isHebrew) => {
      const box = h('div', { class: 'opts' });
      shuffle(values).forEach((v, i) => {
        const b = h('button', { class: 'opt' + (isHebrew ? ' he-opt' : ''), type: 'button' }, h('span', { class: 'lt' }, 'ABCD'[i]), h('span', isHebrew ? { class: 'he', lang: 'he' } : {}, v));
        b.onclick = () => {
          box.querySelectorAll('.opt').forEach(o => { o.disabled = true; if (o.lastChild.textContent === correct) o.classList.add('right'); });
          if (v !== correct) b.classList.add('wrong');
          answer(v === correct, q, correct);
        };
        box.append(b);
      });
      return box;
    };

    function show() {
      bar.style.width = (idx / qs.length * 100) + '%';
      if (idx >= qs.length) return finish();
      const q = qs[idx], it = q.item;
      const card = h('div', { class: 'card qcard view-enter' }, h('div', { class: 'qtype' }, 'Question ' + (idx + 1) + ' of ' + qs.length + ' · ' + TYPE_LABEL[q.type]));
      const listenBtn = (w, big) => h('button', { class: big ? 'listen-big' : 'chip-btn', type: 'button', 'aria-label': 'Listen', onclick: () => speak(w, .8) }, big ? '🔊' : '🔊 Listen');
      if (q.type === 'he') {
        card.append(h('div', { class: 'qword' }, it.w), listenBtn(it.w), h('div', { style: { height: '14px' } }), optionButtons(q, [it.he, ...distractors(it, 'he')], it.he, true));
        setTimeout(() => speak(it.w, .85), 250);
      } else if (q.type === 'en') {
        card.append(h('div', { class: 'qword he', lang: 'he' }, it.he), optionButtons(q, [it.w, ...distractors(it, 'w')], it.w, false));
      } else if (q.type === 'def') {
        card.append(h('div', { class: 'qsent' }, '“' + it.en + '”'), optionButtons(q, [it.w, ...distractors(it, 'w')], it.w, false));
      } else if (q.type === 'listen') {
        card.append(listenBtn(it.w, true), h('div', { class: 'small muted' }, 'Tap to hear it again'), h('div', { style: { height: '10px' } }), optionButtons(q, [it.w, ...distractors(it, 'w')], it.w, false));
        setTimeout(() => speak(it.w, .8), 300);
      } else if (q.type === 'blank') {
        const re = new RegExp('\\b(' + it.w.replace(/ /g, '\\s') + ')\\b', 'i');
        const m = it.sent.match(re);
        const before = it.sent.slice(0, m.index), after = it.sent.slice(m.index + m[0].length);
        card.append(h('div', { class: 'qsent' }, before, h('span', { class: 'gap' }, '?'), after),
          h('div', { class: 'small muted', style: { marginBottom: '12px' } }, 'Hint: ', h('span', { class: 'he', lang: 'he' }, it.he)),
          optionButtons(q, [it.w, ...distractors(it, 'w')], it.w, false));
      } else if (q.type === 'spell') {
        const target = it.w.toLowerCase();
        let typed = '';
        const slots = h('div', { class: 'scramble-slots', 'aria-live': 'polite' });
        const tiles = h('div', { class: 'tiles' });
        const drawSlots = () => slots.replaceChildren(...[...target].map((_, i) => h('span', {}, typed[i] || '')));
        let letters = shuffle([...target]);
        if (letters.join('') === target && target.length > 1) letters = letters.reverse();
        const tileBtns = letters.map(ch => {
          const t = h('button', { class: 'tile', type: 'button' }, ch);
          t.onclick = () => {
            if (typed.length >= target.length) return;
            typed += ch; t.disabled = true; t._used = true; sfx('tap'); drawSlots();
            if (typed.length === target.length) {
              tileBtns.forEach(x => x.disabled = true); undo.disabled = true;
              const ok = typed === target;
              slots.querySelectorAll('span').forEach(s => s.style.color = ok ? 'var(--good)' : 'var(--bad)');
              answer(ok, q, target);
            }
          };
          return t;
        });
        const undo = h('button', { class: 'btn light', type: 'button', style: { marginTop: '12px' } }, '⌫ Undo');
        undo.onclick = () => {
          if (!typed) return;
          const last = typed.slice(-1); typed = typed.slice(0, -1);
          const t = tileBtns.slice().reverse().find(x => x._used && x.textContent === last);
          if (t) { t.disabled = false; t._used = false; }
          drawSlots();
        };
        tiles.append(...tileBtns); drawSlots();
        card.append(h('div', { class: 'qword he', lang: 'he', style: { fontSize: '1.7rem' } }, it.he), listenBtn(it.w), slots, tiles, undo);
      }
      card.append(h('div', { class: 'feedback', role: 'status' }));
      stage.replaceChildren(card);
    }

    function finish() {
      const stars = score >= 9 ? 3 : score >= 7 ? 2 : score >= 5 ? 1 : 0;
      const prev = D().trivia[level.id];
      if (prev == null || score > prev) { D().trivia[level.id] = score; store.save(); }
      const end = h('div', { class: 'card game-end view-enter' },
        h('div', { class: 'stars-big', 'aria-label': stars + ' stars' }, '⭐'.repeat(stars) + '☆'.repeat(3 - stars)),
        h('div', { class: 'score' }, score + '/10'),
        h('p', {}, score === 10 ? 'PERFECT! You are a Word Wizard! 🧙' : score >= 7 ? 'Great job! 🎉' : score >= 5 ? 'Good work! Keep going! 💪' : 'Nice try! Practice makes perfect. 🌱'),
        best >= 3 ? h('p', { class: 'muted' }, 'Best streak: 🔥 ' + best) : null,
        missed.length ? h('div', { class: 'review' }, h('b', {}, 'Words to remember:'),
          [...new Map(missed.map(m => [m.w, m])).values()].map(m => h('div', {}, h('button', { class: 'chip-btn icon-btn', type: 'button', 'aria-label': 'Listen to ' + m.w, onclick: () => speak(m.w, .8) }, '🔊'), h('b', { style: { marginRight: 'auto' } }, m.w), h('span', { class: 'he', lang: 'he' }, m.he)))) : null,
        h('div', { class: 'row', style: { marginTop: '16px', justifyContent: 'center' } },
          h('button', { class: 'btn', type: 'button', onclick: () => play(root, level, topicId) }, '🔁 Play again'),
          h('button', { class: 'btn light', type: 'button', onclick: () => root.replaceChildren(root._menu()) }, 'Change level')));
      stage.replaceChildren(end);
      bar.style.width = '100%';
      if (stars) { sfx('win'); confetti(stars * 35); award(stars, 'Word Quiz: ' + score + '/10', null); }
      if (score === 10) award(3, 'Word Wizard badge!', 'badge-wizard');
      if (level.id === 'hard' && score >= 8) award(2, 'Super Speller badge!', 'badge-hard');
    }
    show();
  }
})();
