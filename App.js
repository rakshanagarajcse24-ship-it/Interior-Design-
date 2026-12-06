'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ROOMS = ['Living Room', 'Master Bedroom', 'Guest Bedroom', "Kids' Bedroom", 'Kitchen', 'Dining Room', 'Bathroom', 'Study or Home Office', 'Balcony', 'Full Home', 'Other'];
const PROPS = ['Apartment', 'Independent House', 'Villa', 'Office', 'Other'], PROJS = ['New Interior', 'Renovation', 'Partial Makeover'];
const STYLES = ['Modern', 'Minimalist', 'Contemporary', 'Traditional', 'Scandinavian', 'Luxury'];
const SERVICES = ['Living Room Design', 'Bedroom Design', 'Modular Kitchen', 'Wardrobes', 'Complete Home Interiors'];
const PALETTES = ['Ivory & beige', 'Earthy green', 'Charcoal & brass', 'Soft blue', 'Warm terracotta'];
const COLORS = ['#CBB8A0', '#8A7968', '#2B2724', '#6F7F5E', '#B98B73', '#E7DFD2', '#3F5266'];
const FINISHES = ['Matte', 'Fabric', 'Velvet', 'Leather-look', 'Walnut', 'Oak'];
const WALLS = ['#EFE8DC', '#D9CBB8', '#C9D0BE', '#B9C4CE', '#E3C9BC', '#8A7968'];
const FLOORS = ['#C8AE8B', '#A98B66', '#8B6B4A', '#D8D2C8', '#6E6A64'];
const PRESETS = {
  'Modern Minimalist': { wall: '#EFE8DC', floor: '#D8D2C8', style: 'Minimalist' },
  'Warm Contemporary': { wall: '#E3C9BC', floor: '#A98B66', style: 'Contemporary' },
  'Elegant Luxury': { wall: '#8A7968', floor: '#6E6A64', style: 'Luxury' },
  'Scandinavian': { wall: '#B9C4CE', floor: '#C8AE8B', style: 'Scandinavian' },
  'Traditional Indian': { wall: '#D9CBB8', floor: '#8B6B4A', style: 'Traditional' },
  'Earthy and Natural': { wall: '#C9D0BE', floor: '#A98B66', style: 'Modern' }
};
// name, width ft, depth ft, indicative price (INR)
const CAT = {
  'Sofas & seating': { opts: ['L-shaped', 'Straight', 'Sectional', 'Loveseat', 'Recliner'], items: [['Sofa', 7, 3, 55000], ['Armchair', 3, 3, 18000], ['Recliner', 3, 3, 32000]] },
  'Beds & headboards': { opts: ['Low platform', 'Tufted headboard', 'Storage bed'], items: [['King bed', 6.5, 7, 60000], ['Queen bed', 5, 6.8, 48000]] },
  'Wardrobes & cupboards': { opts: ['Sliding doors', 'Hinged doors', 'Sliding + mirror'], items: [['Wardrobe', 6, 2, 70000], ['Cupboard', 3, 1.5, 28000]] },
  'Tables & desks': { opts: ['Round top', 'Rectangular top', 'Wood top'], items: [['Dining table', 6, 3.5, 40000], ['Study desk', 4, 2, 15000], ['Coffee table', 3.5, 2, 9000]] },
  'TV units & storage': { opts: ['Wall-hung', 'Floor unit'], items: [['TV unit', 5, 1.5, 25000], ['Bookshelf', 3, 1, 12000]] },
  'Kitchen cabinets': { opts: ['Straight run', 'L-shaped', 'Island'], items: [['Base cabinets', 8, 2, 90000], ['Kitchen island', 5, 3, 65000]] },
  'Lighting, rugs & decor': { opts: ['Warm tone', 'Neutral tone'], items: [['Floor lamp', 1, 1, 6000], ['Rug', 7, 5, 14000], ['Plant', 1.5, 1.5, 2500]] }
};
const REQ = { name: 'your full name', phone: 'a phone number', email: 'a valid email', city: 'your city or project location', prop: 'a property type', proj: 'a project type' };

