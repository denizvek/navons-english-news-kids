'use strict';
/* Interactive pieces that live inside the stories. */
(() => {
  const { h, shuffle, pick, store, D, award, toast, confetti, sfx, speak, lookup, avatar, widgets } = NEN;
  const I = window.ISSUE;
  const tag = text => h('span', { class: 'widget-tag' }, text);
  const titleOf = a => a.title === 'Dear Readers,' ? "Editor's Note" : a.title;

  /* ----- Editor's note: contents ----- */
  widgets.contents = box => {
    box.className = 'widget';
    box.append(tag('🗺️ In this issue'), h('h3', {}, 'Where do you want to go first?'),
      h('div', { class: 'toc' }, I.articles.filter(a => a.id !== 'editors-note').map(a =>
        h('a', { href: '#/a/' + a.id }, h('span', { class: 'e', 'aria-hidden': 'true' }, a.emoji), titleOf(a), h('span', { style: { marginLeft: 'auto' } }, '→')))));
  };

  /* ----- Meet the team ----- */
  widgets.team = box => {
    const wrote = {};
    for (const a of I.articles) for (const n of a.author.split(/ \| | and /)) (wrote[n] = wrote[n] || []).push(a);
    const member = (name, role, lead) => {
      const arts = (wrote[name] || []).filter(a => a.id !== 'team');
      const inner = [avatar(name), h('b', {}, name), role ? h('small', {}, role) : null,
        arts.length ? h('small', { class: 'link' }, '✏️ ' + titleOf(arts[arts.length - 1])) : h('small', {}, 'Newspaper team')];
      return arts.length
        ? h('a', { class: 'member' + (lead ? ' lead' : ''), href: '#/a/' + arts[arts.length - 1].id }, inner)
        : h('div', { class: 'member' + (lead ? ' lead' : '') }, inner);
    };
    box.append(
      h('div', { class: 'team-leads' }, I.team.leads.map(m => member(m.name, m.role, true))),
      h('h2', { class: 'para' }, 'Our newspaper group'),
      h('p', { class: 'muted small' }, 'Tap a reporter to read what they wrote!'),
      h('div', { class: 'team-grid' }, I.team.group.map(n => member(n, '', false))));
  };

  /* ----- Noa: what's your talent? ----- */
  widgets.talents = box => {
    box.className = 'widget c-teal';
    const opts = [['✍️', 'Writing', 'Reporter'], ['🎨', 'Drawing', 'Illustrator'], ['📷', 'Taking pictures', 'Photographer'],
      ['🎤', 'Interviewing people', 'Interviewer'], ['🧩', 'Design', 'Designer'], ['😂', 'Jokes and riddles', 'Fun & Games editor']];
    const chosen = new Set(D().answers.talents || []);
    const out = h('div', { class: 'result-box', role: 'status' });
    const draw = () => {
      const roles = opts.filter(o => chosen.has(o[1])).map(o => o[0] + ' ' + o[2]);
      out.hidden = !roles.length;
      out.textContent = roles.length ? 'The newspaper needs you as: ' + roles.join(', ') + '!' : '';
    };
    box.append(tag('🌟 Your turn'), h('h3', {}, "What's YOUR talent?"), h('p', { class: 'muted' }, 'Pick one or more.'),
      h('div', { class: 'chips' }, opts.map(o => {
        const c = h('button', { class: 'chip' + (chosen.has(o[1]) ? ' on' : ''), type: 'button', 'aria-pressed': String(chosen.has(o[1])) }, o[0] + ' ' + o[1]);
        c.onclick = () => {
          chosen.has(o[1]) ? chosen.delete(o[1]) : chosen.add(o[1]);
          c.classList.toggle('on'); c.setAttribute('aria-pressed', String(chosen.has(o[1])));
          D().answers.talents = [...chosen]; store.save(); sfx('tap'); draw();
          if (chosen.size) award(1, 'You found your talent!', 'talent');
        };
        return c;
      })), out);
    draw();
  };

  /* ----- History: light the hanukkiah ----- */
  widgets.hanukkiah = box => {
    box.className = 'widget c-purple';
    const tn = NEN.tonight && NEN.tonight();
    let night = tn ? tn.night : 1, lit = new Set(), shamash = false;
    const hk = h('div', { class: 'hk' });
    const msg = h('div', { class: 'hk-msg', role: 'status' });
    const nights = h('div', { class: 'nights', role: 'group', 'aria-label': 'Choose the night' });
    // candles are placed from right to left; slots 0..3 left, 4 = shamash, 5..8 right
    const placed = n => [8, 7, 6, 5, 3, 2, 1, 0].slice(0, n);
    const draw = () => {
      hk.replaceChildren();
      const p = placed(night);
      for (let i = 0; i < 9; i++) {
        const isSh = i === 4, has = isSh || p.includes(i);
        const c = h('button', { class: 'cand' + (isSh ? ' shamash' : '') + (has ? '' : ' empty'), type: 'button', 'aria-label': isSh ? 'Shamash, the helper candle' : has ? 'Candle' : 'Empty place', 'aria-hidden': has ? null : 'true', tabindex: has ? null : '-1' },
          h('span', { class: 'flame' }), h('span', { class: 'stick' }), h('span', { class: 'cup' }));
        if (isSh && shamash) c.classList.add('lit');
        if (!isSh && lit.has(i)) c.classList.add('lit');
        if ((isSh && !shamash) || (!isSh && shamash && has && !lit.has(i))) c.classList.add('want');
        if (!has) c.disabled = true;
        c.onclick = () => tap(i);
        hk.append(c);
      }
      nights.querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', k + 1 === night));
    };
    const say = (t, he) => { msg.replaceChildren(t, he ? h('span', { class: 'he', lang: 'he', style: { display: 'block' } }, he) : ''); };
    const tap = i => {
      if (i === 4) {
        if (shamash) return;
        shamash = true; sfx('good'); say('The shamash is lit! Now use it to light ' + (night === 1 ? 'the candle.' : 'the ' + night + ' candles.'));
      } else {
        if (!shamash) { sfx('bad'); say('First light the shamash: the tall helper candle in the middle!', 'שמש'); return; }
        if (lit.has(i)) return;
        lit.add(i); sfx('tap');
        if (lit.size === night) {
          sfx('win'); say('🎉 Night ' + night + ' is glowing! Happy Hanukkah!', 'חג חנוכה שמח!');
          confetti(night * 8);
          award(2, 'Light Keeper badge!', 'game-hanukkiah');
        } else say((night - lit.size) + ' more to go…');
      }
      draw();
    };
    for (let n = 1; n <= 8; n++) nights.append(h('button', { type: 'button', 'aria-label': 'Night ' + n, onclick: () => { night = n; lit = new Set(); shamash = false; say('Night ' + n + ': light the shamash first.'); sfx('tap'); draw(); } }, n));
    box.append(tag('🕎 Try it'), h('h3', {}, 'Light the Hanukkiah'),
      h('p', { class: 'muted' }, 'Choose a night. Tap the shamash (the helper candle), then tap each candle to light it.'),
      h('div', { class: 'hk-wrap' }, hk, h('div', { class: 'hk-base' }), h('div', { class: 'hk-foot' }), msg, nights));
    say((tn && tn.phase === 'during' ? 'Tonight is night ' : 'Night ') + night + ': light the shamash first.');
    draw();
  };

  /* ----- History: spin the dreidel ----- */
  widgets.dreidel = box => {
    box.className = 'widget c-purple';
    const L = [['נ', 'Nun', 'Nothing happens', 'Nes (נס) = miracle'], ['ג', 'Gimel', 'Take ALL the pot!', 'Gadol (גדול) = great'],
      ['ה', 'Hey', 'Take half the pot', 'Haya (היה) = happened'], ['פ', 'Pey', 'Put 1 coin in', 'Po (פה) = here']];
    let you = 10, pot = 4, busy = false;
    const face = h('div', { class: 'body' }, 'נ');
    const dr = h('button', { class: 'dreidel', type: 'button', 'aria-label': 'Spin the dreidel' }, h('div', { class: 'handle' }), face, h('div', { class: 'tip-pt' }));
    const youEl = h('b', {}, you), potEl = h('b', {}, pot);
    const out = h('div', { class: 'result-box', role: 'status' }, 'Tap the dreidel to spin it!');
    const legend = h('div', { class: 'letters' }, L.map(l => h('div', {}, h('b', { class: 'he', lang: 'he' }, l[0]), l[1], h('br'), h('small', {}, l[2]))));
    const btn = h('button', { class: 'btn gold', type: 'button' }, '🌀 Spin!');
    const spin = () => {
      if (busy) return;
      if (you <= 0) { you = 10; pot = 4; youEl.textContent = you; potEl.textContent = pot; out.textContent = 'New game! You have 10 chocolate coins.'; return; }
      busy = true; dr.classList.add('spin'); sfx('tap');
      legend.querySelectorAll('div').forEach(d => d.classList.remove('hit'));
      let t = 0; const flick = setInterval(() => { face.textContent = L[t++ % 4][0]; }, 90);
      setTimeout(() => {
        clearInterval(flick); dr.classList.remove('spin');
        const k = Math.floor(Math.random() * 4), l = L[k]; face.textContent = l[0];
        legend.children[k].classList.add('hit');
        let text = l[1] + '! ' + l[2] + '. ';
        if (k === 1) { you += pot; pot = 0; sfx('win'); confetti(40); award(1, 'Gimel! You took the whole pot!', 'game-gimel'); }
        else if (k === 2) { const half = Math.ceil(pot / 2); you += half; pot -= half; sfx('good'); }
        else if (k === 3) { you -= 1; pot += 1; sfx('bad'); }
        if (pot === 0 && you > 0) { you -= 1; pot += 3; text += 'The pot is empty, so everyone puts in 1 coin. '; }
        if (you <= 0) text += 'Oh no, you are out of coins! Tap Spin to play again.';
        youEl.textContent = you; potEl.textContent = pot; out.textContent = text + ' (' + l[3] + ')';
        busy = false;
      }, 1300);
    };
    dr.onclick = spin; btn.onclick = spin;
    box.append(tag('🎲 Game'), h('h3', {}, 'Spin the Dreidel'),
      h('p', { class: 'muted' }, 'In Israel the dreidel says נס גדול היה פה: "A great miracle happened here!"'),
      h('div', { class: 'dreidel-zone' }, dr, h('div', {}, h('div', { class: 'coins' },
        h('div', { class: 'coin-box' }, h('small', {}, '🪙 Your coins'), youEl),
        h('div', { class: 'coin-box' }, h('small', {}, '🍯 The pot'), potEl)), h('div', { style: { marginTop: '10px' } }, btn))),
      legend, out);
  };

  /* ----- Money: can money buy it? ----- */
  widgets.moneysort = box => {
    box.className = 'widget c-green';
    const items = shuffle([
      ['🍞', 'Food', true, 'Money helps people pay for food.'],
      ['🏠', 'A home (housing)', true, 'Money helps people pay for housing.'],
      ['📚', 'Education', true, 'Money helps people pay for education.'],
      ['🩺', 'Healthcare (doctors)', true, 'Money helps people pay for healthcare.'],
      ['🤝', 'True friendship', false, 'Money cannot buy true friendship.'],
      ['❤️', 'Love', false, 'Money cannot buy love.'],
      ['💪', 'Good health', false, 'Money can pay for doctors, but it cannot buy good health.'],
      ['🫂', 'Meaningful relationships', false, 'Money cannot buy meaningful relationships.']
    ]);
    let answered = 0, right = 0;
    const out = h('div', { class: 'result-box', role: 'status', hidden: true });
    const list = h('div', {}, items.map(([e, name, yes, why]) => {
      const row = h('div', { class: 'sort-item' }, h('span', { class: 'emo', 'aria-hidden': 'true' }, e), h('span', { class: 'name' }, name));
      const whyEl = h('div', { class: 'why', hidden: true }, why);
      const yn = h('div', { class: 'yn' });
      const choose = (ans, b) => {
        yn.querySelectorAll('button').forEach(x => x.disabled = true);
        const ok = ans === yes; answered++; if (ok) right++;
        b.classList.add(ok ? 'picked-right' : 'picked-wrong'); row.classList.add(ok ? 'ok' : 'no');
        whyEl.hidden = false; sfx(ok ? 'good' : 'bad');
        if (answered === items.length) {
          out.hidden = false; out.textContent = `You got ${right} of ${items.length}! ` + (right >= 7 ? 'Money smart! 💰' : 'Read the article again and try once more.');
          award(2, 'Money Smart badge!', 'game-moneysort'); if (right === items.length) confetti();
        }
      };
      const y = h('button', { type: 'button' }, '💵 Yes'), n = h('button', { type: 'button' }, '🚫 No');
      y.onclick = () => choose(true, y); n.onclick = () => choose(false, n);
      yn.append(y, n); row.append(yn, whyEl);
      return row;
    }));
    box.append(tag('💰 Game'), h('h3', {}, 'Can money buy it?'), h('p', { class: 'muted' }, 'For each thing, choose Yes or No.'), list, out);
  };

  /* ----- Money: poll ----- */
  widgets['poll-money'] = box => {
    box.className = 'widget c-green';
    const opts = [['💵', 'Yes, it can', 'Interesting! Ilay thinks money makes life easier, but it cannot guarantee happiness.'],
      ['❤️', 'No, it cannot', 'You agree with Ilay: true happiness comes from people we love!'],
      ['🤔', 'Sometimes', 'Good thinking! Money can help with basic needs, but it is not the key to a happy life.']];
    const out = h('div', { class: 'result-box', role: 'status', hidden: true });
    const chips = h('div', { class: 'chips' });
    const draw = () => {
      chips.replaceChildren(...opts.map(([e, t, r], i) => {
        const on = D().votes.money === i;
        const c = h('button', { class: 'chip' + (on ? ' on' : ''), type: 'button', 'aria-pressed': String(on) }, e + ' ' + t);
        c.onclick = () => { D().votes.money = i; store.save(); sfx('good'); draw(); award(1, 'Thanks for sharing your opinion!', 'vote-money'); };
        if (on) { out.hidden = false; out.textContent = r; }
        return c;
      }));
    };
    box.append(tag('🗳️ Your opinion'), h('h3', {}, 'What do YOU think? Can money buy happiness?'), chips, out);
    draw();
  };

  /* ----- Gaming: penalty shoot-out with words ----- */
  widgets.penalty = (box, a) => {
    box.className = 'widget c-orange';
    const all = [...new Set(I.articles.flatMap(x => x.desk))].filter(w => w !== 'yizhak' && lookup(w));
    let words, shot, score, results, busy;
    const pitch = h('div', { class: 'pitch' });
    const reset = () => { words = shuffle(a.desk.filter(w => lookup(w))).slice(0, 5); shot = 0; score = 0; results = []; busy = false; draw(); };
    const draw = () => {
      pitch.replaceChildren();
      if (shot >= 5) {
        pitch.append(h('div', { class: 'pen-word' }, h('b', {}, score + ' / 5 goals!'), score === 5 ? 'Perfect! You are a superstar! 🏆' : score >= 3 ? 'Great shooting! ⚽' : 'Keep practising!'),
          h('div', { style: { textAlign: 'center' } }, h('button', { class: 'btn gold', type: 'button', onclick: reset }, '🔁 Play again')));
        if (score >= 3) award(1, 'Nice shooting!', 'game-penalty');
        if (score === 5) { award(2, 'Goal Machine badge!', 'game-penalty5'); confetti(); }
        return;
      }
      const w = words[shot], right = lookup(w).he;
      const wrong = shuffle(all.filter(x => x !== w).map(x => lookup(x).he).filter(he => he !== right)).slice(0, 2);
      const choices = shuffle([right, ...wrong]);
      const keeper = h('span', { class: 'keeper', 'aria-hidden': 'true' }, '🧤');
      const ball = h('span', { class: 'ball', 'aria-hidden': 'true' }, '⚽');
      const goal = h('div', { class: 'goal' });
      choices.forEach((c, i) => {
        const b = h('button', { type: 'button', 'aria-label': 'Shoot to ' + c }, h('span', { class: 'he', lang: 'he' }, c));
        b.onclick = () => {
          if (busy) return; busy = true;
          const ok = c === right;
          const pos = ['17%', '50%', '83%'];
          const pr = pitch.getBoundingClientRect(), br = b.getBoundingClientRect();
          ball.style.left = (br.left + br.width / 2 - pr.left) + 'px';
          ball.style.bottom = (pr.bottom - (br.top + br.height * .55)) + 'px';
          ball.style.fontSize = '1.4rem';
          const keeperTo = ok ? pick([0, 1, 2].filter(k => k !== i)) : i;
          keeper.style.left = pos[keeperTo]; keeper.style.transform = `translateX(-50%) rotate(${keeperTo < 1 ? -40 : keeperTo > 1 ? 40 : 0}deg)`;
          if (ok) score++;
          results.push(ok);
          sfx(ok ? 'win' : 'bad');
          setTimeout(() => {
            pitch.append(h('div', { class: 'pen-banner', role: 'status' }, ok ? 'GOAL! ⚽' : 'SAVED! 🧤'));
            if (!ok) toast(w + ' = ' + right);
          }, 380);
          setTimeout(() => { shot++; busy = false; draw(); }, ok ? 1300 : 2100);
        };
        goal.append(b);
      });
      goal.append(keeper);
      pitch.append(
        h('div', { class: 'pen-word' }, h('small', {}, 'Shot ' + (shot + 1) + ' of 5 · Shoot at the right meaning!'), h('b', {}, w),
          h('button', { class: 'chip-btn', type: 'button', style: { marginTop: '6px' }, onclick: () => speak(w, .85) }, '🔊 Listen')),
        goal, ball,
        h('div', { class: 'pen-score', 'aria-label': score + ' goals' }, [0, 1, 2, 3, 4].map(k => h('span', {}, k < results.length ? (results[k] ? '⚽' : '❌') : '⚪'))));
    };
    box.append(tag('⚽ Game'), h('h3', {}, 'Penalty Shoot-out: Word Edition'),
      h('p', { class: 'muted' }, 'A word from the article appears. Kick the ball to the goal with the right Hebrew meaning!'), pitch);
    reset();
  };

  /* ----- Gorilla: vote ----- */
  widgets['vote-gorilla'] = box => {
    box.className = 'widget c-red';
    const out = h('div', { class: 'result-box', role: 'status', hidden: true });
    const btns = [['👥', 'Team 100 Men'], ['🦍', 'Team Gorilla']].map(([e, t], i) => {
      const b = h('button', { type: 'button', 'aria-pressed': 'false' }, h('span', { class: 'e', 'aria-hidden': 'true' }, e), t);
      b.onclick = () => { D().votes.gorilla = i; store.save(); sfx('good'); draw(); award(1, 'You joined the debate!', 'vote-gorilla'); };
      return b;
    });
    const draw = () => {
      const v = D().votes.gorilla;
      btns.forEach((b, i) => { b.classList.toggle('on', v === i); b.setAttribute('aria-pressed', String(v === i)); });
      if (v != null) { out.hidden = false; out.textContent = (v === 0 ? 'You chose Team 100 Men!' : 'You chose Team Gorilla!') + ' Read on to see what the writers think. Remember: this is only a hypothetical debate.'; }
    };
    box.append(tag('🗳️ Vote first'), h('h3', {}, 'Who do you think would win?'), h('div', { class: 'vote' }, btns), out);
    draw();
  };

  /* ----- Gorilla: quick maths ----- */
  widgets.scale = box => {
    box.className = 'widget c-red';
    const men = h('i', {}, '7,000 kg'), gor = h('i', {}, '200 kg');
    box.append(tag('🧮 Quick maths'), h('h3', {}, 'How heavy are 100 men?'),
      h('p', {}, 'If one man weighs about 70 kg, then 100 men weigh about ', h('b', {}, '7,000 kg'), '. A big silverback gorilla weighs up to ', h('b', {}, '200 kg'), '.'),
      h('div', { class: 'scale-bars' },
        h('div', { class: 'bar-row' }, h('span', {}, '👥 100 men'), h('div', { class: 'bar' }, men)),
        h('div', { class: 'bar-row' }, h('span', {}, '🦍 1 gorilla'), h('div', { class: 'bar g' }, gor))),
      h('p', { style: { marginTop: '10px' } }, 'That is as heavy as ', h('b', {}, '35 gorillas'), '! 🤯'),
      h('p', { class: 'muted small' }, '🌿 Did you know? Real gorillas are calm animals that mostly eat plants, and they are endangered. We should protect them!'));
    const io = new IntersectionObserver(es => {
      if (es[0].isIntersecting) { men.style.width = '100%'; gor.style.width = '9%'; io.disconnect(); }
    }, { threshold: .4 });
    io.observe(box); NEN.cleanup(() => io.disconnect());
  };

  /* ----- Word search ----- */
  widgets.wordsearch = box => {
    box.className = 'widget c-pink';
    const WORDS = ['special', 'excellent', 'evening', 'yizhak', 'about', 'girl'];
    const N = 10;
    // seeded random so the grid is the same every time
    let seed = 20261206; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    let grid, placed;
    for (let attempt = 0; attempt < 200; attempt++) {
      grid = Array.from({ length: N }, () => Array(N).fill(''));
      placed = {}; let ok = true;
      for (const w of [...WORDS].sort((x, y) => y.length - x.length)) {
        let done = false;
        for (let t = 0; t < 300 && !done; t++) {
          const [dr, dc] = [[0, 1], [1, 0], [1, 1]][Math.floor(rnd() * 3)];
          const r = Math.floor(rnd() * (N - dr * (w.length - 1))), c = Math.floor(rnd() * (N - dc * (w.length - 1)));
          if ([...w].every((ch, i) => !grid[r + dr * i][c + dc * i] || grid[r + dr * i][c + dc * i] === ch)) {
            [...w].forEach((ch, i) => { grid[r + dr * i][c + dc * i] = ch; });
            placed[w] = [...w].map((_, i) => (r + dr * i) * N + (c + dc * i)); done = true;
          }
        }
        if (!done) { ok = false; break; }
      }
      if (ok) break;
    }
    const abc = 'abcdefghijklmnoprstuvwy';
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!grid[r][c]) grid[r][c] = abc[Math.floor(rnd() * abc.length)];

    const colors = ['#e0378c', '#2f6bff', '#1fa463', '#f26b0f', '#7c5cff', '#0e9f93'];
    const found = new Set((D().games.ws || []).filter(w => WORDS.includes(w)));
    const wsEl = h('div', { class: 'ws', style: { gridTemplateColumns: `repeat(${N}, 1fr)` }, role: 'grid', 'aria-label': 'Word search letters' });
    const cells = [];
    for (let i = 0; i < N * N; i++) { const d = h('div', { 'data-i': i, role: 'gridcell' }, grid[Math.floor(i / N)][i % N]); cells.push(d); wsEl.append(d); }
    const bank = h('div', { class: 'bank' });
    const status = h('div', { class: 'result-box', role: 'status', hidden: true });
    const paint = () => {
      cells.forEach(c => { c.classList.remove('found'); c.style.background = ''; });
      WORDS.forEach((w, k) => { if (found.has(w)) placed[w].forEach(i => { cells[i].classList.add('found'); cells[i].style.background = colors[k]; }); });
      bank.replaceChildren(...WORDS.map(w => h('span', { class: found.has(w) ? 'got' : '' }, w === 'yizhak' ? 'Yizhak' : w,
        found.has(w) ? h('span', { class: 'he', lang: 'he' }, ' ' + (lookup(w) || {}).he) : null)));
      if (found.size === WORDS.length) { status.hidden = false; status.textContent = '🎉 Amazing! You found all six words!'; }
    };
    const line = (a, b) => {
      const r1 = Math.floor(a / N), c1 = a % N, r2 = Math.floor(b / N), c2 = b % N;
      const dr = Math.sign(r2 - r1), dc = Math.sign(c2 - c1), len = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1));
      if (!(r1 === r2 || c1 === c2 || Math.abs(r2 - r1) === Math.abs(c2 - c1))) return null;
      return Array.from({ length: len + 1 }, (_, i) => (r1 + dr * i) * N + (c1 + dc * i));
    };
    let start = null, pending = null, cur = null;
    const clearSel = () => cells.forEach(c => c.classList.remove('sel', 'start'));
    const showSel = path => { clearSel(); (path || []).forEach(i => cells[i].classList.add('sel')); };
    const check = path => {
      clearSel();
      if (!path || path.length < 2) return;
      const s = path.map(i => cells[i].textContent).join('');
      const w = WORDS.find(x => !found.has(x) && (x === s || x === [...s].reverse().join('')));
      if (w) {
        found.add(w); D().games.ws = [...found]; store.save(); sfx('good'); speak(w === 'yizhak' ? 'Yizhak' : w, .85);
        toast('✅ You found "' + (w === 'yizhak' ? 'Yizhak' : w) + '"');
        paint();
        if (found.size === WORDS.length) { sfx('win'); confetti(100); award(3, 'Word Hunter badge!', 'game-wordsearch'); }
      } else sfx('bad');
    };
    const cellAt = e => { const t = document.elementFromPoint(e.clientX, e.clientY); return t && t.parentNode === wsEl ? +t.dataset.i : null; };
    wsEl.addEventListener('pointerdown', e => {
      const i = cellAt(e); if (i == null) return;
      e.preventDefault();
      if (pending != null && pending !== i) { const p = line(pending, i); pending = null; check(p); return; }
      start = i; cur = i; showSel([i]); cells[i].classList.add('start');
      wsEl.setPointerCapture?.(e.pointerId);
    });
    wsEl.addEventListener('pointermove', e => {
      if (start == null) return;
      const i = cellAt(e); if (i == null || i === cur) return;
      cur = i; const p = line(start, i); if (p) showSel(p);
    });
    wsEl.addEventListener('pointerup', () => {
      if (start == null) return;
      if (cur === start) { pending = start; cells[start].classList.add('start'); }
      else check(line(start, cur));
      start = null;
    });
    const hint = h('button', { class: 'btn light', type: 'button' }, '💡 Hint');
    hint.onclick = () => {
      const w = WORDS.find(x => !found.has(x)); if (!w) return;
      const c = cells[placed[w][0]]; c.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.4)', background: '#f5b301' }, { transform: 'scale(1)' }], { duration: 700, iterations: 2 });
      toast('Look for "' + (w === 'yizhak' ? 'Yizhak' : w) + '" here!');
    };
    const resetBtn = h('button', { class: 'btn light', type: 'button', onclick: () => { found.clear(); D().games.ws = []; store.save(); status.hidden = true; paint(); } }, '↻ Start again');
    box.append(tag('🔎 Game'), h('h3', {}, 'Find the six words'), bank, wsEl, h('div', { class: 'row', style: { justifyContent: 'center' } }, hint, resetBtn), status);
    paint();
  };

  /* ----- Your Turn: questionnaire ----- */
  widgets.questionnaire = box => {
    const A = D().answers;
    const countAnswered = () => I.questionnaire.filter(q => { const v = A[q.id]; return Array.isArray(v) ? v.some(Boolean) : v != null && v !== ''; }).length;
    const saved = (q, v) => {
      A[q.id] = v; store.save();
      if (countAnswered() >= 5) award(2, 'My Voice badge! Thanks for sharing!', 'badge-voice');
    };
    const flash = el => { el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 1200); };
    let num = 0;
    const blocks = [];
    I.questionnaire.forEach((q, qi) => {
      if (q.bonus && !I.questionnaire[qi - 1].bonus) blocks.push(h('h2', { class: 'section-title bonus-head' }, h('span', { class: 'badge-ico' }, '🎁'), h('span', {}, 'The Bonus Round', h('br'), h('small', { class: 'muted', style: { fontSize: '.95rem', fontFamily: 'var(--font-body)' } }, 'Five more questions to share your Hanukkah spirit'))));
      num = q.bonus && !I.questionnaire[qi - 1].bonus ? 1 : num + 1;
      const ok = h('span', { class: 'saved-tag' }, '✓ saved');
      const head = h('div', { class: 'qtext', html: '<span class="num">' + num + '</span>' + NEN.wordsHTML(q.q, NEN.deskSet(NEN.article('questionnaire'))) });
      head.append(ok);
      const wrap = h('div', { class: 'qa' }, head);
      if (q.type === 'chips' || q.type === 'versus') {
        const chips = h('div', { class: q.type === 'versus' ? 'vote' : 'chips' });
        const draw = () => chips.replaceChildren(...q.options.map(o => {
          const on = A[q.id] === o;
          const parts = o.split(' '), e = parts.shift();
          const c = q.type === 'versus'
            ? h('button', { type: 'button', class: on ? 'on' : '', 'aria-pressed': String(on) }, h('span', { class: 'e', 'aria-hidden': 'true' }, e), parts.join(' '))
            : h('button', { class: 'chip' + (on ? ' on' : ''), type: 'button', 'aria-pressed': String(on) }, o);
          c.onclick = () => { saved(q, o); sfx('tap'); flash(ok); draw(); };
          return c;
        }));
        draw(); wrap.append(chips);
      } else if (q.type === 'text') {
        const inp = h('input', { type: 'text', placeholder: q.hint || 'Write your answer', 'aria-label': q.q, maxlength: 200 });
        inp.value = A[q.id] || '';
        inp.oninput = () => { saved(q, inp.value.trim()); flash(ok); };
        wrap.append(inp);
      } else if (q.type === 'three') {
        const vals = A[q.id] || ['', '', ''];
        wrap.append(h('div', { class: 'three' }, [0, 1, 2].map(i => {
          const inp = h('input', { type: 'text', placeholder: ['Light', 'Family', 'Yummy'][i], 'aria-label': 'Word ' + (i + 1), maxlength: 30 });
          inp.value = vals[i] || '';
          inp.oninput = () => { vals[i] = inp.value.trim(); saved(q, vals.slice()); flash(ok); };
          return inp;
        })));
      } else if (q.type === 'night') {
        const v = A[q.id] || { n: null, why: '' };
        const nights = h('div', { class: 'chips' });
        const draw = () => nights.replaceChildren(...[1, 2, 3, 4, 5, 6, 7, 8].map(n => {
          const c = h('button', { class: 'chip' + (v.n === n ? ' on' : ''), type: 'button', 'aria-pressed': String(v.n === n), style: { minWidth: '48px' } }, '🕯️ ' + n);
          c.onclick = () => { v.n = n; saved(q, Object.assign({}, v)); sfx('tap'); flash(ok); draw(); };
          return c;
        }));
        const why = h('input', { type: 'text', placeholder: 'Why? Because...', 'aria-label': 'Why', maxlength: 200, style: { marginTop: '10px' } });
        why.value = v.why || '';
        why.oninput = () => { v.why = why.value.trim(); saved(q, Object.assign({}, v)); flash(ok); };
        draw(); wrap.append(nights, why);
      } else if (q.type === 'flavor') {
        wrap.append(flavorLab(q, v => { saved(q, v); flash(ok); }));
      }
      blocks.push(wrap);
    });
    const summary = () => I.questionnaire.map((q, i) => {
      const v = A[q.id];
      let t = '';
      if (Array.isArray(v)) t = v.filter(Boolean).join(', ');
      else if (v && typeof v === 'object') t = v.n ? 'Night ' + v.n + (v.why ? ': ' + v.why : '') : (v.text || '');
      else t = v || '';
      return t ? (i + 1) + '. ' + q.q + '\n   ' + t : null;
    }).filter(Boolean).join('\n');
    const copyBtn = h('button', { class: 'btn', type: 'button' }, '📋 Copy my answers');
    copyBtn.onclick = async () => {
      const s = summary(); if (!s) { toast('Answer a question first!'); return; }
      const text = "My Hanukkah answers (Navon's English News)\n\n" + s;
      try {
        if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: 'My Hanukkah answers', text });
        else { await navigator.clipboard.writeText(text); toast('📋 Copied! Paste it to your family.'); }
      } catch (e) { /* user cancelled */ }
    };
    box.className = 'widget c-sky';
    box.append(tag('✏️ Your turn'), h('h3', {}, 'Tell us what you think!'),
      h('p', { class: 'muted small' }, 'Your answers are saved on this device. Write them, or talk about them with your family.'),
      ...blocks, h('div', { class: 'row', style: { marginTop: '14px' } }, copyBtn));
  };

  function flavorLab(q, onSave) {
    const fillings = [['🍓', 'Strawberry', '#e5484d'], ['🍫', 'Chocolate', '#5b3a1e'], ['🍮', 'Caramel', '#c68b3c'], ['💚', 'Pistachio', '#93c572'], ['🫐', 'Blueberry', '#4f5bd5'], ['🥭', 'Mango', '#ffb020']];
    const toppings = [['❄️', 'Powdered sugar', '#ffffff', ''], ['🍫', 'Chocolate glaze', '#4a2c16', ''], ['🌸', 'Pink icing', '#ff9ccc', ''], ['🌈', 'Rainbow sprinkles', '#fff1c7', '••••'], ['🥥', 'Coconut', '#fbfbf2', '····'], ['✨', 'Gold sprinkles', '#ffe58a', '✦✦✦']];
    const A = D().answers; const v = Object.assign({ f: 0, t: 0, text: '' }, typeof A[q.id] === 'object' ? A[q.id] : {});
    const glaze = h('div', { class: 'glaze' }), fill = h('div', { class: 'filling' }), spr = h('div', { class: 'sprinkles' });
    const name = h('b', {}), desc = h('div', { class: 'small muted' });
    const donut = h('div', { class: 'donut', 'aria-hidden': 'true' }, glaze, fill, spr);
    const fc = h('div', { class: 'chips' }), tc = h('div', { class: 'chips' });
    const draw = (save) => {
      const f = fillings[v.f], t = toppings[v.t];
      glaze.style.background = t[2]; fill.style.background = f[2]; spr.textContent = t[3];
      spr.style.color = t[1] === 'Rainbow sprinkles' ? '#e5484d' : '#c58a00';
      name.textContent = 'The ' + f[1] + ' ' + t[1] + ' Sufganiyah';
      desc.textContent = f[1] + ' filling with ' + t[1].toLowerCase() + ' on top. Yum!';
      fc.replaceChildren(...fillings.map((x, i) => { const c = h('button', { class: 'chip' + (v.f === i ? ' on' : ''), type: 'button' }, x[0] + ' ' + x[1]); c.onclick = () => { v.f = i; sfx('tap'); draw(true); }; return c; }));
      tc.replaceChildren(...toppings.map((x, i) => { const c = h('button', { class: 'chip' + (v.t === i ? ' on' : ''), type: 'button' }, x[0] + ' ' + x[1]); c.onclick = () => { v.t = i; sfx('tap'); draw(true); }; return c; }));
      if (save) onSave(Object.assign({}, v, { text: name.textContent + (v.own ? ' / ' + v.own : '') }));
    };
    const own = h('input', { type: 'text', placeholder: 'Or invent your own flavor!', 'aria-label': 'Your own flavor', maxlength: 80 });
    own.value = v.own || '';
    own.oninput = () => { v.own = own.value.trim(); draw(true); };
    draw(false);
    return h('div', { class: 'flavor' },
      h('div', { class: 'flavor-out' }, donut, h('div', {}, name, desc)),
      h('div', { class: 'small', style: { fontWeight: 700 } }, 'Filling:'), fc,
      h('div', { class: 'small', style: { fontWeight: 700 } }, 'Topping:'), tc, own);
  }
})();
