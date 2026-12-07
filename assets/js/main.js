/* Shared logic: layout, data loading, resource rendering, preview dialog. Exposed as window.Portal. */
(function () {
  'use strict';
  const P = window.PORTAL, C = window.Portal = {};
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  Object.assign(C, { $, $$, esc, P });
  C.params = new URLSearchParams(location.search);

  /* ---------- Layout: header, footer, preview dialog, back-to-top ---------- */
  function layout() {
    const page = document.body.dataset.nav, i = P.institution, f = P.faculty;
    $('#site-header').innerHTML = `<header class="hdr"><div class="wrap">
      <a class="brand" href="index.html"><img src="${i.logo}" alt="${esc(i.short)} logo" onerror="this.style.display='none'">
      <span>${esc(f.name)}<small>Academic Resource Portal</small></span></a>
      <nav class="nav" id="nav" aria-label="Main"><ul>${P.nav.map(n => `<li><a href="${n.href}"${n.key === page ? ' aria-current="page"' : ''}>${esc(n.label)}</a></li>`).join('')}</ul></nav>
      <button class="icon-btn" id="themeBtn" type="button" aria-label="Toggle light or dark mode">◐</button>
      <button class="icon-btn" id="menuBtn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="nav">☰</button></div></header>`;
    $('#site-footer').innerHTML = `<footer class="ftr"><div class="wrap">
      <div><h3>${esc(f.name)}</h3><p>${esc(f.designation)}, ${esc(i.department)}</p><p>${esc(i.name)}</p></div>
      <div><h3>Contact</h3><p><a href="mailto:${f.email}">${f.email}</a></p><p><a href="tel:${f.phone}">${f.phone}</a></p></div>
      <div><h3>College</h3><p><a href="${i.website}" target="_blank" rel="noopener noreferrer">${esc(i.short)} official website</a></p><p>Academic year ${P.site.academicYear}</p></div>
      </div><p class="copy">© ${esc(f.name)}. Sample content must be verified against the official syllabus before use.</p></footer>
      <dialog id="pv" aria-labelledby="pvTitle"><header><h3 id="pvTitle"></h3><button class="btn ghost sm" id="pvClose" type="button">Close</button></header><div class="pv" id="pvBody"></div></dialog>
      <button id="top" type="button" aria-label="Back to top">↑</button>`;
    document.title = document.title.includes('|') ? document.title : P.site.title;
    $('#themeBtn').onclick = () => window.toggleTheme();
    $('#menuBtn').onclick = e => { const o = $('#nav').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', o); };
    $('#pvClose').onclick = () => $('#pv').close();
    $('#pv').addEventListener('close', () => { $('#pvBody').innerHTML = ''; });
    const top = $('#top'); top.onclick = () => scrollTo({ top: 0 });
    addEventListener('scroll', () => { top.style.display = scrollY > 400 ? 'block' : 'none'; }, { passive: true });
  }
  layout();

  C.crumbs = list => `<nav class="crumbs wrap" aria-label="Breadcrumb"><ol>${list.map((c, k) => k < list.length - 1 ? `<li><a href="${c[1]}">${esc(c[0])}</a></li>` : `<li aria-current="page">${esc(c[0])}</li>`).join('')}</ol></nav>`;
  C.fail = err => {
    console.error(err);
    $('#app').innerHTML = `<div class="wrap"><div class="notice"><strong>The portal data could not be loaded.</strong><p>If you opened this page directly from a folder (file://), browsers block loading JSON. Run a local server from the project folder, e.g. <code>python -m http.server 8000</code>, then open <code>http://localhost:8000</code>. See README.md.</p></div></div>`;
  };

  /* ---------- Data loading ---------- */
  const getJSON = async p => { const r = await fetch(p); if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); };
  // Keep only local files that really exist (so no broken links are shown). External links are kept.
  const exists = async r => {
    if (r.url) return true;
    if (!r.path) return false;
    try { const x = await fetch(encodeURI(r.path), { method: 'HEAD' }); return x.ok || x.status === 405; } catch (e) { return false; }
  };
  let cache;
  C.loadAll = () => cache || (cache = (async () => {
    const idx = await getJSON('data/academic-index.json'), list = [];
    idx.years.forEach(y => y.branches.forEach(b => b.semesters.forEach(s => s.subjects.forEach(e =>
      list.push({ ...e, year: y.year, current: y.year === P.site.academicYear, branch: b.name, branchShort: b.short || b.name, semester: s.name })))));
    await Promise.all(list.map(async s => {
      const [info, mat] = await Promise.all([getJSON(s.path + 'subject.json'), getJSON(s.path + 'materials.json').catch(() => ({ resources: [] }))]);
      s.info = info; s.modules = info.modules || [];
      const ok = await Promise.all((mat.resources || []).map(exists));
      s.resources = (mat.resources || []).filter((_, k) => ok[k]).map(r => {
        const m = s.modules.find(m => +m.number === +r.module);
        return { ...r, subject: s, moduleName: m ? m.name : '' };
      });
    }));
    return list;
  })());

  /* ---------- Resource helpers ---------- */
  const ICON = [['lecture', '📄'], ['slide', '📊'], ['ppt', '📊'], ['video', '🎬'], ['assign', '📝'], ['question', '❓'], ['lab', '🧪'], ['program', '💻'], ['exercise', '💻'], ['reference', '📚'], ['pdf', '📑']];
  C.icon = cat => { cat = (cat || '').toLowerCase(); const h = ICON.find(i => cat.includes(i[0])); return h ? h[1] : '📎'; };
  const GROUPS = { pdf: 'PDF', ppt: 'PPT', pptx: 'PPT', doc: 'DOC', docx: 'DOC', xls: 'XLS', xlsx: 'XLS', jpg: 'Image', jpeg: 'Image', png: 'Image', gif: 'Image', mp4: 'Video', webm: 'Video', zip: 'ZIP', txt: 'TXT', md: 'TXT' };
  const TEXT = ['txt', 'md', 'csv', 'py', 'sql', 'c', 'js', 'json', 'l', 'y'], IMG = ['jpg', 'jpeg', 'png', 'gif'], VID = ['mp4', 'webm'];
  const PREV = ['pdf'].concat(TEXT, IMG, VID);
  C.fmt = r => (r.format || (r.path || '').split('.').pop() || 'link').toLowerCase();
  C.group = r => r.url ? 'Web link' : (GROUPS[C.fmt(r)] || 'Other');
  C.item = (r, ctx) => {
    const x = C.fmt(r), href = r.url || encodeURI(r.path);
    const prev = !r.url && r.preview !== false && PREV.includes(x);
    const dl = !r.url && r.download !== false;
    return `<li class="r"><span class="ic" aria-hidden="true">${C.icon(r.category)}</span><div class="body"><h5>${esc(r.title)}</h5><p>${esc(r.description)}</p>
      <div class="meta"><span class="tag">${esc(r.category)}</span><span class="tag">${r.url ? 'Web link' : esc(x.toUpperCase())}</span>${ctx ? `<span class="tag">${esc(r.subject.name)}</span><span class="tag">Module ${r.module}: ${esc(r.moduleName)}</span>` : ''}</div></div>
      <div class="acts">${prev ? `<button type="button" class="btn ghost sm" data-prev="${esc(href)}" data-fmt="${x}" data-title="${esc(r.title)}">Preview</button>` : ''}${r.url ? `<a class="btn sm" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Open link</a>` : dl ? `<a class="btn sm" href="${esc(href)}" download>Download</a>` : ''}</div></li>`;
  };
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-prev]'); if (!b) return;
    const body = $('#pvBody'), u = b.dataset.prev, x = b.dataset.fmt;
    $('#pvTitle').textContent = b.dataset.title;
    if (x === 'pdf') body.innerHTML = `<iframe src="${u}" title="Preview of ${esc(b.dataset.title)}"></iframe>`;
    else if (IMG.includes(x)) body.innerHTML = `<img src="${u}" alt="${esc(b.dataset.title)}">`;
    else if (VID.includes(x)) body.innerHTML = `<video controls src="${u}"></video>`;
    else {
      body.textContent = 'Loading…';
      try { const r = await fetch(u); if (!r.ok) throw 0; const t = await r.text(); body.innerHTML = '<pre></pre>'; body.firstChild.textContent = t; }
      catch (_) { body.textContent = 'This file could not be loaded. Try the download button.'; }
    }
    $('#pv').showModal();
  });

  /* ---------- Subject card, module list, filter bar ---------- */
  C.card = s => `<article class="card subj"><div class="meta"><span class="tag">${esc(s.year)}</span><span class="tag">${esc(s.semester)}</span>${s.current ? '' : '<span class="tag arch">Archive</span>'}</div>
    <h3>${esc(s.name)}</h3><p>${esc(s.info.shortDescription || s.info.description)}</p>
    <div class="meta"><span class="tag">${esc(s.code)}</span><span class="tag" title="${esc(s.branch)}">${esc(s.branchShort)}</span><span class="tag">${s.modules.length} modules</span></div>
    <a class="btn sm" href="subject-details.html?s=${encodeURIComponent(s.slug)}" aria-label="View subject ${esc(s.name)}">View Subject</a></article>`;
  C.modules = s => s.modules.map(m => {
    const by = {};
    s.resources.filter(r => +r.module === +m.number).forEach(r => (by[r.category] = by[r.category] || []).push(r));
    const html = Object.keys(by).map(c => `<h4>${C.icon(c)} ${esc(c)}</h4><ul class="res">${by[c].map(r => C.item(r)).join('')}</ul>`).join('');
    return `<details class="mod" id="m${m.number}"><summary><span class="modno">Module ${m.number}</span>${esc(m.name)}</summary><div class="modbody">${html || '<p class="empty">Materials for this module have not been added yet.</p>'}</div></details>`;
  }).join('');
  // fields: [{id,label,type:'text'|'select',options:[]}] ; onChange receives {id:value}
  C.filterBar = (el, fields, onChange, init) => {
    init = init || {};
    el.innerHTML = fields.map(f => f.type === 'text'
      ? `<div class="q"><label for="f-${f.id}">${f.label}</label><input id="f-${f.id}" type="search" placeholder="${esc(f.ph || '')}" value="${esc(init[f.id] || '')}"></div>`
      : `<div><label for="f-${f.id}">${f.label}</label><select id="f-${f.id}"><option value="">All</option>${f.options.map(o => { const v = typeof o === 'object' ? o.v : o, l = typeof o === 'object' ? o.l : o; return `<option value="${esc(v)}"${String(init[f.id]) === String(v) ? ' selected' : ''}>${esc(l)}</option>`; }).join('')}</select></div>`).join('')
      + '<div><button type="button" class="btn ghost" id="f-reset">Reset filters</button></div>';
    const get = () => Object.fromEntries(fields.map(f => [f.id, $('#f-' + f.id, el).value.trim()]));
    el.addEventListener('input', () => onChange(get()));
    $('#f-reset', el).onclick = () => { fields.forEach(f => { $('#f-' + f.id, el).value = ''; }); onChange(get()); };
    onChange(get());
  };
  C.uniq = a => Array.from(new Set(a)).sort();
})();