let S = load('akhya', null) || { c: { code: '+91' }, rooms: [], cur: null };
S.before = false; S.sel = null;
function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }
function save() {
  try { localStorage.setItem('akhya', JSON.stringify(S)); return true; }
  catch (e) { $('#saveMsg').textContent = 'Could not save: browser storage is full. Remove some photos and try again.'; return false; }
}
const room = () => S.rooms.find(r => r.id === S.cur);
let uid = Date.now();

/* ---------- navigation ---------- */
function go(v) {
  $$('.view').forEach(x => x.classList.toggle('on', x.id === v));
  const p = ['s1', 's2', 's3'].indexOf(v);
  $('#progress').hidden = v === 'home' || v === 'admin' || v === 'done';
  $$('#progress li').forEach((li, i) => li.classList.toggle('on', i <= (v === 'review' ? 2 : p)));
  ({ s1: r1, s2: r2, s3: r3, review: rReview, admin: rAdmin })[v]?.();
  window.scrollTo(0, 0);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { e.preventDefault(); go(b.dataset.go); } });

/* ---------- home ---------- */
$('#styleList').innerHTML = STYLES.map(s => `<span>${s}</span>`).join('');
$('#svcList').innerHTML = SERVICES.map(s => `<div>${s}</div>`).join('');

/* ---------- step 1 ---------- */
const F = { name: '#c_name', phone: '#c_phone', email: '#c_email', city: '#c_city', code: '#c_code', budget: '#c_budget' };
function cards(el, list, key) {
  $(el).innerHTML = list.map(x => `<button type="button" class="card" aria-pressed="${S.c[key] === x}">${x}</button>`).join('');
  $$(el + ' .card').forEach((b, i) => b.onclick = () => { S.c[key] = list[i]; save(); cards(el, list, key); });
}
function r1() {
  for (const k in F) $(F[k]).value = S.c[k] || (k === 'code' ? '+91' : '');
  cards('#propCards', PROPS, 'prop'); cards('#projCards', PROJS, 'proj');
}
Object.entries(F).forEach(([k, s]) => $(s).addEventListener('input', () => { S.c[k] = $(s).value.trim(); save(); }));
function validate1() {
  const c = S.c, er = {};
  if (!c.name || c.name.length < 2) er.name = 'Enter your full name.';
  if (!/^\d{7,12}$/.test((c.phone || '').replace(/[\s-]/g, ''))) er.phone = 'Enter 7–12 digits, without the country code.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email || '')) er.email = 'Enter an email like name@example.com.';
  if (!c.city) er.city = 'Enter ' + REQ.city + '.';
  if (!c.prop) er.prop = 'Choose ' + REQ.prop + '.';
  if (!c.proj) er.proj = 'Choose ' + REQ.proj + '.';
  $$('#s1 [data-e]').forEach(m => m.textContent = er[m.dataset.e] || '');
  return !Object.keys(er).length;
}
$('#to2').onclick = () => validate1() ? go('s2') : $('#s1 em:not(:empty)')?.scrollIntoView({ block: 'center' });

