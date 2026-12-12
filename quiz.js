// Quiz para dos en un solo móvil. Las respuestas no salen del navegador. Sin dependencias.
document.querySelectorAll('.quiz').forEach((root) => {
  const Q = JSON.parse(root.dataset.quiz);
  const answers = [[], []]; // respuestas de la persona 1 y de la persona 2
  let who = 0, i = 0;
  const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const draw = (html) => { root.innerHTML = `<div class="qbox" aria-live="polite">${html}</div>`; };
  const intro = () => draw(`<p class="qstep">One phone, two players</p><p>Player 1 answers all ${Q.length} questions about themselves, then hands the phone to Player 2. Answers stay hidden until the end.</p><button class="btn" data-go>Player 1, start</button>`);
  const question = () => {
    const q = Q[i];
    draw(`<p class="qstep">Player ${who + 1} · question ${i + 1} of ${Q.length}</p><p class="qq">${h(q.q)}</p><div class="qopts">${q.o.map((o, k) => `<button class="qopt" data-k="${k}">${h(o)}</button>`).join('')}</div>`);
  };
  const pass = () => draw(`<p class="qstep">Done, Player 1</p><p>Hide your answers and hand the phone to Player 2.</p><button class="btn" data-go>Player 2, start</button>`);
  const result = () => {
    const same = Q.map((_, k) => answers[0][k] === answers[1][k]);
    const n = same.filter(Boolean).length;
    const msg = n >= 10 ? 'Very much in sync. Enjoy it, and still ask each other things.' : n >= 7 ? 'Mostly aligned, with a few differences worth a chat.' : n >= 4 ? 'Quite different in places, which is not a problem, just a reason to talk.' : 'Opposites in a lot of ways. That makes for great conversations.';
    const diff = Q.map((q, k) => same[k] ? '' : `<div class="qdiff"><b>${h(q.q)}</b><br>Player 1: ${h(q.o[answers[0][k]])}<br>Player 2: ${h(q.o[answers[1][k]])}<br><em>Talk about it: ${h(q.ask)}</em></div>`).join('');
    const match = Q.map((q, k) => same[k] ? `<li>${h(q.q)} <b>${h(q.o[answers[0][k]])}</b></li>` : '').join('');
    draw(`<p class="qstep">Your result</p><p class="qscore">${n} of ${Q.length} match</p><p>${msg}</p>${diff ? `<h3>Where you differed (start here)</h3>${diff}` : ''}${match ? `<h3>Where you matched</h3><ul>${match}</ul>` : ''}<button class="btn ghost" data-again>Play again</button>`);
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.again !== undefined) { answers[0] = []; answers[1] = []; who = 0; i = 0; intro(); return; }
    if (b.dataset.go !== undefined) { i = 0; question(); return; }
    if (b.dataset.k !== undefined) {
      answers[who][i] = +b.dataset.k;
      if (++i < Q.length) question(); else if (who === 0) { who = 1; pass(); } else result();
    }
  });
  intro();
});
