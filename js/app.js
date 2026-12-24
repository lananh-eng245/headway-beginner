// Screens and progress. Routes: #home, #u3-sb, #u3-wb
const App = (() => {
  const { h, esc } = UI, pic = (n, c = '') => `<img class="${c}" src="img/ic/${n}.svg" alt="">`;
  const root = document.getElementById('app'), LS = 'hwb.progress2';
  let data, prog = {};
  try { prog = JSON.parse(Vault.store.get(LS)) || {}; } catch {}
  const saved = k => prog[k];
  function save(k, o) {
    const was = isDone(k);
    prog[k] = { ...prog[k], ...o };
    if (o.s != null) prog[k].b = Math.max(prog[k].b || 0, o.s / o.n);
    Vault.store.set(LS, JSON.stringify(prog));
    if (!was && isDone(k)) paint();
  }
  const isDone = k => prog[k]?.b >= .6 || !!prog[k]?.done;   // 60% or better counts as finished
  // Progress keys come from the exercise itself, so moving an exercise does not lose its answers
  const hash = s => { let x = 5381; for (const c of s) x = (x * 33 ^ c.charCodeAt(0)) >>> 0; return x.toString(36); };
  const keyOf = (u, bk, b) => b.key ??= `${u.n}${bk}-${hash(JSON.stringify(b))}`;
  const partKeys = (u, bk, p) => p.b.filter(Ex.counts).map(b => keyOf(u, bk, b));
  const keysOf = (u, bk) => u[bk].flatMap(p => partKeys(u, bk, p));
  const ready = d => { d?.units.forEach(u => ['sb', 'wb'].forEach(bk => u[bk].forEach(p => { if (p.st) p.b = [...p.st.flatMap(s => s.b), ...p.more]; }))); return d; };
  const pct = ks => ks.length ? Math.round(ks.filter(isDone).length / ks.length * 100) : 0;
  const unitPct = u => pct([...keysOf(u, 'sb'), ...keysOf(u, 'wb')]);
  const BOOK = { sb: 'Student’s Book', wb: 'Workbook' };
  let repaint = () => {};
  const paint = () => repaint();

  function gate(err) {
    root.innerHTML = `<main class="gate"><div class="gart">${Scene.draw({ bg: 'park', alt: 'Các bạn nhỏ chào nhau trong công viên', it: [['woman-raising-hand', 250, 210, 170], ['man-raising-hand', 420, 215, 165], ['books', 600, 290, 90], ['dog-face', 130, 300, 86]], say: [['Hello!', 190, 120], ['Xin chào!', 470, 110, '#fff', -1]].map(([t, x, y, c, d]) => [x, y, t, c, d]) })}</div>
      <form><h1>Headway Beginner</h1><p>Nhập mật khẩu để vào lớp học.</p><label for="pw">Mật khẩu</label><input id="pw" type="password" autocomplete="current-password" required><label class="rm"><input id="rm" type="checkbox" checked> Ghi nhớ trên máy này</label><button class="btn">Vào học</button><p class="err" role="alert">${err || ''}</p></form></main>`;
    root.querySelector('form').onsubmit = async e => {
      e.preventDefault(); const b = root.querySelector('.btn'), er = root.querySelector('.err'); b.disabled = true; b.textContent = 'Đang mở…'; er.textContent = '';
      try { data = ready(await Vault.unlock(root.querySelector('#pw').value.trim(), root.querySelector('#rm').checked)); if (data) return route(); er.textContent = 'Mật khẩu chưa đúng, bạn thử lại nhé.'; }
      catch { er.textContent = 'Chưa tải được bài học. Kiểm tra mạng rồi thử lại nhé.'; }
      b.disabled = false; b.textContent = 'Vào học';
    };
  }

  const top = () => `<header class="top"><a href="#home" class="brand">${pic('waving-hand')}Headway Beginner</a><button class="btn ghost lock">Khóa lại</button></header>`;
  const foot = `<footer class="foot"><p>Trang tự học cá nhân. Bài tập được soạn lại theo trình tự Headway Beginner 5th edition. Audio và video thuộc bản quyền Oxford University Press. Hình minh họa: Fluent Emoji của Microsoft, giấy phép MIT.</p></footer>`;

  // Unit list drawn like the Student's Book contents: number column, title bar with page, photo
  const PAGE = [7, 15, 23, 31, 41, 51, 61, 71, 81, 91, 101, 111, 121, 131];
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#fff"/><path d="M5.5 12h11M12 6.5l5.5 5.5-5.5 5.5" fill="none" stroke="var(--g)" stroke-width="3"/></svg>';
  function home() {
    const next = data.units.find(u => unitPct(u) < 100) || data.units[0], started = Object.keys(prog).length > 0;
    root.innerHTML = `${top()}<main><section class="hero" style="--c:#ffd23f"><div class="htext"><h1>Nói tiếng Anh từ câu chào đầu tiên</h1><p>14 unit, mỗi unit học Student’s Book trước rồi luyện Workbook. Nghe, làm bài và nói ngay trên trang.</p><a class="btn big" href="#u${next.n}-sb">${started ? 'Học tiếp' : 'Bắt đầu'} Unit ${next.n}</a></div><div class="hart">${Scene.draw({ bg: 'city', alt: 'Bạn bè gặp nhau trên phố', it: [['bus', 560, 250, 150], ['woman-raising-hand', 210, 200, 170], ['man-raising-hand', 390, 205, 165], ['bicycle', 60, 280, 110], ['dog-face', 340, 320, 66]], say: [[120, 110, 'How are you?'], [430, 110, 'Fine, thanks!', '#ffd23f', -1]] })}</div></section>
      <section class="wrap"><h2>Lộ trình 14 unit</h2><div class="units">${data.units.map(u => { const p = unitPct(u); return `<article class="ucard ${u.n % 2 ? 'gr' : 'li'}"><p class="unum">${u.n}</p><h3><a href="#u${u.n}-sb">${esc(u.en)}<span class="upg">${ARROW}p${PAGE[u.n - 1]}</span></a></h3><a class="uart" href="#u${u.n}-sb" tabindex="-1" aria-hidden="true"><img data-pic="t${u.n}" alt=""></a><div class="ubody"><p>${esc(u.vi)}</p><div class="bar"><i style="width:${p}%"></i></div><p class="pc">${p ? `Đã xong ${p}%` : 'Chưa học'}</p><p class="steps"><a href="#u${u.n}-sb">Student’s Book</a><a href="#u${u.n}-wb">Workbook</a></p></div></article>`; }).join('')}</div></section></main>${foot}`;
    showPics();
    repaint = () => {};
  }

  // Pictures are decrypted a little before they scroll into view
  let watch;
  function showPics() {
    watch?.disconnect();
    watch = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; watch.unobserve(e.target); Vault.media(e.target.dataset.pic).then(s => { e.target.src = s; }, () => {}); }), { rootMargin: '900px' });
    root.querySelectorAll('img[data-pic]').forEach(i => watch.observe(i));
  }

  function book(u, bk) {
    const parts = u[bk], prev = bk === 'wb' ? [`#u${u.n}-sb`, 'Student’s Book'] : u.n > 1 ? [`#u${u.n - 1}-wb`, `Unit ${u.n - 1} Workbook`] : null;
    const nxt = bk === 'sb' ? [`#u${u.n}-wb`, 'Sang Workbook'] : data.units[u.n] ? [`#u${u.n + 1}-sb`, `Sang Unit ${u.n + 1}`] : ['#home', 'Về trang chính'];
    root.innerHTML = `${top()}<main style="--c:${u.c};--t:${u.t};--d:${u.d}"><section class="uhero"><div class="wrap"><div><p class="uno">Unit ${u.n}</p><h1>${esc(u.en)}</h1><p class="uvi">${esc(u.vi)}</p><ul class="goals">${u.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul></div><div class="hart">${Scene.draw(u.scene)}</div></div></section>
      <nav class="tabs" aria-label="Sách"><div class="wrap">${['sb', 'wb'].map(b => `<a href="#u${u.n}-${b}" ${b === bk ? 'aria-current="page"' : ''}>${pic(b === 'sb' ? 'open-book' : 'pencil')}${BOOK[b]}<small></small></a>`).join('')}</div></nav>
      <div class="wrap jump">${parts.map((p, i) => `<button data-i="${i}">${pic(p.i[0])}${esc(p.t)}</button>`).join('')}</div>
      <div class="wrap parts"></div><nav class="wrap pn">${prev ? `<a class="btn ghost" href="${prev[0]}">${prev[1]}</a>` : '<span></span>'}<a class="btn big" href="${nxt[0]}">${nxt[1]}</a></nav></main>${foot}`;
    const box = root.querySelector('.parts');
    parts.forEach((p, i) => {
      const el = h(`<article class="part p${i % 4}" id="part${i}"><header><div><p class="tag">${esc(p.s)} · ${BOOK[bk]} trang ${esc(p.p)}</p><h2>${esc(p.t)}</h2>${p.d ? `<p>${Ex.md(p.d)}</p>` : ''}</div><div class="stick">${p.i.map(n => pic(n)).join('')}</div></header><div class="pbody"></div></article>`);
      const add = (to, b) => to.append(Ex.build(b, keyOf(u, bk, b)));
      if (p.st) {
        p.st.forEach(s => { const x = h(`<section class="step"><h3>${s.n ? `<i>${esc(s.n)}</i>` : ''}<span>${Ex.md(s.t)}</span></h3></section>`); s.b.forEach(b => add(x, b)); el.lastElementChild.append(x); });
        if (p.more.length) { const x = h(`<section class="extra"><h3>${pic('flexed-biceps')}<span>Luyện thêm</span></h3></section>`); p.more.forEach(b => add(x, b)); el.lastElementChild.append(x); }
      } else p.b.forEach(b => add(el.lastElementChild, b));
      box.append(el);
    });
    root.querySelectorAll('.jump button').forEach(b => b.onclick = () => document.getElementById('part' + b.dataset.i).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }));
    showPics();
    repaint = () => {
      root.querySelectorAll('.tabs a').forEach((a, i) => { a.lastElementChild.textContent = pct(keysOf(u, ['sb', 'wb'][i])) + '%'; });
      parts.forEach((p, i) => { const ks = partKeys(u, bk, p), d = ks.length && ks.every(isDone); root.querySelector(`.jump [data-i="${i}"]`).classList.toggle('done', !!d); });
    };
    repaint();
  }

  function route() {
    if (!data) return;
    Media.stop();
    const m = /^#u(\d+)-(sb|wb)$/.exec(location.hash), u = m && data.units[m[1] - 1];
    u ? book(u, m[2]) : home();
    document.title = u ? `Unit ${u.n} ${u.en}, ${BOOK[m[2]]}` : 'Headway Beginner';
    root.querySelector('.lock').onclick = Vault.lock;
    scrollTo(0, 0);
  }
  addEventListener('hashchange', route);
  Vault.resume().then(d => { data = ready(d); d ? route() : gate(); });
  return { saved, save };
})();