/* ---------- step 2 ---------- */
function r2() {
  $('#roomCards').innerHTML = ROOMS.map(n => `<button type="button" class="card" aria-pressed="${S.rooms.some(r => r.name === n)}">${n}</button>`).join('');
  $$('#roomCards .card').forEach((b, i) => b.onclick = () => {
    const n = ROOMS[i], ex = S.rooms.find(r => r.name === n);
    if (ex) S.rooms = S.rooms.filter(r => r !== ex);
    else S.rooms.push({ id: 'r' + uid++, name: n, label: n, l: 14, w: 11, h: 10, size: 'Medium', style: 'Contemporary', palette: PALETTES[0], keep: '', add: '', notes: '', files: [], items: [], wall: WALLS[0], floor: FLOORS[0] });
    save(); r2();
  });
  const opt = (a, v) => a.map(x => `<option${x === v ? ' selected' : ''}>${x}</option>`).join('');
  $('#roomCfg').innerHTML = S.rooms.map(r => `<details class="cfg" data-id="${r.id}" open><summary>${esc(r.label || r.name)}</summary><div class="two">
    <label>Room label<input data-k="label" value="${esc(r.label)}"></label>
    <label>Size<select data-k="size">${opt(['Small', 'Medium', 'Large', 'Custom Dimensions'], r.size)}</select></label>
    <label>Length (ft)<input type="number" min="3" max="60" data-k="l" value="${r.l}"></label>
    <label>Width (ft)<input type="number" min="3" max="60" data-k="w" value="${r.w}"></label>
    <label>Ceiling height (ft, optional)<input type="number" min="6" max="20" data-k="h" value="${r.h}"></label>
    <label>Interior style<select data-k="style">${opt(STYLES, r.style)}</select></label>
    <label>Color palette<select data-k="palette">${opt(PALETTES, r.palette)}</select></label>
    <label>Existing furniture to keep<input data-k="keep" value="${esc(r.keep)}"></label>
    <label>Items to add or replace<input data-k="add" value="${esc(r.add)}"></label></div>
    <label>Special requirements<textarea rows="2" data-k="notes">${esc(r.notes)}</textarea></label>
    <label>Photos, inspiration or floor plan (images, max 1.5 MB each)<input type="file" accept="image/*" multiple data-up></label>
    <div class="thumbs">${r.files.map((f, i) => `<figure><img src="${f}" alt="Upload ${i + 1}"><button type="button" data-rm="${i}" aria-label="Remove photo">×</button></figure>`).join('')}</div>
    <button type="button" class="btn small ghost" data-del>Remove this room</button></details>`).join('');
  $('#roomSummary').innerHTML = S.rooms.length ? '<b>Selected rooms:</b> ' + S.rooms.map(r => `${esc(r.label)} (${r.l}×${r.w} ft)`).join(', ') : 'No rooms selected yet. Choose at least one above.';
}
$('#roomCfg').addEventListener('input', e => {
  const d = e.target.closest('.cfg'), k = e.target.dataset.k; if (!d || !k) return;
  const r = S.rooms.find(x => x.id === d.dataset.id); r[k] = e.target.value;
  if (k === 'label') d.querySelector('summary').textContent = r.label;
  save();
});
$('#roomCfg').addEventListener('click', e => {
  const d = e.target.closest('.cfg'); if (!d) return; const r = S.rooms.find(x => x.id === d.dataset.id);
  if (e.target.dataset.rm) { r.files.splice(+e.target.dataset.rm, 1); save(); r2(); }
  if (e.target.dataset.del) { S.rooms = S.rooms.filter(x => x !== r); if (S.cur === r.id) S.cur = null; save(); r2(); }
});
$('#roomCfg').addEventListener('change', e => {
  if (!e.target.dataset.up) return;
  const r = S.rooms.find(x => x.id === e.target.closest('.cfg').dataset.id);
  const jobs = [...e.target.files].map(f => new Promise(res => {
    if (!f.type.startsWith('image/') || f.size > 1.5e6) { alert(`${f.name} was skipped. Use an image under 1.5 MB.`); return res(); }
    const fr = new FileReader(); fr.onload = () => { r.files.push(fr.result); res(); }; fr.readAsDataURL(f);
  }));
  Promise.all(jobs).then(() => { save(); r2(); });
});
$('#to3').onclick = () => {
  $('#s2 [data-e=rooms]').textContent = S.rooms.length ? '' : 'Select at least one room to continue.';
  if (S.rooms.length) go('s3');
};

