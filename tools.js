// Herramientas gratuitas de la web. Cada página declara la suya en .tool[data-tool].
// Sin dependencias y sin servidor: lo que se escribe no sale del navegador. Los datos vienen en <script id="tdata">.
(() => {
  const root = document.querySelector('.tool');
  const dataEl = document.getElementById('tdata');
  if (!root || !dataEl) return;
  const D = JSON.parse(dataEl.textContent);
  const $ = (s, r = root) => r.querySelector(s);
  const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const copy = (txt, btn) => {
    const done = () => { const t = btn.dataset.t || (btn.dataset.t = btn.textContent); btn.textContent = 'Copied'; setTimeout(() => (btn.textContent = t), 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, () => {}); else done();
  };
  const num = (n) => n.toLocaleString('en-US');
  const DAY = 864e5;
  const fmt = (ms) => new Date(ms).toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
  const dim = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); // días del mes (m puede pasarse de 11)
  const mdate = (y, m, d) => Date.UTC(y, m, Math.min(d, dim(y, m))); // día d del mes m, recortado si el mes es más corto
  const now = new Date();
  const TODAY = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const parse = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? { y: +m[1], m: +m[2] - 1, d: +m[3], t: Date.UTC(+m[1], +m[2] - 1, +m[3]) } : null; };
  const iso = (t) => new Date(t).toISOString().slice(0, 10);
  const when = (n) => (n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${num(n)} days`);
  const hash = (s) => { let x = 2166136261; for (const c of s) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };
  const chips = (arr, cur, key) => arr.map(([v, l]) => `<button type="button" class="gchip${v === cur ? ' on' : ''}" data-${key}="${h(v)}">${h(l)}</button>`).join('');
  // Próximo aniversario de una fecha de inicio: { t: fecha, n: años que cumple }.
  const nextAnn = (s) => {
    let y = now.getFullYear(), t = mdate(y, s.m, s.d);
    if (t < TODAY) { y++; t = mdate(y, s.m, s.d); }
    return { t, n: y - s.y };
  };

  // Lo que se comparte viaja en el enlace (#...), que el navegador no manda al servidor.
  const enc = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const dec = (s) => { try { return JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))))); } catch { return null; } };
  const hashData = (k) => { const m = new RegExp(`^#${k}=(.+)$`).exec(location.hash); return m ? dec(m[1]) : null; };
  const linkFor = (k, o) => `${location.origin}${location.pathname}#${k}=${enc(o)}`;
  const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const onClick = (fn) => root.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) fn(b); });


  // ---------- Compartir en historias (Instagram, TikTok) ----------
  // Cada herramienta deja en `card` una función que describe su resultado; el botón [data-story] la pinta en una imagen 9:16.
  // Una web no puede publicar en esas apps: se abre el menú de compartir del móvil con la imagen, o se guarda.
  let card = null;
  const storyBtn = '<button type="button" class="btn story" data-story>Share on Instagram / TikTok</button>';
  // En el móvil el resultado sale bajo la pantalla: se lleva a la vista. En los tests solo si el paso anterior quedó fuera.
  const reveal = (el) => el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const keepTop = () => { if (root.getBoundingClientRect().top < 70) root.scrollIntoView({ block: 'start' }); };
  const progress = (i, n) => `<div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${i}"><i style="width:${(i / n) * 100}%"></i></div>`;
  const steps = (a) => `<ol class="how3">${a.map((x) => `<li>${x}</li>`).join('')}</ol>`;
  const FONT = 'Nunito, system-ui, sans-serif', INK = '#2B2240', ROSE = '#D95D7A', SOFT = '#7C7390';
  const wrap = (x, text, max) => String(text).split('\n').flatMap((para) => {
    const out = []; let line = '';
    for (const word of para.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (x.measureText(next).width <= max) line = next;
      else {
        if (line) out.push(line);
        line = word;
        while (x.measureText(line).width > max && line.length > 1) { let n = line.length - 1; while (n > 1 && x.measureText(line.slice(0, n)).width > max) n--; out.push(line.slice(0, n)); line = line.slice(n); }
      }
    }
    out.push(line); return out;
  });
  const mascot = (color) => new Promise((res) => {
    if (typeof huzzy !== 'function') { res(null); return; }
    const img = new Image();
    img.onload = () => res(img); img.onerror = () => res(null);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(huzzy(color).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" '))}`;
  });
  const rrect = (x, l, t, w, hh, r) => { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + hh, r); x.arcTo(l + w, t + hh, l, t + hh, r); x.arcTo(l, t + hh, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); };

  async function storyImage(c) {
    if (document.fonts) await Promise.all([700, 800].map((w) => document.fonts.load(`${w} 60px Nunito`))).catch(() => {});
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920;
    const x = cv.getContext('2d');
    x.fillStyle = '#FBF3F1'; x.fillRect(0, 0, 1080, 1920);
    x.fillStyle = '#F6D3D0'; x.beginPath(); x.ellipse(540, 1960, 880, 470, 0, 0, 7); x.fill();
    x.textAlign = 'center'; x.textBaseline = 'top';
    x.font = `60px ${FONT}`; [['💗', 130, 250], ['✨', 950, 300], ['💞', 130, 1790], ['💗', 950, 1800]].forEach(([e, l, t]) => x.fillText(e, l, t));
    const [a, b] = await Promise.all([mascot('#FFB9A8'), mascot('#E7B9CD')]);
    if (a) x.drawImage(a, 325, 140, 230, 230);
    if (b) x.drawImage(b, 525, 140, 230, 230);
    // tarjeta
    const top = 410, height = 1070;
    x.fillStyle = '#EBDCE0'; rrect(x, 70, top + 10, 940, height, 64); x.fill();
    x.fillStyle = '#fff'; rrect(x, 70, top, 940, height, 64); x.fill();
    x.strokeStyle = '#EFE0E4'; x.lineWidth = 4; x.stroke();
    // bloques: se miden y se encogen hasta que quepan en la tarjeta
    const blocks = [];
    const add = (text, size, weight, color, gap, box) => { if (text) blocks.push({ text, size, weight, color, gap, box }); };
    add(c.kicker && String(c.kicker).toUpperCase(), 38, 800, ROSE, 0);
    add(c.big, 250, 800, ROSE, 24);
    add(c.title, 76, 800, INK, 24);
    add(c.body, 54, 700, INK, 36);
    (c.lines || []).forEach((l, i) => add(l, 44, 700, c.boxes ? INK : SOFT, i ? 16 : 40, c.boxes));
    let k = 1, laid, total;
    for (; k > 0.3; k -= 0.04) {
      total = 0;
      laid = blocks.map((bl) => {
        const max = bl.box ? 740 : 820;
        let size = Math.round(bl.size * k);
        x.font = `${bl.weight} ${size}px ${FONT}`;
        // una palabra suelta no se parte: encoge solo su bloque, no toda la tarjeta
        const widest = Math.max(...String(bl.text).split(/\s+/).map((wd) => x.measureText(wd).width));
        if (widest > max) { size = Math.max(30, Math.floor((size * max) / widest)); x.font = `${bl.weight} ${size}px ${FONT}`; }
        const rows = wrap(x, bl.text, max), lh = Math.round(size * (bl.size > 150 ? 1.08 : 1.28));
        const hh = rows.length * lh + (bl.box ? 36 * k : 0);
        total += hh + bl.gap * k;
        return { ...bl, rows, lh, hh, font: size };
      });
      if (total <= height - 120) break;
    }
    let y = top + (height - total) / 2;
    for (const bl of laid) {
      y += bl.gap * k;
      if (bl.box) { x.setLineDash([14, 12]); x.strokeStyle = ROSE; x.lineWidth = 3; rrect(x, 130, y, 820, bl.hh, 28); x.stroke(); x.setLineDash([]); }
      x.font = `${bl.weight} ${bl.font}px ${FONT}`; x.fillStyle = bl.color;
      bl.rows.forEach((r, i) => x.fillText(r, 540, y + (bl.box ? 18 * k : 0) + i * bl.lh + (bl.lh - bl.font) / 2));
      y += bl.hh;
    }
    // llamada y dirección, con hueco punteado para la pegatina de enlace
    x.fillStyle = INK; x.font = `800 50px ${FONT}`; x.fillText(c.cta || 'Your turn', 540, 1530, 900);
    x.fillStyle = '#fff'; rrect(x, 110, 1610, 860, 130, 65); x.fill();
    x.setLineDash([16, 14]); x.strokeStyle = ROSE; x.lineWidth = 4; x.stroke(); x.setLineDash([]);
    x.fillStyle = ROSE; x.textBaseline = 'middle'; x.font = `800 40px ${FONT}`; x.fillText(`huzzy.app${location.pathname.replace(/\.html$/, '')}`, 540, 1677, 800);
    return new Promise((res) => cv.toBlob(res, 'image/png'));
  }

  async function shareStory(c, btn) {
    const link = c.link || `${location.origin}${location.pathname}`;
    if (navigator.clipboard) navigator.clipboard.writeText(link).catch(() => {}); // antes de esperar nada: aún cuenta como toque
    btn.disabled = true;
    const blob = await storyImage(c).catch(() => null);
    btn.disabled = false;
    if (!blob) return;
    const file = new File([blob], 'huzzy-story.png', { type: 'image/png' }), url = URL.createObjectURL(blob);
    const inApp = /Instagram|musical_ly|BytedanceWebview|TikTok|FBAN|FBAV|Snapchat/i.test(navigator.userAgent); // ahí no se puede descargar
    const canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
    document.querySelector('dialog.story-d')?.remove();
    const d = document.createElement('dialog'); d.className = 'story-d noprint'; d.setAttribute('aria-label', 'Share your story image');
    d.innerHTML = `<button type="button" class="cpx" data-close aria-label="Close">×</button><img src="${url}" alt="Your image to share, 9:16">
${canShare ? '<button type="button" class="btn" data-native>Share image</button>' : ''}
${inApp ? '<p><b>Press and hold the image to save it</b>, or take a screenshot.</p>' : `<a class="btn${canShare ? ' ghost' : ''}" href="${url}" download="huzzy-story.png">Save image</a>`}
<p class="tsub">Your link is copied. In an Instagram story, add the Link sticker, paste it and place it on the dotted box. On TikTok, post the image as a photo.</p>
<button type="button" class="btn ghost" data-link>Copy link again</button>`;
    d.addEventListener('click', (e) => {
      if (e.target === d || e.target.closest('[data-close]')) d.close();
      else if (e.target.closest('[data-native]')) navigator.share({ files: [file] }).catch(() => {});
      else if (e.target.closest('[data-link]')) copy(link, e.target.closest('[data-link]'));
    });
    d.addEventListener('close', () => { d.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); });
    document.body.append(d); d.showModal();
  }
  // Fuera de .tool también hay botones (párrafos), así que se escucha en el documento.
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-story]'); if (!b || !card) return; const c = card(b); if (c) shareStory(c, b); });

  const TOOLS = {
    // ---------- 1. Días juntos ----------
    days() {
      root.innerHTML = '<div class="tbox"><label class="tl" for="d">The day you got together</label><div class="trow"><input id="d" type="date" class="tin"><button type="button" class="btn" data-go>Count the days</button></div></div><div class="tout" aria-live="polite"></div>';
      const inp = $('#d'), out = $('.tout');
      inp.max = iso(TODAY);
      const MILES = [100, 200, 300, 365, 500, 730, 1000, 1500, 2000, 2500, 3000, 4000, 5000, 7000, 10000];
      const calc = (scroll) => {
        const s = parse(inp.value);
        if (!s) { out.innerHTML = '<p class="tmsg">Pick a date first.</p>'; card = null; return; }
        const days = Math.round((TODAY - s.t) / DAY);
        if (days < 0) { out.innerHTML = `<div class="tcard"><p class="tbig">${num(-days)}</p><p>days to go until ${fmt(s.t)}</p><div class="gbtns">${storyBtn}</div></div>`; card = () => ({ kicker: 'Countdown', big: num(-days), title: 'days to go', lines: [`Until ${fmt(s.t)}`], cta: 'Start your own countdown' }); return; }
        let y = now.getFullYear() - s.y, m = now.getMonth() - s.m, d = now.getDate() - s.d;
        if (d < 0) { m--; d += dim(now.getFullYear(), now.getMonth() - 1); }
        if (m < 0) { y--; m += 12; }
        const a = nextAnn(s);
        let mm = now.getFullYear() * 12 + now.getMonth(), mt = mdate(Math.floor(mm / 12), mm % 12, s.d);
        if (mt < TODAY) { mm++; mt = mdate(Math.floor(mm / 12), mm % 12, s.d); }
        const past = MILES.filter((n) => n <= days).slice(-1), next = MILES.filter((n) => n > days).slice(0, 4);
        const row = (n) => `<tr><td><b>Day ${num(n)}</b></td><td>${fmt(s.t + n * DAY)}<br><small>${n <= days ? 'passed' : when(Math.round((s.t + n * DAY - TODAY) / DAY))}</small></td></tr>`;
        const parts = [y && `${y} ${y === 1 ? 'year' : 'years'}`, m && `${m} ${m === 1 ? 'month' : 'months'}`, `${d} ${d === 1 ? 'day' : 'days'}`].filter(Boolean);
        card = () => ({ kicker: 'We have been together', big: num(days), title: days === 1 ? 'day' : 'days', lines: [parts.join(', '), `Since ${fmt(s.t)}`], cta: 'How long have you two been together?' });
        out.innerHTML = `<div class="tcard"><p class="tbig">${num(days)}</p><p class="tunit">${days === 1 ? 'day' : 'days'} together</p><p class="tsub">${parts.join(', ')}</p>
<ul class="tstats"><li><b>${num(Math.floor(days / 7))}</b> weeks</li><li><b>${num(Math.floor(days / 30.4375))}</b> months</li><li><b>${num(days * 24)}</b> hours</li></ul>
<p><b>Next anniversary:</b> year ${a.n}, ${fmt(a.t)} (${when(Math.round((a.t - TODAY) / DAY))})<br><b>Next monthiversary:</b> ${fmt(mt)} (${when(Math.round((mt - TODAY) / DAY))})</p>
<div class="gbtns">${storyBtn}<button type="button" class="btn ghost" data-link>Copy link</button></div>
<h3>Your next milestones</h3><table class="ttab"><tbody>${[...past, ...next].map(row).join('')}</tbody></table></div>`;
        if (scroll) reveal(out);
      };
      root.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.hasAttribute('data-go')) calc(true);
        else if (b.hasAttribute('data-link')) copy(`${location.origin}${location.pathname}?d=${inp.value}`, b);
      });
      inp.addEventListener('change', () => calc());
      const q = new URLSearchParams(location.search).get('d');
      if (parse(q)) { inp.value = q; calc(); }
    },

    // ---------- 2. Regalos por aniversario ----------
    gifts() {
      root.innerHTML = '<div class="tbox"><label class="tl" for="y">Which anniversary? Type the number of years</label><div class="trow"><input id="y" type="number" inputmode="numeric" class="tin" min="1" max="75" placeholder="5"><button type="button" class="btn" data-go>Show the gift</button></div><details class="more"><summary>Not sure? Use your date</summary><label class="tl" for="d">The day you got together or married</label><input id="d" type="date" class="tin"></details></div><div class="tout" aria-live="polite"></div>';
      const out = $('.tout');
      const entry = (y) => D.gifts.find((g) => g.y === y);
      const giftCard = (y, lead) => {
        const g = entry(y);
        document.querySelectorAll('tr[data-y]').forEach((r) => r.classList.toggle('on', +r.dataset.y === y));
        card = () => (g ? { kicker: 'Anniversary gift', big: `Year ${y}`, lines: [`Traditional: ${g.trad}`, `Modern: ${g.mod}`, `Gemstone: ${g.gem}`], cta: 'Which anniversary are you on?' }
          : { kicker: 'Anniversary gift', big: `Year ${y}`, title: 'No official gift. We get to choose.', cta: 'Which anniversary are you on?' });
        if (g) return `<div class="tcard"><p class="tsub">${lead}</p><p class="tbig">Year ${y}</p><ul class="tlist"><li><b>Traditional:</b> ${h(g.trad)}</li><li><b>Modern:</b> ${h(g.mod)}</li><li><b>Gemstone:</b> ${h(g.gem)}</li><li><b>Ideas:</b> ${h(g.idea)}</li></ul><div class="gbtns">${storyBtn}</div></div>`;
        const near = D.gifts.find((x) => x.y > y);
        return `<div class="tcard"><p class="tsub">${lead}</p><p class="tbig">Year ${y}</p><p>There is no official gift for year ${y}.${near ? ` The next milestone is year ${near.y}: ${h(near.trad)} (traditional) or ${h(near.mod)} (modern). Borrow its theme, or try ${h(near.idea.split(',')[0].toLowerCase())}.` : ' Pick a gift that matches the story of your years together.'}</p><div class="gbtns">${storyBtn}</div></div>`;
      };
      const go = (byDate) => {
        const s = byDate && parse($('#d').value), yr = Math.round(+$('#y').value);
        if (s) {
          if (s.t > TODAY) { out.innerHTML = '<p class="tmsg">That date is in the future. Type the year you are celebrating instead.</p>'; return; }
          const a = nextAnn(s);
          if (a.n < 1) { out.innerHTML = '<p class="tmsg">Your first anniversary is a year after that date.</p>'; return; }
          out.innerHTML = giftCard(a.n, `Your next anniversary is ${fmt(a.t)} (${when(Math.round((a.t - TODAY) / DAY))}).`);
        } else if (yr >= 1 && yr <= 75) out.innerHTML = giftCard(yr, 'The gifts for this anniversary:');
        else out.innerHTML = '<p class="tmsg">Type a number from 1 to 75.</p>';
        reveal(out);
      };
      root.addEventListener('click', (e) => { if (e.target.closest('[data-go]')) go(false); });
      root.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'y') go(false); });
      $('#d').addEventListener('change', () => go(true));
    },

    // ---------- 3. Generador de citas ----------
    dates() {
      const W = [['any', 'Anywhere'], ['home', 'At home'], ['out', 'Out'], ['outdoors', 'Outdoors']];
      const B = [['any', 'Any budget'], ['free', 'Free'], ['cheap', 'Up to $25'], ['splurge', 'Over $25']];
      let w = 'any', b = 'any', bag = [];
      const pool = () => D.dates.filter((x) => (w === 'any' || x.w === w) && (b === 'any' || (b === 'free' ? x.b === 0 : b === 'cheap' ? x.b <= 1 : x.b === 2)));
      root.innerHTML = '<div class="gen"><p class="gtag"></p><p class="gq" aria-live="polite"></p><div class="gbtns"><button type="button" class="btn" data-next>Another idea</button><button type="button" class="btn ghost" data-copy>Copy</button></div><p class="tl">Where?</p><div class="gchips" data-w></div><p class="tl">How much?</p><div class="gchips" data-b></div><div class="gbtns">' + storyBtn + '</div><p class="gcount"></p></div>';
      const tag = $('.gtag'), q = $('.gq'), cnt = $('.gcount');
      const draw = () => {
        $('[data-w]').innerHTML = chips(W, w, 'w'); $('[data-b]').innerHTML = chips(B, b, 'b');
      };
      const next = () => {
        const p = pool();
        if (!p.length) { card = null; tag.textContent = ''; q.textContent = 'No ideas match both filters. Try another budget.'; cnt.textContent = ''; return; }
        if (!bag.length) bag = p.map((_, i) => i).sort(() => Math.random() - 0.5);
        const x = p[bag.pop() % p.length];
        tag.textContent = `${W.find((v) => v[0] === x.w)[1]} · ${['Free', 'Up to $25', 'Over $25'][x.b]}`;
        card = () => ({ kicker: 'Date night idea', title: x.t, lines: [tag.textContent], cta: 'Get your own date idea' });
        q.textContent = x.t; cnt.textContent = `${p.length} ${p.length === 1 ? 'idea' : 'ideas'} in this selection`;
      };
      root.addEventListener('click', (e) => {
        const c = e.target.closest('button'); if (!c) return;
        if (c.dataset.w) { w = c.dataset.w; bag = []; draw(); next(); }
        else if (c.dataset.b) { b = c.dataset.b; bag = []; draw(); next(); }
        else if (c.hasAttribute('data-next')) next();
        else if (c.hasAttribute('data-copy')) copy(q.textContent, c);
      });
      draw(); next();
    },

    // ---------- 4. Nombre de pareja ----------
    ship() {
      root.innerHTML = '<div class="tbox"><div class="trow"><div><label class="tl" for="a">Your name</label><input id="a" class="tin" maxlength="24" autocomplete="off" placeholder="Alex"></div><div><label class="tl" for="b">Their name</label><input id="b" class="tin" maxlength="24" autocomplete="off" placeholder="Jamie"></div></div><button type="button" class="btn" data-go>Get our couple name</button></div><div class="tout" aria-live="polite"></div>';
      const out = $('.tout');
      const V = /[aeiouyáéíóúüàèìòùâêîôûäëïöå]/i;
      const isV = (c) => V.test(c);
      const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
      const clean = (s) => s.trim().replace(/[^\p{L}]/gu, '').toLowerCase();
      const blends = (a, b) => {
        const res = [];
        for (let i = 1; i <= a.length; i++) for (let j = 0; j < b.length; j++) {
          const w = a.slice(0, i) + b.slice(j);
          if (w === a || w === b || w.length < 4 || w.length > 11 || (i === a.length && j === 0)) continue;
          const left = i / a.length, right = (b.length - j) / b.length;
          if (Math.min(left, right) < 0.34) continue; // las dos personas tienen que notarse
          let s = Math.min(left, right) * 8 - Math.abs(w.length - (a.length + b.length) / 2 - 2);
          const x = a[i - 1], y = b[j];
          if (x === y) s -= 2;
          if (isV(x) !== isV(y)) s += 2; // unión consonante-vocal
          if (/[^aeiouy]{3}/.test(a.slice(Math.max(0, i - 2), i) + b.slice(j, j + 2).replace(/^(.)(.)?.*/, '$1$2'))) s -= 4;
          if (/(.)\1\1/.test(w)) s -= 5;
          res.push([w, s]);
        }
        return res.sort((p, q) => q[1] - p[1]).map((r) => r[0]);
      };
      let choose = () => {};
      const go = () => {
        const A = clean($('#a').value), B = clean($('#b').value);
        if (A.length < 2 || B.length < 2) { out.innerHTML = '<p class="tmsg">Type both names (at least two letters each).</p>'; return; }
        const ab = blends(A, B), ba = blends(B, A), mix = [];
        for (let i = 0; mix.length < 10 && (i < ab.length || i < ba.length); i++) for (const w of [ab[i], ba[i]]) if (w && !mix.includes(w) && mix.length < 10) mix.push(w);
        const na = cap(A), nb = cap(B);
        const names = mix.map(cap).concat(mix.length ? `#${na}${nb}` : []);
        let pick = names[0];
        card = () => ({ kicker: `${na} + ${nb}`, big: pick, title: 'is our couple name', cta: 'What is your couple name?' });
        const paint = () => {
          out.innerHTML = `<div class="tcard shipres"><p class="tsub">Your couple name</p><p class="tname">${h(pick)}</p><div class="gbtns">${storyBtn}<button type="button" class="btn ghost" data-c="${h(pick)}">Copy</button></div><p class="tl">Like another one better? Tap it</p><div class="gchips">${names.map((w) => `<button type="button" class="gchip${w === pick ? ' on' : ''}" data-pick="${h(w)}">${h(w)}</button>`).join('')}</div></div>`;
        };
        choose = (w) => { pick = w; paint(); };
        if (!names.length) { card = null; out.innerHTML = `<div class="tcard"><p>These names are too short to blend. Try a longer nickname, or use ${h(na)} & ${h(nb)}.</p></div>`; return; }
        paint(); reveal(out);
      };
      root.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-go')) go(); else if (b.dataset.pick) choose(b.dataset.pick); else if (b.dataset.c) copy(b.dataset.c, b); });
      root.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input')) go(); });
    },

    // ---------- 5. ¿Es sana mi relación? ----------
    healthy() {
      const Q = D.health, ans = [];
      let i = 0;
      const draw = (html) => { root.innerHTML = `<div class="qbox" aria-live="polite">${html}</div>`; };
      const ask = () => {
        const q = Q[i];
        draw(`${progress(i, Q.length)}<p class="qstep">Question ${i + 1} of ${Q.length}</p><p class="qq">${h(q.q)}</p><div class="qopts">${q.o.map((o, k) => `<button type="button" class="qopt" data-k="${k}">${h(o)}</button>`).join('')}</div>${i ? '<p><button type="button" class="btn ghost" data-back>Back</button></p>' : '<p class="tsub">Think about the last few months. Your answers stay on your phone.</p>'}`);
      };
      const result = () => {
        const pts = ans.map((k) => 2 - k); // la primera respuesta vale 2
        const areas = {};
        Q.forEach((q, n) => { (areas[q.a] = areas[q.a] || { s: 0, m: 0 }); areas[q.a].s += pts[n]; areas[q.a].m += 2; });
        const total = pts.reduce((a, b) => a + b, 0), max = Q.length * 2;
        const safety = Q.map((q, n) => (q.a === 'Safety' ? pts[n] : 2));
        const worst = Math.min(...safety);
        let band = total >= 20 ? ['Healthy, with room to keep growing', 'Most of the basics are in place. Keep asking each other questions so it stays that way.'] : total >= 14 ? ['A good base with a few areas to work on', 'Nothing here says the relationship is in trouble, but one or two areas deserve an honest conversation.'] : total >= 8 ? ['Several areas need attention', 'It is worth talking about this together, and a couples counselor can help if the conversations get stuck.'] : ['A lot to look at', 'Many of your answers suggest this relationship is hard right now. Talking to a counselor or someone you trust can help.'];
        if (worst === 0) band = ['Please read the safety note first', 'Fear or control in a relationship matters more than any total score. The areas below can wait.'];
        const rest = Object.entries(areas).filter(([k]) => k !== 'Safety').sort((x, y) => x[1].s / x[1].m - y[1].s / y[1].m);
        const low = rest[0][0];
        const bars = Object.entries(areas).map(([k, v]) => `<li><span>${h(k)}</span><i style="--w:${Math.round((v.s / v.m) * 100)}%"></i><b>${v.s}/${v.m}</b></li>`).join('');
        const safe = worst < 2 ? `<div class="tsafe"><h3>${worst === 0 ? 'Your safety answers matter most' : 'A note about safety'}</h3><p>${worst === 0 ? 'You told us you are afraid of your partner or that they control parts of your life. That deserves to be taken seriously, whatever your total score.' : 'Some of your answers suggest pressure or tension that can wear you down. If it feels worse over time, please talk to someone.'}</p><p>In the US, the National Domestic Violence Hotline is free and private: <b>1-800-799-7233</b>, text <b>START</b> to <b>88788</b>, or chat at <a href="https://www.thehotline.org" rel="noopener">thehotline.org</a>. Outside the US, search for your local helpline. If you are in immediate danger, call your emergency number.</p></div>` : '';
        card = worst < 2 ? null : () => ({ kicker: 'Is our relationship healthy?', big: `${total}/${max}`, title: band[0], lines: [`Strongest: ${rest[rest.length - 1][0]}`, `To work on: ${low}`], cta: 'Take the quiz yourself' });
        draw(`${safe}<p class="qstep">Your result</p><p class="qscore">${total} of ${max}</p><h3>${band[0]}</h3><p>${band[1]}</p>${card ? `<div class="gbtns">${storyBtn}</div>` : ''}<ul class="tbars">${bars}</ul><h3>Start with: ${h(low.toLowerCase())}</h3><p>This was your lowest area. Try these with your partner:</p><ul>${D.talk[low].map((t) => `<li>${h(t)}</li>`).join('')}</ul><p>This is a prompt for reflection, not a diagnosis. For more to talk about, try the <a href="/relationship-check-in-questions">relationship check-in questions</a> or <a href="/questions-to-reconnect-with-your-partner">questions to reconnect</a>.</p><p><button type="button" class="btn ghost" data-again>Take it again</button></p>`);
      };
      root.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.hasAttribute('data-again')) { ans.length = 0; i = 0; ask(); keepTop(); }
        else if (b.hasAttribute('data-back')) { i--; ask(); }
        else if (b.dataset.k !== undefined) { ans[i] = +b.dataset.k; if (++i < Q.length) ask(); else result(); keepTop(); }
      });
      ask();
    },

    // ---------- 6. Cartas y mensajes ----------
    letters() {
      const T = [['anniversary', 'Anniversary'], ['apology', 'Apology'], ['missyou', 'I miss you'], ['iloveyou', 'I love you'], ['birthday', 'Birthday'], ['thanks', 'Thank you']];
      const HINT = { anniversary: 'our trip to Lisbon', apology: 'forgetting our dinner', missyou: 'our Sunday walks', iloveyou: 'the way you laugh', birthday: 'our trip last summer', thanks: 'cooking dinner every night' };
      let type = 'anniversary', last = '';
      root.innerHTML = `<div class="tbox"><p class="tl">What is it for?</p><div class="gchips" data-t></div><div class="trow"><div><label class="tl" for="n">Their name</label><input id="n" class="tin" maxlength="30" autocomplete="off" placeholder="Sam"></div><div><label class="tl" for="m">Your name</label><input id="m" class="tin" maxlength="30" autocomplete="off" placeholder="Alex"></div></div><label class="tl" for="dd">Add a detail (optional)</label><input id="dd" class="tin wide" maxlength="80" autocomplete="off"><button type="button" class="btn" data-go>Write my message</button></div><div class="tout" aria-live="polite"></div>`;
      const out = $('.tout');
      const draw = () => { $('[data-t]').innerHTML = chips(T, type, 't'); $('#dd').placeholder = HINT[type]; };
      const fill = (tpl) => {
        const n = $('#n').value.trim() || 'love', me = $('#m').value.trim(), d = $('#dd').value.trim().replace(/[.!?\s]+$/, '');
        return tpl.replace(/([.!?"]) \{me\}$/, '$1 — {me}').replace(/\[\[([\s\S]*?)\]\]/g, (_, s) => (d ? s : '')).replaceAll('{n}', n).replaceAll('{me}', me).replaceAll('{d}', d)
          .replace(/ +\n/g, '\n').replace(/ {2,}/g, ' ').replace(/[,\s—]+$/, '').trim();
      };
      const go = () => {
        const pool = D.letters[type];
        let pick; do pick = fill(pool[Math.floor(Math.random() * pool.length)][1]); while (pool.length > 1 && pick === last);
        last = pick;
        card = () => ({ kicker: T.find((v) => v[0] === type)[1], body: $('#res').value.trim(), cta: 'Write your own message' });
        out.innerHTML = `<div class="tcard"><label class="tl" for="res">Edit it until it sounds like you</label><textarea id="res" class="tletter" rows="${Math.min(14, pick.split('\n').length + 3)}">${h(pick)}</textarea><div class="gbtns"><button type="button" class="btn" data-copy>Copy</button><button type="button" class="btn ghost" data-go>Another version</button>${storyBtn}</div></div>`;
        const t = $('#res'); t.style.height = `${t.scrollHeight + 4}px`;
        reveal(out);
      };
      root.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.t) { type = b.dataset.t; draw(); }
        else if (b.hasAttribute('data-go')) go();
        else if (b.hasAttribute('data-copy')) copy($('#res').value, b);
      });
      draw();
    },

    // ---------- 7. Calculadora del amor ----------
    love() {
      root.innerHTML = '<div class="tbox"><div class="trow"><div><label class="tl" for="a">Your name</label><input id="a" class="tin" maxlength="30" autocomplete="off" placeholder="Alex"></div><div><label class="tl" for="b">Their name</label><input id="b" class="tin" maxlength="30" autocomplete="off" placeholder="Jamie"></div></div><details class="more"><summary>Add birthdays for a zodiac match (optional)</summary><div class="trow"><div><label class="tl" for="da">Your birthday</label><input id="da" type="date" class="tin"></div><div><label class="tl" for="db">Their birthday</label><input id="db" type="date" class="tin"></div></div></details><button type="button" class="btn" data-go>Calculate our love score</button></div><div class="tout" aria-live="polite"></div>';
      const out = $('.tout');
      const SIGNS = [[1, 20, 'Aquarius', 'Air'], [2, 19, 'Pisces', 'Water'], [3, 21, 'Aries', 'Fire'], [4, 20, 'Taurus', 'Earth'], [5, 21, 'Gemini', 'Air'], [6, 21, 'Cancer', 'Water'], [7, 23, 'Leo', 'Fire'], [8, 23, 'Virgo', 'Earth'], [9, 23, 'Libra', 'Air'], [10, 23, 'Scorpio', 'Water'], [11, 22, 'Sagittarius', 'Fire'], [12, 22, 'Capricorn', 'Earth']];
      const sign = (v) => { const s = parse(v); if (!s) return null; const m = s.m + 1; let r = SIGNS[SIGNS.length - 1]; for (const x of SIGNS) if (m > x[0] || (m === x[0] && s.d >= x[1])) r = x; return { n: r[2], e: r[3] }; };
      const EL = { 'Fire+Fire': 'Two fires: lots of energy and passion. Just take turns being the one who cools down.', 'Earth+Earth': 'Two grounded signs: steady, loyal and good at building a life. Keep some spontaneity.', 'Air+Air': 'Two curious minds: great conversation, lots of ideas. Make sure feelings get airtime too.', 'Water+Water': 'Two deep feelers: very tuned in to each other. Say things out loud so nothing is guessed.', 'Air+Fire': 'Air feeds fire: a lively, playful mix that rarely gets boring.', 'Earth+Water': 'Earth holds water: a nurturing, steady mix with lots of care.', 'Earth+Fire': 'Opposites: fire brings spark, earth brings stability. Respect each other\'s pace.', 'Air+Earth': 'Different speeds: air dreams, earth plans. You balance each other when you listen.', 'Fire+Water': 'Steam or fizzle: strong feelings on both sides. Talk before it boils.', 'Air+Water': 'Mind meets heart: you can learn a lot from how the other one feels and thinks.' };
      const QS = ['What is one thing you would like us to do more of this year?', 'What did you think of me the first time we met?', 'What does a perfect lazy day look like for you?', 'How do you like to be comforted when you are upset?', 'What is something small I do that you love?', 'Where would you like us to be in five years?', 'What is a fear you have never told me about?', 'What song reminds you of us?', 'What do you need more of from me right now?', 'What is your favorite memory of the two of us?', 'What is one thing you are proud of this year?', 'What is something new you would like us to try together?'];
      const go = () => {
        const clean = (s) => s.trim().toLowerCase().replace(/[^\p{L}]/gu, '');
        const A = clean($('#a').value), B = clean($('#b').value);
        if (!A || !B) { out.innerHTML = '<p class="tmsg">Type both names.</p>'; return; }
        const k = [A, B].sort().join('|'), hv = hash(k), pct = 46 + (hv % 54);
        const t = pct >= 90 ? 'Written in the stars (or at least in the letters)' : pct >= 75 ? 'A great match' : pct >= 60 ? 'Promising' : 'Opposites can attract';
        const qs = [0, 1, 2].map((n) => QS[(hv + n * 5) % QS.length]);
        const sa = sign($('#da').value), sb = sign($('#db').value);
        const z = sa && sb ? `<h3>${sa.n} and ${sb.n}</h3><p>${EL[[sa.e, sb.e].sort().join('+')]}</p>` : '';
        const names = `${$('#a').value.trim()} + ${$('#b').value.trim()}`;
        card = () => ({ kicker: names, big: `${pct}%`, title: t, lines: sa && sb ? [`${sa.n} and ${sb.n}`] : [], cta: 'Test your names' });
        out.innerHTML = `<div class="tcard"><p class="tsub">${h($('#a').value.trim())} + ${h($('#b').value.trim())}</p><p class="tbig">${pct}%</p><h3>${t}</h3><div class="tmeter"><i style="--w:${pct}%"></i></div><div class="gbtns">${storyBtn}</div>${z}<p class="tsub">Just for fun: the score only uses the letters in your names. Want something real? Ask each other:</p><ul>${qs.map((x) => `<li>${h(x)}</li>`).join('')}</ul><p>More on the <a href="/couples-quiz">couples quiz</a> or the <a href="/couples-question-generator">question generator</a>.</p></div>`;
        reveal(out);
      };
      root.addEventListener('click', (e) => { if (e.target.closest('[data-go]')) go(); });
      root.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input')) go(); });
    },

    // ---------- 8. Quiz "¿cuánto me conoces?" ----------
    makequiz() {
      const Q = D.knowme;
      const draw = (html) => { root.innerHTML = `<div class="qbox" aria-live="polite">${html}</div>`; };
      addEventListener('hashchange', () => location.reload()); // pegar otro enlace en la misma pestaña
      const fromHash = /^#q=(.+)$/.exec(location.hash);
      const data = fromHash && dec(fromHash[1]);
      const valid = data && Array.isArray(data.a) && data.a.length === Q.length && data.a.every((k) => Number.isInteger(k) && k >= 0 && k < 4);
      let i = 0; const mine = [], guess = [];
      const step = (guessing) => {
        const q = Q[i], name = valid ? h(String(data.n || 'your partner').slice(0, 24)) : '';
        draw(`${progress(i, Q.length)}<p class="qstep">${guessing ? 'Guess' : 'About you'} · question ${i + 1} of ${Q.length}</p><p class="qq">${h(guessing ? q.you.replace('{n}', String(data.n || 'your partner').slice(0, 24)) : q.me)}</p><div class="qopts">${q.o.map((o, k) => `<button type="button" class="qopt" data-k="${k}">${h(o)}</button>`).join('')}</div>`);
        return name;
      };
      if (valid) {
        const nm = String(data.n || 'Your partner').slice(0, 24);
        draw(`<p class="qstep">A quiz for you</p><p class="qq">${h(nm)} made a quiz about themselves. How well do you know them?</p><p>${Q.length} questions. Pick what you think ${h(nm)} answered.</p><button type="button" class="btn" data-start>Start the quiz</button>`);
        root.addEventListener('click', (e) => {
          const b = e.target.closest('button'); if (!b) return;
          if (b.hasAttribute('data-start')) { i = 0; step(true); keepTop(); }
          else if (b.hasAttribute('data-mine')) location.href = location.pathname;
          else if (b.dataset.k !== undefined) {
            guess[i] = +b.dataset.k;
            if (++i < Q.length) { step(true); keepTop(); return; }
            const hit = Q.filter((_, n) => guess[n] === data.a[n]).length;
            const msg = hit >= 10 ? 'You know them really well.' : hit >= 7 ? 'You know them well, with a few surprises.' : hit >= 4 ? 'You know the basics. Time to ask more questions.' : 'Plenty to discover. That is the fun part.';
            const miss = Q.map((q, n) => (guess[n] === data.a[n] ? '' : `<div class="qdiff"><b>${h(q.you.replace('{n}', nm))}</b><br>You said: ${h(q.o[guess[n]])}<br>${h(nm)} said: ${h(q.o[data.a[n]])}</div>`)).join('');
            card = () => ({ kicker: `${String(data.n || 'My partner').slice(0, 24)}'s quiz`, big: `${hit}/${Q.length}`, title: 'How well do I know them?', lines: [msg], cta: 'How well does your partner know you?' });
            draw(`<p class="qstep">Your result</p><p class="qscore">${hit} of ${Q.length}</p><p>${msg}</p><div class="gbtns">${storyBtn}</div>${miss ? `<h3>Ask about these</h3>${miss}` : '<p>A perfect score!</p>'}<p><button type="button" class="btn" data-mine>Make your own quiz</button> <button type="button" class="btn ghost" data-start>Try again</button></p>`);
          }
        });
        return;
      }
      draw(`${steps([`Answer ${Q.length} questions about you`, 'Send your partner the link', 'They guess and you see their score'])}<label class="tl" for="nm">Your first name</label><div class="trow"><input id="nm" class="tin" maxlength="24" autocomplete="off" placeholder="Alex"><button type="button" class="btn" data-start>Start my quiz</button></div>`);
      let name = '';
      root.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.hasAttribute('data-start') && $('#nm')) { name = $('#nm').value.trim().replace(/[<>&"]/g, ''); i = 0; step(false); }
        else if (b.dataset.k !== undefined) {
          mine[i] = +b.dataset.k;
          keepTop();
          if (++i < Q.length) { step(false); return; }
          const link = `${location.origin}${location.pathname}#q=${enc({ n: name || 'Your partner', a: mine })}`;
          draw(`<p class="qstep">Done</p><p class="qq">Send this link to your partner</p><textarea class="tletter" rows="3" readonly aria-label="Quiz link">${h(link)}</textarea><div class="gbtns"><button type="button" class="btn" data-copy>Copy link</button>${navigator.share ? '<button type="button" class="btn ghost" data-share>Share</button>' : ''}</div><div class="gbtns">${storyBtn}</div><p>They guess your answers and see their score. Your answers are in the link, so anyone who has it can find them out.</p>`);
          root.dataset.link = link;
          card = () => ({ kicker: 'Quiz time', big: '?', title: `How well do you know ${name || 'me'}?`, lines: [`${Q.length} questions. Let's see your score.`], cta: 'Tap the link and guess', link });
        } else if (b.hasAttribute('data-copy')) copy(root.dataset.link, b);
        else if (b.hasAttribute('data-share')) navigator.share({ title: 'How well do you know me?', text: 'I made a quiz about me. How well do you know me?', url: root.dataset.link }).catch(() => {});
      });
    },
    // ---------- 9. Solicitud de novio/novia ----------
    application() {
      const F = D.apply, TYPES = [['Boyfriend', 'Boyfriend'], ['Girlfriend', 'Girlfriend'], ['Partner', 'Partner']];
      const sent = hashData('r'), inv = hashData('f');
      const type = (v) => (TYPES.some((t) => t[0] === v) ? v : 'Boyfriend');
      const str = (v, n = 200) => String(v || '').slice(0, n);
      addEventListener('hashchange', () => location.reload());
      root.dataset.print = '1';
      if (sent && Array.isArray(sent.a)) {
        root.innerHTML = `<div class="tcard sheet"><h2>${type(sent.t)} application</h2>${sent.to ? `<p class="tsub">To: ${h(str(sent.to, 40))}</p>` : ''}<dl>${F.map((f, i) => `<dt>${h(f.k)}</dt><dd>${h(str(sent.a[i])) || '—'}</dd>`).join('')}</dl><p class="sign">Decision: &nbsp; ☐ Hired &nbsp; ☐ Second interview &nbsp; ☐ Keep on file</p></div><div class="gbtns noprint">${storyBtn}<button type="button" class="btn ghost" onclick="print()">Print</button><button type="button" class="btn ghost" data-own>Make your own</button></div>`;
        card = () => ({ kicker: `New ${type(sent.t).toLowerCase()} application`, title: str(sent.a[0], 40) || 'A serious candidate', boxes: true, lines: [5, 7, 8, 14].filter((i) => sent.a[i]).map((i) => `${F[i].k.replace(/\?$/, '')}: ${str(sent.a[i], 80)}`), cta: 'Would you hire them?' });
        onClick((b) => { if (b.hasAttribute('data-own')) location.href = location.pathname; });
        return;
      }
      let t = type(inv && inv.t), mode = 'apply';
      const to = str(inv && inv.n, 40);
      const fields = F.map((f, i) => `<div><label class="tl" for="f${i}">${h(f.k)}</label>${f.o ? `<select id="f${i}" class="tin"><option value=""></option>${f.o.map((o) => `<option>${h(o)}</option>`).join('')}</select>` : `<input id="f${i}" class="tin" maxlength="200" autocomplete="off" placeholder="${h(f.p)}">`}</div>`).join('');
      root.innerHTML = `${inv ? '' : '<div class="seg noprint" role="group" aria-label="What do you want to do?"><button type="button" data-mode="apply">Fill in an application</button><button type="button" data-mode="hire">Get applications</button></div>'}<div class="gchips noprint" data-t></div>
<div data-panel="apply"><div class="tbox sheet"><h2 data-title></h2><p class="tsub noprint">${to ? `${h(to)} is waiting for your application.` : 'Answer what you like, then send it.'}</p><div><label class="tl" for="to">Who are you applying to?</label><input id="to" class="tin" maxlength="40" autocomplete="off" value="${h(to)}"></div>${fields}<p class="sign">Decision: &nbsp; ☐ Hired &nbsp; ☐ Second interview &nbsp; ☐ Keep on file</p></div>
<div class="gbtns noprint"><button type="button" class="btn" data-send>Send my application</button><button type="button" class="btn ghost" onclick="print()">Print</button></div><p class="tmsg noprint" aria-live="polite" data-msg></p></div>
<div data-panel="hire" class="tbox noprint" hidden>${steps(['Type your name', 'Send them the link', 'They fill it in and send it back'])}<label class="tl" for="me">Your name</label><input id="me" class="tin wide" maxlength="40" autocomplete="off" placeholder="Alex"><div class="gbtns"><button type="button" class="btn" data-blank>Copy the link to send</button></div><p class="tsub">Or tell everyone on your story that applications are open:</p><div class="gbtns">${storyBtn}</div></div>`;
      card = () => {
        const me = $('#me').value.trim();
        return { kicker: 'Now hiring', big: '💌', title: `${t} applications are open`, lines: [me ? `Apply to ${me}` : 'Send me yours', `${F.length} questions. Serious candidates only.`], cta: 'Apply here', link: linkFor('f', { t, n: me }) };
      };
      const msg = (m) => { $('[data-msg]').textContent = m; };
      const draw = () => {
        $('[data-t]').innerHTML = chips(TYPES, t, 't'); $('[data-title]').textContent = `${t} application`;
        root.querySelectorAll('[data-mode]').forEach((b) => { b.classList.toggle('on', b.dataset.mode === mode); b.setAttribute('aria-pressed', b.dataset.mode === mode); });
        root.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== mode; });
      };
      onClick((b) => {
        if (b.dataset.mode) { mode = b.dataset.mode; draw(); }
        else if (b.dataset.t) { t = b.dataset.t; draw(); }
        else if (b.hasAttribute('data-send')) {
          const a = F.map((_, i) => $(`#f${i}`).value.trim());
          if (!a.some(Boolean)) { msg('Fill in at least one answer first.'); return; }
          const url = linkFor('r', { t, to: $('#to').value.trim(), a });
          if (navigator.share) navigator.share({ title: `${t} application`, text: 'My application is in. Would you hire me?', url }).catch(() => {});
          else { copy(url, b); msg('Link copied. Paste it in a chat.'); }
        } else if (b.hasAttribute('data-blank')) copy(linkFor('f', { t, n: $('#me').value.trim() }), b);
      });
      draw();
    },

    // ---------- 10. Cupones de amor ----------
    coupons() {
      root.dataset.print = '1';
      root.innerHTML = '<div class="tbox noprint"><div class="trow"><div><label class="tl" for="from">From</label><input id="from" class="tin" maxlength="24" autocomplete="off" placeholder="Alex"></div><div><label class="tl" for="to">To</label><input id="to" class="tin" maxlength="24" autocomplete="off" placeholder="Jamie"></div></div><p class="tsub">Tap any coupon to change the words. × removes it.</p><div class="gbtns"><button type="button" class="btn" onclick="print()">Print or save as PDF</button>' + storyBtn + '</div></div><ul class="coupons"></ul><div class="gbtns noprint"><button type="button" class="btn ghost" data-add>+ Add your own coupon</button><button type="button" class="btn" onclick="print()">Print or save as PDF</button></div>';
      const ul = $('.coupons');
      const who = () => [['From', $('#from').value.trim()], ['To', $('#to').value.trim()]].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join(' · ');
      const add = (text) => {
        ul.insertAdjacentHTML('beforeend', `<li><small>Love coupon</small><div class="cpt" contenteditable="true" role="textbox" aria-label="Coupon text">${h(text)}</div><span class="cpf">${h(who())}</span><button type="button" class="cpx noprint" data-x aria-label="Remove coupon">×</button></li>`);
      };
      D.coupons.forEach(add);
      card = () => {
        const all = [...ul.querySelectorAll('.cpt')].map((c) => c.textContent.trim()).filter(Boolean), to = $('#to').value.trim();
        return { kicker: to ? `Love coupons for ${to}` : 'My love coupons', boxes: true, lines: all.slice(0, 6).concat(all.length > 6 ? [`and ${all.length - 6} more`] : []), cta: 'Make your own coupon book' };
      };
      root.addEventListener('input', (e) => { if (e.target.matches('#from,#to')) ul.querySelectorAll('.cpf').forEach((s) => { s.textContent = who(); }); });
      onClick((b) => {
        if (b.hasAttribute('data-x')) b.closest('li').remove();
        else if (b.hasAttribute('data-add')) { add('Write your own'); ul.lastElementChild.querySelector('.cpt').focus(); }
      });
    },

    // ---------- Cartas "open when" (el HTML ya viene con las cartas) ----------
    openwhen() {
      root.dataset.print = '1';
      const boxes = () => [...root.querySelectorAll('.owl input')];
      root.addEventListener('input', (e) => { if (e.target.id === 'from') root.querySelectorAll('.ows').forEach((s) => { const v = e.target.value.trim(); s.textContent = v ? `Love, ${v}` : ''; }); });
      root.addEventListener('change', () => { $('[data-all]').textContent = boxes().some((c) => c.checked) ? 'Untick all' : 'Tick all'; });
      onClick((b) => {
        if (b.hasAttribute('data-copy')) { const li = b.closest('li'); copy(['h3', '.owt', '.ows'].map((s) => li.querySelector(s).textContent).filter(Boolean).join('\n\n'), b); }
        else if (b.hasAttribute('data-all')) { const on = !boxes().some((c) => c.checked); boxes().forEach((c) => { c.checked = on; }); b.textContent = on ? 'Untick all' : 'Tick all'; }
        else if (b.dataset.mode) { root.dataset.mode = b.dataset.mode; print(); }
      });
    },

    // ---------- 11. Juego del zapato ----------
    shoe() {
      const CATS = [['all', 'All'], ...D.shoe.map((g, i) => [String(i), g.h.replace(/ (shoe game )?questions$/i, '').replace('Future and wedding', 'Wedding')])];
      let cat = 'all', n = 20, list = [];
      root.dataset.print = '1';
      root.innerHTML = '<div class="tbox noprint"><p class="tl">What kind of questions?</p><div class="gchips" data-c></div><p class="tl">How many?</p><div class="gchips" data-n></div></div><div class="tout" aria-live="polite"></div>';
      const out = $('.tout');
      const draw = () => { $('[data-c]').innerHTML = chips(CATS, cat, 'c'); $('[data-n]').innerHTML = chips([['15', '15'], ['20', '20'], ['25', '25']], String(n), 'n'); };
      const show = () => {
        out.innerHTML = list.length ? `<div class="gbtns noprint"><button type="button" class="btn" onclick="print()">Print the list</button><button type="button" class="btn ghost" data-copy>Copy</button><button type="button" class="btn ghost" data-make>Shuffle</button></div><div class="tcard sheet"><h2>Shoe game questions</h2><ol class="pick">${list.map((q, i) => `<li><span>${h(q)}</span><button type="button" class="cpx noprint" data-x="${i}" aria-label="Remove question">×</button></li>`).join('')}</ol></div><div class="gbtns noprint">${storyBtn}</div>` : '';
        card = () => ({ kicker: 'Wedding shoe game', title: 'Who is it going to be?', lines: list.slice(0, 6), boxes: true, cta: 'Get your question list' });
      };
      const make = () => { list = shuffle(cat === 'all' ? D.shoe.flatMap((g) => g.items) : D.shoe[+cat].items).slice(0, n); show(); };
      onClick((b) => {
        if (b.dataset.c) { cat = b.dataset.c; draw(); make(); }
        else if (b.dataset.n) { n = +b.dataset.n; draw(); make(); }
        else if (b.hasAttribute('data-make')) make();
        else if (b.dataset.x !== undefined) { list.splice(+b.dataset.x, 1); show(); }
        else if (b.hasAttribute('data-copy')) copy(list.map((q, i) => `${i + 1}. ${q}`).join('\n'), b);
      });
      draw(); make();
    },

    // ---------- 12. Juegos ----------
    games() {
      const W = [['text', 'Over text'], ['phone', 'On the phone'], ['person', 'Together'], ['distance', 'Long distance']];
      let w = 'text', bag = [], cur;
      root.innerHTML = '<div class="gen"><p class="tl">How are you playing?</p><div class="gchips" data-w></div><p class="gq" aria-live="polite"></p><p class="ghow"></p><p class="tl">Send this to start</p><p class="gsay"></p><div class="gbtns"><button type="button" class="btn" data-copy>Copy message</button><button type="button" class="btn ghost" data-next>Another game</button></div><div class="gbtns">' + storyBtn + '</div></div>';
      const next = () => {
        if (!bag.length) bag = shuffle(D.games.filter((g) => g.w.includes(w)));
        cur = bag.pop();
        card = () => ({ kicker: 'Wanna play?', title: cur.n, body: cur.first, lines: [cur.how], cta: 'Reply with your answer' });
        $('.gq').textContent = cur.n; $('.ghow').textContent = cur.how; $('.gsay').textContent = cur.first;
      };
      const draw = () => { $('[data-w]').innerHTML = chips(W, w, 'w'); bag = []; next(); };
      onClick((b) => {
        if (b.dataset.w) { w = b.dataset.w; draw(); }
        else if (b.hasAttribute('data-next')) next();
        else if (b.hasAttribute('data-copy')) copy(`Want to play ${cur.n.toLowerCase()}? ${cur.first}`, b);
      });
      draw();
    },

    // ---------- 13. Acuerdo de pareja ----------
    contract() {
      let tone = 'sweet';
      root.dataset.print = '1';
      root.innerHTML = '<div class="tbox noprint"><div class="trow"><div><label class="tl" for="a">Your name</label><input id="a" class="tin" maxlength="30" autocomplete="off" placeholder="Alex"></div><div><label class="tl" for="b">Their name</label><input id="b" class="tin" maxlength="30" autocomplete="off" placeholder="Jamie"></div></div><p class="tl">Tone</p><div class="gchips" data-t></div><button type="button" class="btn" data-go>Make our contract</button><details class="more"><summary>Choose or add rules (optional)</summary><div class="checks"></div><label class="tl" for="own">Your own rules, one per line</label><textarea id="own" class="tletter" rows="3"></textarea><button type="button" class="btn" data-go>Make our contract</button></details></div><div class="tout" aria-live="polite"></div>';
      const out = $('.tout');
      let text = '';
      const draw = () => {
        $('[data-t]').innerHTML = chips([['sweet', 'Sweet'], ['funny', 'Funny'], ['both', 'Sweet + funny'], ['home', 'Living together'], ['distance', 'Long distance']], tone, 't');
        const list = tone === 'both' ? [...D.clauses.sweet, ...D.clauses.funny] : D.clauses[tone];
        const extra = [...D.clauses.sweet.slice(10), ...D.clauses.funny.slice(10)]; // opcionales: sin marcar, para que quepa en una hoja
        $('.checks').innerHTML = list.map((c) => `<label><input type="checkbox" ${extra.includes(c) ? '' : 'checked'} value="${h(c)}"><span>${h(c)}</span></label>`).join('');
      };
      onClick((b) => {
        if (b.dataset.t) { tone = b.dataset.t; draw(); }
        else if (b.hasAttribute('data-go')) {
          const a = $('#a').value.trim() || 'Partner one', z = $('#b').value.trim() || 'Partner two';
          const cl = [...root.querySelectorAll('.checks input:checked')].map((i) => i.value).concat($('#own').value.split('\n').map((s) => s.trim()).filter(Boolean));
          if (!cl.length) { out.innerHTML = '<p class="tmsg">Tick or write at least one clause.</p>'; return; }
          const intro = `This agreement is made on ${fmt(TODAY)} between ${a} and ${z}, who like each other enough to write it down. They agree that:`;
          const end = 'This agreement can be changed at any time, as long as both say yes. It is a promise between two people, not a legal contract.';
          text = `Relationship agreement\n\n${intro}\n\n${cl.map((c, i) => `${i + 1}. ${c}`).join('\n')}\n\n${end}`;
          out.innerHTML = `<div class="tcard sheet"><h2>Relationship agreement</h2><p>${h(intro)}</p><ol>${cl.map((c) => `<li>${h(c)}</li>`).join('')}</ol><p>${end}</p><div class="signs"><p><span></span>${h(a)}</p><p><span></span>${h(z)}</p></div></div><div class="gbtns noprint"><button type="button" class="btn" onclick="print()">Print and sign</button><button type="button" class="btn ghost" data-copy>Copy text</button>${storyBtn}</div>`;
          card = () => ({ kicker: 'Relationship agreement', title: `${a} + ${z}`, lines: cl.slice(0, 6).map((c, i) => `${i + 1}. ${c}`).concat(cl.length > 6 ? [`and ${cl.length - 6} more`] : []), cta: 'Write yours' });
          reveal(out);
        } else if (b.hasAttribute('data-copy')) copy(text, b);
      });
      draw();
    },

    // ---------- 14. Test de compatibilidad ----------
    compat() {
      const Q = D.compat, mine = [];
      const okAns = (a) => Array.isArray(a) && a.length === Q.length && a.every((k, i) => Number.isInteger(k) && k >= 0 && k < Q[i].o.length);
      const got = hashData('c');
      const first = got && okAns(got.a) ? { n: String(got.n || 'Your partner').slice(0, 24), a: got.a } : null;
      addEventListener('hashchange', () => location.reload());
      const draw = (html) => { root.innerHTML = `<div class="qbox" aria-live="polite">${html}</div>`; };
      let i = 0, name = '', other = first, link = '';
      const ask = () => {
        const q = Q[i];
        draw(`${progress(i, Q.length)}<p class="qstep">${h(name)} · question ${i + 1} of ${Q.length}</p><p class="qq">${h(q.q)}</p><div class="qopts">${q.o.map((o, k) => `<button type="button" class="qopt" data-k="${k}">${h(o)}</button>`).join('')}</div>${i ? '<p><button type="button" class="btn ghost" data-back>Back</button></p>' : ''}`);
      };
      const intro = () => draw(`${other ? `<p class="qq">${h(other.n)} has answered. Your turn.</p><p>Answer about yourself. At the end you see where you match.</p>` : steps([`You answer ${Q.length} questions about yourself`, 'Your partner answers the same ones', 'You see where you match'])}<label class="tl" for="nm">Your first name</label><div class="trow"><input id="nm" class="tin" maxlength="24" autocomplete="off" placeholder="Alex"><button type="button" class="btn" data-start>Start the test</button></div>`);
      const result = () => {
        const areas = {};
        Q.forEach((q, n) => { const v = (areas[q.a] = areas[q.a] || { s: 0, m: 0 }); v.m++; if (mine[n] === other.a[n]) v.s++; });
        const same = Q.filter((_, n) => mine[n] === other.a[n]).length, pct = Math.round((same / Q.length) * 100);
        const bars = Object.entries(areas).map(([k, v]) => `<li><span>${h(k)}</span><i style="--w:${Math.round((v.s / v.m) * 100)}%"></i><b>${v.s}/${v.m}</b></li>`).join('');
        const diff = Q.map((q, n) => (mine[n] === other.a[n] ? '' : `<div class="qdiff"><b>${h(q.q)}</b><br>${h(other.n)}: ${h(q.o[other.a[n]])}<br>${h(name)}: ${h(q.o[mine[n]])}</div>`)).join('');
        draw(`<p class="qstep">${h(other.n)} and ${h(name)}</p><p class="tbig">${pct}%</p><p>You chose the same answer on ${same} of ${Q.length} questions. Different is not bad: it is what is worth talking about.</p><ul class="tbars">${bars}</ul>${diff ? `<h3>Talk about these</h3>${diff}` : '<p>You matched on every single one.</p>'}<div class="gbtns">${storyBtn}<button type="button" class="btn ghost" data-res>Copy the result</button><button type="button" class="btn ghost" data-new>Start over</button></div>`);
        card = () => ({ kicker: `${other.n} + ${name}`, big: `${pct}%`, title: 'same answers', lines: Object.entries(areas).map(([k, v]) => `${k}: ${v.s} of ${v.m}`), cta: 'Take it together' });
        link = `${other.n} and ${name} matched on ${same} of ${Q.length} (${pct}%). Try it: ${location.origin}${location.pathname}`;
      };
      const done = () => {
        if (other) { result(); return; }
        link = linkFor('c', { n: name, a: mine });
        draw(`<p class="qstep">Your part is done</p><p class="qq">Now it is your partner's turn</p><textarea class="tletter" rows="3" readonly aria-label="Link for your partner">${h(link)}</textarea><div class="gbtns"><button type="button" class="btn" data-res>Copy link</button><button type="button" class="btn ghost" data-pass>Answer on this phone</button></div><p>The link contains your answers, so send it only to your partner.</p>`);
      };
      onClick((b) => {
        if (b.hasAttribute('data-start')) { name = $('#nm').value.trim() || (other ? 'You' : 'Partner one'); i = 0; ask(); keepTop(); }
        else if (b.hasAttribute('data-back')) { i--; ask(); }
        else if (b.hasAttribute('data-pass')) { other = { n: name, a: [...mine] }; mine.length = 0; intro(); }
        else if (b.hasAttribute('data-new')) { location.href = location.pathname; }
        else if (b.hasAttribute('data-res')) copy(link, b);
        else if (b.dataset.k !== undefined) { mine[i] = +b.dataset.k; if (++i < Q.length) ask(); else done(); keepTop(); }
      });
      intro();
    },

    // ---------- 15. Párrafos ----------
    paragraphs() {
      card = (b) => ({ body: b.closest('li').firstChild.textContent.trim(), kicker: b.closest('ol').previousElementSibling.textContent.replace(/ paragraphs( for (him|boyfriend))?/i, ''), cta: 'Copy your own' });
      root.innerHTML = '<div class="gchips" data-j></div>';
      const hs = [...document.querySelectorAll('.article > h2')].filter((x) => x.nextElementSibling && x.nextElementSibling.tagName === 'OL');
      $('[data-j]').innerHTML = hs.map((x, i) => { x.id = `p${i}`; return `<a class="gchip" href="#p${i}">${h(x.textContent.replace(/ paragraphs( for (him|boyfriend))?/i, ''))}</a>`; }).join('');
      document.querySelectorAll('.article > ol > li').forEach((li) => {
        const text = li.textContent;
        li.insertAdjacentHTML('beforeend', ' <button type="button" class="btn ghost copyp">Copy</button> <button type="button" class="btn ghost copyp" data-story>Share</button>');
        li.querySelector('.copyp').addEventListener('click', (e) => copy(text, e.currentTarget));
      });
    },
  };
  (TOOLS[root.dataset.tool] || (() => {}))();
})();
