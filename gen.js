// Generador de preguntas y pregunta del día. Sin dependencias; nada sale del navegador.
(() => {
  const el = document.getElementById('bank');
  if (!el) return;
  const bank = JSON.parse(el.textContent); // [{c: categoría, q: pregunta}]
  const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const copy = (txt, btn) => {
    const done = () => { const t = btn.textContent; btn.textContent = 'Copied'; setTimeout(() => (btn.textContent = t), 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, () => {}); else done();
  };

  const g = document.querySelector('[data-gen]');
  if (g) {
    const cats = [...new Set(bank.map((x) => x.c))];
    let cur = 'All', seen = [];
    g.querySelector('.gchips').innerHTML = ['All', ...cats].map((c) => `<button type="button" class="gchip${c === 'All' ? ' on' : ''}" data-c="${h(c)}">${h(c)}</button>`).join('');
    const tag = g.querySelector('.gtag'), q = g.querySelector('.gq'), cnt = g.querySelector('.gcount');
    const pool = () => bank.filter((x) => cur === 'All' || x.c === cur);
    const next = () => {
      const p = pool();
      let left = p.filter((x) => !seen.includes(x.q));
      if (!left.length) { seen = []; left = p; } // no repite hasta agotar el grupo
      const x = left[Math.floor(Math.random() * left.length)];
      seen.push(x.q);
      tag.textContent = x.c; q.textContent = x.q;
      cnt.textContent = `${seen.length} of ${p.length} in this group`;
    };
    g.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.c) { cur = b.dataset.c; seen = []; g.querySelectorAll('.gchip').forEach((x) => x.classList.toggle('on', x === b)); next(); }
      else if (b.dataset.next !== undefined) next();
      else if (b.dataset.copy !== undefined) copy(q.textContent, b);
    });
    next();
  }

  const d = document.querySelector('[data-daily]');
  if (d) {
    // Misma pregunta para todo el mundo en la misma fecha local. 7919 es primo: recorre el banco entero antes de repetir.
    const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
    const at = (n) => bank[((((day - n) * 7919) % bank.length) + bank.length) % bank.length];
    const when = (n) => new Date(Date.now() - n * 864e5).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    const t = at(0);
    d.querySelector('.gdate').textContent = when(0);
    d.querySelector('.gtag').textContent = t.c;
    d.querySelector('.gq').textContent = t.q;
    const arch = d.querySelector('.garch');
    if (arch) arch.innerHTML = [1, 2, 3, 4, 5, 6].map((n) => `<li><span>${h(when(n))}</span> ${h(at(n).q)}</li>`).join('');
    d.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.copy !== undefined) copy(t.q, b);
      if (b.dataset.code !== undefined) copy(d.querySelector('textarea').value, b);
    });
  }
})();