/* ---------- step 3: planner ---------- */
function dims(r) { const L = +r.l || 14, W = +r.w || 11; return { L, W, k: Math.min(560 / L, 360 / W) }; }
function plan(r, before, sel) {
  const { L, W, k } = dims(r), x0 = (600 - L * k) / 2, y0 = (400 - W * k) / 2;
  const its = before ? [] : [...r.items].sort((a, b) => (b.n === 'Rug') - (a.n === 'Rug'));
  return `<rect x="${x0}" y="${y0}" width="${L * k}" height="${W * k}" fill="${before ? '#D8D2C8' : r.floor}" stroke="${before ? '#B8B0A4' : r.wall}" stroke-width="10"/>` +
    its.map(i => `<g data-id="${i.id}" class="it${i.id === sel ? ' sel' : ''}" transform="translate(${x0 + i.x * k} ${y0 + i.y * k})"><rect width="${i.w * k}" height="${i.h * k}" rx="6" fill="${i.col}"/><text x="${i.w * k / 2}" y="${i.h * k / 2}" text-anchor="middle" dominant-baseline="middle">${esc(i.n)}</text></g>`).join('');
}
function r3() {
  if (!S.rooms.length) return go('s2');
  if (!room()) S.cur = S.rooms[0].id;
  $('#roomTabs').innerHTML = S.rooms.map(r => `<button class="card" data-t="${r.id}" aria-pressed="${r.id === S.cur}">${esc(r.label)}</button>`).join('');
  $$('#roomTabs .card').forEach(b => b.onclick = () => { S.cur = b.dataset.t; S.sel = null; S.before = false; r3(); });
  $('#lib').innerHTML = Object.entries(CAT).map(([c, d], ci) => `<details><summary>${c}</summary>${d.items.map((it, ii) => `<button data-a="${ci}.${ii}">${it[0]}<br><small>${it[1]}×${it[2]} ft · ₹${it[3].toLocaleString('en-IN')}</small></button>`).join('')}</details>`).join('');
  const r = room();
  $('#presets').innerHTML = Object.keys(PRESETS).map(p => `<button class="btn small ghost" data-p="${p}">${p}</button>`).join('');
  const sw = (id, list, key) => { $(id).innerHTML = list.map(c => `<button style="background:${c}" aria-label="${key} ${c}" aria-pressed="${r[key] === c}" data-k="${key}" data-c="${c}"></button>`).join(''); };
  sw('#walls', WALLS, 'wall'); sw('#floors', FLOORS, 'floor');
  draw(); panel();
}
function draw() { const r = room(); if (r) $('#canvas').innerHTML = plan(r, S.before, S.sel); }
function panel() {
  const r = room(), i = r.items.find(x => x.id === S.sel), p = $('#panel');
  if (!i) { p.innerHTML = `<h3>Customize</h3><p class="hint">Select an item in the room to change its color, finish and size.</p><p>Items placed: ${r.items.length}<br>Indicative total: ₹${r.items.reduce((s, x) => s + x.price, 0).toLocaleString('en-IN')}</p>`; return; }
  const cat = Object.values(CAT).find(c => c.items.some(x => x[0] === i.base));
  p.innerHTML = `<h3>${esc(i.n)}</h3><div class="sw">${COLORS.map(c => `<button data-ic="${c}" style="background:${c}" aria-label="Color ${c}" aria-pressed="${i.col === c}"></button>`).join('')}</div>
    <label>Finish<select data-i="fin">${FINISHES.map(f => `<option${f === i.fin ? ' selected' : ''}>${f}</option>`).join('')}</select></label>
    <label>Type<select data-i="opt">${cat.opts.map(f => `<option${f === i.opt ? ' selected' : ''}>${f}</option>`).join('')}</select></label>
    <label>Size (${Math.round(i.sc * 100)}%)<input type="range" min="0.6" max="1.5" step="0.05" value="${i.sc}" data-i="sc"></label>
    <p>Indicative price: ₹${i.price.toLocaleString('en-IN')}</p><button class="btn small ghost" data-rmi>Remove item</button>`;
}
$('#lib').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const [c, n] = b.dataset.a.split('.').map(Number);
  const cat = Object.values(CAT)[c], it = cat.items[n], r = room(), { L, W } = dims(r);
  const o = { id: 'i' + uid++, base: it[0], n: it[0], bw: it[1], bh: it[2], w: it[1], h: it[2], sc: 1, x: Math.max(0, (L - it[1]) / 2), y: Math.max(0, (W - it[2]) / 2), col: COLORS[0], fin: FINISHES[0], opt: cat.opts[0], price: it[3] };
  r.items.push(o); S.sel = o.id; S.before = false; save(); draw(); panel();
});
$('#panel').addEventListener('input', e => {
  const r = room(), i = r.items.find(x => x.id === S.sel), k = e.target.dataset.i; if (!i || !k) return;
  if (k === 'sc') { i.sc = +e.target.value; i.w = i.bw * i.sc; i.h = i.bh * i.sc; const { L, W } = dims(r); i.x = Math.min(i.x, Math.max(0, L - i.w)); i.y = Math.min(i.y, Math.max(0, W - i.h)); draw(); }
  else i[k] = e.target.value;
  save();
});
$('#panel').addEventListener('click', e => {
  const r = room(), i = r.items.find(x => x.id === S.sel); if (!i) return;
  if (e.target.dataset.ic) { i.col = e.target.dataset.ic; save(); draw(); panel(); }
  if (e.target.dataset.rmi !== undefined) { r.items = r.items.filter(x => x !== i); S.sel = null; save(); draw(); panel(); }
});
$('#presets').addEventListener('click', e => { const p = PRESETS[e.target.dataset.p]; if (!p) return; Object.assign(room(), p); save(); r3(); });
$('.stage').addEventListener('click', e => {
  const b = e.target.closest('[data-c]'); if (!b) return; room()[b.dataset.k] = b.dataset.c; save(); r3();
});
$('#btnBefore').onclick = () => { S.before = !S.before; draw(); };
$('#btnReset').onclick = () => { if (confirm('Remove all furniture and restore default colors for this room?')) { Object.assign(room(), { items: [], wall: WALLS[0], floor: FLOORS[0] }); S.sel = null; save(); r3(); } };
let drag = null; const cv = $('#canvas');
function pt(e) { const p = cv.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(cv.getScreenCTM().inverse()); }
cv.addEventListener('pointerdown', e => {
  const g = e.target.closest('.it'), r = room();
  if (!g) { S.sel = null; draw(); panel(); return; }
  const i = r.items.find(x => x.id === g.dataset.id), { L, W, k } = dims(r), q = pt(e);
  S.sel = i.id; S.before = false; drag = { i, dx: (q.x - (600 - L * k) / 2) / k - i.x, dy: (q.y - (400 - W * k) / 2) / k - i.y };
  cv.setPointerCapture(e.pointerId); draw(); panel();
});
cv.addEventListener('pointermove', e => {
  if (!drag) return; const r = room(), { L, W, k } = dims(r), q = pt(e), i = drag.i;
  i.x = Math.min(Math.max(0, (q.x - (600 - L * k) / 2) / k - drag.dx), Math.max(0, L - i.w));
  i.y = Math.min(Math.max(0, (q.y - (400 - W * k) / 2) / k - drag.dy), Math.max(0, W - i.h)); draw();
});
cv.addEventListener('pointerup', () => { if (drag) { drag = null; save(); } });
$('#toReview').onclick = () => go('review');

