/* RumourIn — a parody. The only real logic here is reaction counts and a
 * localStorage queue of rumours the reader posts themselves. */
(() => {
  const $ = (s) => document.querySelector(s);
  const RI = window.RI;
  const KEY = 'rumourin.v1';
  const state = JSON.parse(localStorage.getItem(KEY) || '{"myposts":[],"reacts":{}}');
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));

  const NEWS = [
    ['<b>Pantry coffee machine replaced</b><small>4 min ago · 412 heard this</small>', 1],
    ['<b>Appraisals "aligned to business outcomes"</b><small>2h · 1,204 heard this</small>', 1],
    ['<b>Backend team relocating to a Centre of Excellence</b><small>6h · unverified · 233 heard this</small>', 1],
  ];

  function badgeClass(b) { return 'b-' + b; }

  const RLABEL = { '👂': 'Heard it too', '🤨': 'Doubt', '🫖': 'Spill more' };
  function reactionRow(p) {
    return ['👂', '🤨', '🫖'].map((r) => {
      const key = p.id + ':' + r;
      const base = p.reactions[r] || 0;
      const on = !!state.reacts[key];
      const n = base + (on ? 1 : 0);
      return `<button class="react ${on ? 'on' : ''}" data-p="${p.id}" data-r="${r}">
        <span>${RLABEL[r]}</span><b>${n.toLocaleString('en-IN')}</b></button>`;
    }).join('') + `<button class="react" data-congrats="${p.id}"><b>Congratulate</b></button>`;
  }

  function renderPost(p) {
    const who = RI.people[p.who] || { name: 'Priya Menon', headline: '', initials: 'PM', color: '#0A66C2', tier: '' };
    const chain = (p.chain || []).map((c, i) =>
      `<span class="n">${esc(c)}</span>${i < p.chain.length - 1 ? '<i>→</i>' : ''}`).join('');
    return `<article class="card">
      <div class="post">
        <div class="post-top">
          <div class="p-av" style="background:${who.color}">${esc(who.initials)}</div>
          <div class="post-who">
            <div class="post-name" data-profile="${p.who}">${esc(who.name)}</div>
            <div class="post-head">${esc(who.headline)}</div>
            <div class="post-time">${esc(p.time)} · public</div>
          </div>
          <button class="more" aria-label="More">···</button>
        </div>
        ${p.promoted ? '<p class="promoted">Promoted · because you know someone who knows someone</p>' : ''}
        <span class="post-badge ${badgeClass(p.badge)}">● ${esc(p.badgeLabel)}</span>
        <div class="post-body">${esc(p.body)}</div>
        <div class="chain">
          <div class="chain-label">Chain of custody</div>
          <div class="chain-line">${chain}</div>
        </div>
        <div class="reacts">${reactionRow(p)}</div>
        <div class="post-foot">
          <button>${p.comments} comments</button>
          <button data-share="${p.id}">Forward</button>
          <button>Send</button>
        </div>
      </div>
    </article>`;
  }

  function myPostToPost(m) {
    return { id: m.id, who: 'priya', time: 'now', badge: m.badge, badgeLabel:
      { unverified:'Rumour · Unverified', confirmed:'Confirmed · 2 sources', baseless:'Baseless speculation' }[m.badge],
      reactions: { '👂':0,'🤨':0,'🫖':0 }, comments: 0, body: m.body, chain: [m.tier, 'Priya (you)'], promoted: false };
  }

  function render() {
    const mine = state.myposts.map(myPostToPost);
    $('#feed').innerHTML = [...mine, ...RI.posts].map(renderPost).join('');
    bindFeed();
  }

  function bindFeed() {
    document.querySelectorAll('.react[data-r]').forEach((b) => b.onclick = () => {
      const k = b.dataset.p + ':' + b.dataset.r;
      state.reacts[k] = !state.reacts[k];
      save(); render();
      const again = document.querySelector(`.react[data-p="${b.dataset.p}"][data-r="${b.dataset.r}"]`);
      if (again) { again.classList.add('confetti'); setTimeout(() => again.classList.remove('confetti'), 300); }
    });
    document.querySelectorAll('[data-congrats]').forEach((b) => b.onclick = () => {
      b.innerHTML = '<b>Congratulated</b>';
      b.classList.add('on');
    });
    document.querySelectorAll('[data-share]').forEach((b) => b.onclick = () => {
      b.innerHTML = 'Forwarded to 4 groups';
      b.classList.add('on');
    });
    document.querySelectorAll('[data-profile]').forEach((b) => b.onclick = () => openProfile(b.dataset.profile));
  }

  function openProfile(key) {
    const p = RI.people[key];
    if (!p) return;
    const n = RI.posts.filter((x) => x.who === key).length;
    $('#profileBody').innerHTML = `
      <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px">
        <div class="p-av" style="background:${p.color};width:56px;height:56px;font-size:18px">${esc(p.initials)}</div>
        <div><h2 style="margin:0 0 2px">${esc(p.name)}</h2>
        <div style="font-size:12px;color:#666">${esc(p.headline)}</div></div>
      </div>
      <span class="pro-pill">${esc(p.tier)}</span>
      <p class="pro-about">${esc(p.about)}</p>
      <div class="pro-grid">
        <div><b>${n}</b>rumours posted</div>
        <div><b>${(n * 137).toLocaleString('en-IN')}</b>people heard them</div>
        <div><b>Zero</b>verifications</div>
        <div><b>High</b>confidence anyway</div>
      </div>`;
    $('#profile').hidden = false;
  }

  /* ---- composer ---- */
  $('#openComposer').onclick = () => { $('#modal').hidden = false; $('#postText').focus(); };
  $('#closeModal').onclick = () => { $('#modal').hidden = true; };
  $('#publish').onclick = () => {
    const text = $('#postText').value.trim();
    if (text.length < 12) { $('#postText').focus(); $('#postText').style.borderColor = '#B24020'; return; }
    state.myposts.unshift({ id: 'm' + Date.now(), body: text, badge: $('#postBadge').value, tier: $('#postTier').value });
    save();
    $('#postText').value = ''; $('#postText').style.borderColor = '';
    $('#modal').hidden = true;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* ---- paywall ---- */
  const pay = $('#paywall');
  $('#premiumBtn').onclick = $('#analyticsBtn').onclick = () => { pay.hidden = false; };
  $('#closePay').onclick = () => { pay.hidden = true; };
  $('#payBtn').onclick = () => {
    $('#payNote').textContent = "'Premium' activated. You can now see exactly nothing, more beautifully.";
  };
  [$('#modal'), pay, $('#profile')].forEach((m) => m.addEventListener('click', (e) => { if (e.target === m) m.hidden = true; }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') [$('#modal'), pay, $('#profile')].forEach((m) => m.hidden = true); });

  /* ---- rails ---- */
  $('#news').innerHTML = NEWS.map(([t]) => `<li>${t}</li>`).join('');
  $('#peopleList').innerHTML = Object.entries(RI.people).filter(([k]) => k !== 'priya').map(([k, p]) => `
    <div class="person" data-profile="${k}">
      <div class="p-av" style="background:${p.color}">${esc(p.initials)}</div>
      <div style="min-width:0">
        <div class="p-name">${esc(p.name)}</div>
        <div class="p-head">${esc(p.headline.split('|')[0].trim())}</div>
        <span class="tier">${esc(p.tier)}</span>
      </div>
    </div>`).join('');

  /* ---- mobile tab bar ---- */
  document.querySelectorAll('.tabbar button').forEach((b) => b.onclick = () => {
    const tab = b.dataset.tab;
    if (tab === 'post') { $('#modal').hidden = false; $('#postText').focus(); return; }
    document.querySelectorAll('.tabbar button').forEach((x) => x.classList.toggle('on', x === b));
    const target = { home: 0, network: '.col-left .people', alerts: '.col-left .analytics', me: '.col-left .me' }[tab];
    if (tab === 'me') { openProfile('priya'); return; }
    if (tab === 'home') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const el = document.querySelector(target);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  render();
  document.documentElement.dataset.ready = '1';
})();
