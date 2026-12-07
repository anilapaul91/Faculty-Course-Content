/* Academic Resources page: dynamic search and filters across all subjects. */
(function () {
  'use strict';
  const C = window.Portal, $ = C.$, esc = C.esc;
  C.loadAll().then(all => {
    const res = all.flatMap(s => s.resources), p = C.params;
    $('#app').innerHTML = C.crumbs([['Home', 'index.html'], ['Academic Resources', 'resources.html']]) + `<section class="sec"><div class="wrap"><h2>Academic Resources</h2>
      <p class="lead">Search every note, slide deck, program and assignment in one place.</p>
      <div class="filters" id="fb"></div><p class="count" id="cnt" aria-live="polite"></p><ul class="res" id="list"></ul></div></section>`;
    const maxMod = Math.max(5, ...all.map(s => s.modules.length));
    C.filterBar($('#fb'), [
      { id: 'q', label: 'Keyword search', type: 'text', ph: 'Title, subject, module or keyword' },
      { id: 'year', label: 'Academic year', type: 'select', options: C.uniq(all.map(s => s.year)).reverse() },
      { id: 'sem', label: 'Semester', type: 'select', options: C.uniq(all.map(s => s.semester)) },
      { id: 'branch', label: 'Branch', type: 'select', options: C.uniq(all.map(s => s.branch)) },
      { id: 'subject', label: 'Subject', type: 'select', options: all.map(s => ({ v: s.slug, l: s.name })) },
      { id: 'module', label: 'Module', type: 'select', options: Array.from({ length: maxMod }, (_, k) => ({ v: k + 1, l: 'Module ' + (k + 1) })) },
      { id: 'format', label: 'File format', type: 'select', options: C.uniq(res.map(C.group)) },
      { id: 'category', label: 'Resource type', type: 'select', options: C.uniq(res.map(r => r.category)) }
    ], v => {
      const q = v.q.toLowerCase(), s = r => r.subject;
      const out = res.filter(r => (!v.year || s(r).year === v.year) && (!v.sem || s(r).semester === v.sem) && (!v.branch || s(r).branch === v.branch) &&
        (!v.subject || s(r).slug === v.subject) && (!v.module || String(r.module) === v.module) && (!v.format || C.group(r) === v.format) && (!v.category || r.category === v.category) &&
        (!q || [r.title, r.description, r.category, r.moduleName, s(r).name, s(r).code, (r.keywords || []).join(' ')].join(' ').toLowerCase().includes(q)));
      $('#cnt').textContent = out.length + ' resource' + (out.length === 1 ? '' : 's') + ' found';
      $('#list').innerHTML = out.map(r => C.item(r, true)).join('') || '<li class="empty">No resources match these filters. Use “Reset filters” to start again.</li>';
    }, { category: p.get('category') || '', subject: p.get('subject') || '', year: p.get('year') || '' });
  }).catch(C.fail);
})();