/* ---------- review & submit ---------- */
function summaryHTML(c, rooms, withSvg) {
  return `<div class="rev"><h3>${esc(c.name)}</h3>${esc(c.code)} ${esc(c.phone)} · ${esc(c.email)}<br>${esc(c.city)} · ${esc(c.prop)} · ${esc(c.proj)}${c.budget ? ' · Budget: ' + esc(c.budget) : ''}</div>` +
    rooms.map(r => `<div class="rev"><h3>${esc(r.label)}</h3>${r.l}×${r.w} ft, ${esc(r.size)} · ${esc(r.style)} · ${esc(r.palette)}<br>
    ${r.keep ? 'Keep: ' + esc(r.keep) + '<br>' : ''}${r.add ? 'Add/replace: ' + esc(r.add) + '<br>' : ''}${r.notes ? 'Notes: ' + esc(r.notes) + '<br>' : ''}
    Furniture: ${r.items.length ? r.items.map(i => `${esc(i.n)} (${esc(i.opt)}, ${esc(i.fin)})`).join(', ') : 'none placed'}<br>
    ${withSvg ? `<svg viewBox="0 0 600 400" style="background:var(--cream)">${plan(r, false, null)}</svg><br>` : ''}
    <div class="thumbs">${r.files.map(f => `<img src="${f}" alt="Customer upload">`).join('')}</div></div>`).join('');
}
function rReview() { $('#saveMsg').textContent = ''; $('#reviewBody').innerHTML = summaryHTML(S.c, S.rooms, true); }
$('#btnSave').onclick = () => { if (save()) $('#saveMsg').textContent = 'Design saved in this browser. You can close the page and return to it later.'; };
$('#btnSubmit').onclick = () => {
  if (!validate1()) { alert('Some customer details are missing or invalid. Please edit them first.'); return go('s1'); }
  if (!S.rooms.length) return go('s2');
  const subs = load('akhya_subs', []), ref = 'AKH-' + Date.now().toString(36).toUpperCase();
  subs.unshift({ ref, at: new Date().toISOString(), status: 'New Inquiry', notes: '', c: S.c, rooms: S.rooms.map(r => ({ ...r, snap: plan(r, false, null) })) });
  try { localStorage.setItem('akhya_subs', JSON.stringify(subs)); } catch (e) { return alert('Could not store the request: browser storage is full. Remove some photos and retry.'); }
  $('#refNo').textContent = ref; go('done');
};

