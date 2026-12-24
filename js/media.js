// Audio and video players. A track is fetched and decrypted when it scrolls into view.
const Media = (() => {
  const { h, esc } = window.UI = {
    esc: s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; },
  };
  let live = null;
  const stopOthers = m => { if (m) halt(true); if (live && live !== m) live.pause(); live = m; try { speechSynthesis.cancel(); } catch {} };
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seen.unobserve(e.target); e.target._load?.(); } }), { rootMargin: '300px' });
  const mmss = t => isFinite(t) ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}` : '0:00';
  const RATES = [1, .85, .7, 1.2];

  function audio(id, cap) {
    const book = id[0] === 's' ? 'Student’s Book' : 'Workbook', no = id.slice(1).replace('-0', '.').replace('-', '.');
    const el = h(`<div class="player"><button class="pp" aria-label="Phát ${book} ${no}"><img src="img/ic/play-button.svg" alt=""></button>
      <div class="pinfo"><b>${esc(cap || 'Nghe')}</b><small>Audio ${no}</small><input type="range" min="0" max="1000" value="0" aria-label="Vị trí"><span class="time">0:00</span></div>
      <button class="mini back">−3s</button><button class="mini rate">1×</button><button class="mini loop" aria-pressed="false">Lặp</button></div>`);
    const a = new Audio(), pp = el.querySelector('.pp'), im = pp.firstElementChild, r = el.querySelector('input'), tm = el.querySelector('.time');
    a.preload = 'auto';
    const load = () => Vault.media(id).then(u => { if (!a.src) a.src = u; }, () => { tm.textContent = 'Không tải được, bấm để thử lại'; throw 0; });
    el._load = () => load().catch(() => {});
    seen.observe(el);
    pp.onclick = async () => {
      if (!a.paused) return a.pause();
      stopOthers(a);
      if (!a.src) { el.classList.add('busy'); try { await load(); } catch { return; } finally { el.classList.remove('busy'); } }
      a.play().catch(() => { tm.textContent = 'Bấm lần nữa để nghe'; });
    };
    a.onplay = a.onpause = () => { im.src = `img/ic/${a.paused ? 'play' : 'pause'}-button.svg`; el.classList.toggle('on', !a.paused); };
    a.ontimeupdate = () => { if (a.duration) r.value = a.currentTime / a.duration * 1000; tm.textContent = `${mmss(a.currentTime)} / ${mmss(a.duration)}`; };
    a.onloadedmetadata = a.ontimeupdate;
    r.oninput = () => { if (a.duration) a.currentTime = r.value / 1000 * a.duration; };
    el.querySelector('.back').onclick = () => { a.currentTime = Math.max(0, a.currentTime - 3); };
    let ri = 0;
    el.querySelector('.rate').onclick = e => { ri = (ri + 1) % RATES.length; a.playbackRate = RATES[ri]; e.target.textContent = RATES[ri] + '×'; };
    el.querySelector('.loop').onclick = e => { a.loop = !a.loop; e.target.setAttribute('aria-pressed', a.loop); };
    return el;
  }

  function video(id, cap) {
    const el = h(`<figure class="video"><button class="vgo"><img src="img/ic/clapper-board.svg" alt=""><b>${esc(cap)}</b><span>Bấm để mở video</span></button></figure>`);
    el.firstElementChild.onclick = async e => {
      const b = e.currentTarget; b.querySelector('span').textContent = 'Đang mở video…'; b.disabled = true;
      try {
        const v = h('<video controls playsinline></video>');
        v.src = await Vault.media(id); v.onplay = () => stopOthers(v);
        b.replaceWith(v); v.play().catch(() => {});
      } catch { b.disabled = false; b.querySelector('span').textContent = 'Không mở được, bấm để thử lại'; }
    };
    return el;
  }

  // Model pronunciation for words and dialogue lines, spoken by the browser.
  let voice;
  const pick = () => { try { const v = speechSynthesis.getVoices(); voice = v.find(x => /en-GB/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)); } catch {} };
  try { pick(); speechSynthesis.addEventListener('voiceschanged', pick); } catch {}
  function say(t, done) {
    try {
      if (live) live.pause();
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t.replace(/_+/g, ' '));
      u.lang = 'en-GB'; if (voice) u.voice = voice; u.rate = .85; u.onend = u.onerror = () => done?.();
      speechSynthesis.speak(u);
    } catch { done?.(); }
  }

  // A word read by a speaker: all words of a unit are in one track, at = [start, length] in seconds.
  const tracks = new Map(); let word, timer, book;
  // Ends the running clip. done(true) means it was cut short, so a "play all" does not go on.
  const halt = cut => { clearTimeout(timer); const a = word; word = null; if (!a) return; a.pause(); const d = a.done; a.done = null; d?.(cut); };
  async function clip(id, at, done) {
    if (live) live.pause();
    try { speechSynthesis.cancel(); } catch {}
    halt(true);
    if (!tracks.has(id)) { const a = new Audio(); a.preload = 'auto'; tracks.set(id, a); a.ready = Vault.media(id).then(u => new Promise((ok, no) => { a.onloadedmetadata = ok; a.onerror = no; a.src = u; })); a.ready.catch(() => tracks.delete(id)); }
    const a = word = tracks.get(id), mine = a.done = cut => done?.(cut);
    try {
      await a.ready; if (a.done !== mine) return;
      a.currentTime = at[0]; await a.play(); if (a.done === mine) timer = setTimeout(halt, at[1] * 1000 + 60);
    } catch { if (a.done === mine) halt(); }
  }
  // Voices of the open unit: { text: [track, [start, length]] }
  const use = m => { book = m; };
  // A line in the lesson: the course's own recording when there is one, else the browser's voice.
  let turn = 0;
  const speak = (t, done) => { const n = ++turn, next = cut => { if (cut !== true && n === turn) done?.(); }, v = book?.[t]; if (v) return clip(v[0], v[1], next); halt(true); say(t, () => next()); };

  function recorder() {
    const el = h('<div class="rec"><button class="btn ghost"><img src="img/ic/studio-microphone.svg" alt="">Ghi âm giọng của mình</button><audio controls hidden></audio></div>');
    const b = el.firstElementChild, au = el.lastElementChild; let mr;
    const label = t => { b.lastChild.textContent = t; };
    b.onclick = async () => {
      if (mr?.state === 'recording') return mr.stop();
      try {
        const st = await navigator.mediaDevices.getUserMedia({ audio: true }), parts = [];
        stopOthers(null);
        mr = new MediaRecorder(st); mr.ondataavailable = e => parts.push(e.data);
        mr.onstop = () => { st.getTracks().forEach(t => t.stop()); au.src = URL.createObjectURL(new Blob(parts, { type: mr.mimeType })); au.hidden = false; b.classList.remove('live'); label('Ghi âm lại'); };
        mr.start(); b.classList.add('live'); label('Đang ghi, bấm để dừng');
      } catch { label('Chưa mở được micro, bạn cứ nói to nhé'); }
    };
    return el;
  }
  const stop = () => { turn++; live?.pause(); live = null; halt(true); try { speechSynthesis.cancel(); } catch {} };
  return { audio, video, say: speak, clip, use, recorder, stop };
})();