/* ---------- admin (prototype) ---------- */
const STATUS = ['New Inquiry', 'Under Review', 'Consultation Scheduled', 'Proposal Sent', 'In Progress', 'Completed'];
let adminOK = false;
function rAdmin() {
  if (!adminOK) {
    $('#adminBody').innerHTML = '<label>Passcode<input type="password" id="pass"></label><button class="btn" id="login">Sign in</button><em id="loginErr"></em>';
    $('#login').onclick = () => { if ($('#pass').value === 'akhya-admin') { adminOK = true; rAdmin(); } else $('#loginErr').textContent = 'Incorrect passcode. (Prototype passcode: akhya-admin)'; };
    return;
  }
  $('#adminBody').innerHTML = '<label>Search by name, phone or reference<input id="q"></label><button class="btn small ghost" id="exp">Export all as JSON</button><div id="adminList"></div>';
  const list = () => {
    const q = $('#q').value.toLowerCase(), subs = load('akhya_subs', []);
    const hit = subs.filter(s => [s.c.name, s.c.phone, s.ref].join(' ').toLowerCase().includes(q));
    $('#adminList').innerHTML = hit.length ? hit.map(s => `<div class="adm" data-ref="${s.ref}"><h3>${esc(s.ref)} · ${esc(s.c.name)}</h3>${summaryHTML(s.c, s.rooms.map(r => ({ ...r })), false).replace(/<div class="rev">/g, '<div>')}
      <label>Status<select data-f="status">${STATUS.map(x => `<option${x === s.status ? ' selected' : ''}>${x}</option>`).join('')}</select></label>
      <label>Internal notes<textarea rows="2" data-f="notes">${esc(s.notes)}</textarea></label></div>`).join('') : '<p class="hint">No submissions found.</p>';
  };
  $('#q').oninput = list; list();
  $('#adminList').onchange = e => {
    const f = e.target.dataset.f, ref = e.target.closest('.adm').dataset.ref, subs = load('akhya_subs', []);
    subs.find(s => s.ref === ref)[f] = e.target.value; localStorage.setItem('akhya_subs', JSON.stringify(subs));
  };
  $('#exp').onclick = () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([localStorage.getItem('akhya_subs') || '[]'], { type: 'application/json' })); a.download = 'akhya-submissions.json'; a.click();
  };
}
go('home');