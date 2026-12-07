/* Page logic for Home, Subjects, Subject details, Archive and Profile pages. */
(function () {
  'use strict';
  const C = window.Portal, P = C.P, $ = C.$, esc = C.esc, f = P.faculty, inst = P.institution;
  const app = $('#app'), page = document.body.dataset.page;
  const photo = `<div class="photo"><img src="${f.photo}" alt="Photograph of ${esc(f.name)}" onerror="this.onerror=null;this.src='assets/images/faculty-photo.jpg'"></div>`;

  const pages = {
    home(all) {
      const res = all.flatMap(s => s.resources), cur = all.filter(s => s.current);
      const recent = res.slice().sort((a, b) => (b.added || '').localeCompare(a.added || '')).slice(0, 6);
      const cats = C.uniq(res.map(r => r.category));
      app.innerHTML = `<section class="hero"><div class="wrap"><div>
          <h1>${esc(f.name)}</h1><p class="role">${esc(f.designation)}</p>
          <p>${esc(inst.department)}<br>${esc(inst.name)}</p>
          <div class="welcome"><strong>${esc(f.welcomeTitle)}</strong>${esc(f.welcome)}</div>
          <div class="btns"><a class="btn" href="subjects.html">Explore Subjects</a><a class="btn ghost" href="resources.html">View Academic Resources</a></div>
        </div>${photo}</div></section>
        <section class="sec"><div class="wrap"><h2>About the faculty</h2><p style="max-width:75ch">${esc(f.about)}</p><a href="profile.html">Read the full profile</a></div></section>
        <section class="sec"><div class="wrap"><h2>Resources at a glance</h2><div class="stats">
          <div class="card stat"><b>${all.length}</b><span>Subjects</span></div>
          <div class="card stat"><b>${all.reduce((n, s) => n + s.modules.length, 0)}</b><span>Modules</span></div>
          <div class="card stat"><b>${res.length}</b><span>Learning materials</span></div>
          <div class="card stat"><b>${C.uniq(all.map(s => s.year)).length}</b><span>Academic years</span></div></div></div></section>
        <section class="sec"><div class="wrap"><h2>Subjects for ${esc(P.site.academicYear)}</h2><div class="grid">${cur.map(C.card).join('') || '<p class="empty">No subjects added for this year yet.</p>'}</div></div></section>
        <section class="sec"><div class="wrap"><h2>Choose an academic year</h2><div class="chips">${C.uniq(all.map(s => s.year)).reverse().map(y => `<a class="chip${y === P.site.academicYear ? ' on' : ''}" href="subjects.html?year=${encodeURIComponent(y)}">${esc(y)}</a>`).join('')}</div></div></section>
        <section class="sec"><div class="wrap"><h2>Recently added</h2><ul class="res">${recent.map(r => C.item(r, true)).join('') || '<li class="empty">No materials yet.</li>'}</ul></div></section>
        <section class="sec"><div class="wrap"><h2>Browse by category</h2><div class="grid">${cats.map(c => `<a class="card catcard" href="resources.html?category=${encodeURIComponent(c)}"><span class="ic" aria-hidden="true">${C.icon(c)}</span><span>${esc(c)}</span></a>`).join('')}</div></div></section>`;
    },
    subjects(all) {
      app.innerHTML = C.crumbs([['Home', 'index.html'], ['Subjects', 'subjects.html']]) + `<section class="sec"><div class="wrap"><h2>Subjects</h2>
        <p class="lead">Search by subject name or code. Earlier years also appear in the <a href="archive.html">Archive</a>.</p>
        <div class="filters" id="fb"></div><p class="count" id="cnt" aria-live="polite"></p><div class="grid" id="list"></div></div></section>`;
      C.filterBar($('#fb'), [
        { id: 'q', label: 'Search subjects', type: 'text', ph: 'Name or code, e.g. Machine Learning or PCCST503' },
        { id: 'year', label: 'Academic year', type: 'select', options: C.uniq(all.map(s => s.year)).reverse() },
        { id: 'branch', label: 'Branch', type: 'select', options: C.uniq(all.map(s => s.branch)) },
        { id: 'sem', label: 'Semester', type: 'select', options: C.uniq(all.map(s => s.semester)) }
      ], v => {
        const q = v.q.toLowerCase();
        const r = all.filter(s => (!v.year || s.year === v.year) && (!v.branch || s.branch === v.branch) && (!v.sem || s.semester === v.sem) &&
          (!q || [s.name, s.code, s.info.description, s.modules.map(m => m.name).join(' ')].join(' ').toLowerCase().includes(q)));
        $('#cnt').textContent = r.length + ' subject' + (r.length === 1 ? '' : 's') + ' found';
        $('#list').innerHTML = r.map(C.card).join('') || '<p class="empty">No subjects match. Try clearing the filters.</p>';
      }, { year: C.params.get('year') || '' });
    },
    'subject-details'(all) {
      const s = all.find(x => x.slug === C.params.get('s'));
      if (!s) { app.innerHTML = C.crumbs([['Home', 'index.html'], ['Subjects', 'subjects.html'], ['Not found', '#']]) + '<div class="wrap"><p class="empty">Subject not found. <a href="subjects.html">Browse all subjects</a>.</p></div>'; return; }
      document.title = s.name + ' | ' + P.site.title;
      const i = s.info, fact = (k, v) => `<div><small>${k}</small>${esc(v)}</div>`;
      app.innerHTML = C.crumbs([['Home', 'index.html'], ['Subjects', 'subjects.html'], [s.name, '#']]) + `<section class="sec"><div class="wrap">
        <h2>${esc(s.name)}</h2><div class="facts">${fact('Subject code', s.code)}${fact('Academic year', s.year)}${fact('Branch', s.branch)}${fact('Semester', s.semester)}${fact('Scheme', i.scheme)}</div>
        ${i.note ? `<div class="notice">${esc(i.note)}</div>` : ''}<p style="max-width:75ch">${esc(i.description)}</p>
        <h2>Modules and learning materials</h2>${C.modules(s)}</div></section>`;
      const h = $(location.hash || '#none'); if (h && h.tagName === 'DETAILS') { h.open = true; h.scrollIntoView(); } else { const d = $('details.mod'); if (d) d.open = true; }
    },
    archive(all) {
      const old = all.filter(s => !s.current), years = C.uniq(old.map(s => s.year)).reverse();
      const tree = years.map((y, k) => `<details class="arc"${k === 0 ? ' open' : ''}><summary>${esc(y)}</summary>${C.uniq(old.filter(s => s.year === y).map(s => s.branch)).map(b => `<details class="arc" open><summary>${esc(b)}</summary>${C.uniq(old.filter(s => s.year === y && s.branch === b).map(s => s.semester)).map(sem => `<details class="arc" open><summary>Semester ${esc(sem)}</summary><div class="grid">${old.filter(s => s.year === y && s.branch === b && s.semester === sem).map(s => `<div class="card subj"><h3>${esc(s.name)}</h3><div class="meta"><span class="tag">${esc(s.code)}</span></div><div class="meta">${s.modules.map(m => `<a class="chip" href="subject-details.html?s=${encodeURIComponent(s.slug)}#m${m.number}">M${m.number}: ${esc(m.name)}</a>`).join('')}</div></div>`).join('')}</div></details>`).join('')}</details>`).join('')}</details>`).join('');
      app.innerHTML = C.crumbs([['Home', 'index.html'], ['Archive', 'archive.html']]) + `<section class="sec"><div class="wrap"><h2>Archive</h2><p class="lead">Materials from earlier academic years, kept separate from ${esc(P.site.academicYear)}.</p>${tree || '<p class="empty">No archived years yet.</p>'}</div></section>`;
    }
  };
  function profile() {
    const li = a => `<ul class="plain">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    app.innerHTML = C.crumbs([['Home', 'index.html'], ['About Me', 'profile.html']]) + `<section class="sec"><div class="wrap two"><div>${photo}</div><div>
      <h2>${esc(f.name)}</h2><div class="facts"><div><small>Designation</small>${esc(f.designation)}</div><div><small>Department</small>${esc(inst.department)}</div><div><small>Qualification</small>${esc(f.qualification)}</div><div><small>Teaching experience</small>${esc(f.experience)}</div></div>
      <p><strong>${esc(inst.name)}</strong> (${esc(inst.short)}) — <a href="${inst.website}" target="_blank" rel="noopener noreferrer">official college website</a></p>
      <h3>About me</h3><p style="max-width:75ch">${esc(f.about)}</p><h3>Areas of expertise</h3>${li(f.expertise)}<h3>Research interests</h3>${li(f.research)}
      <h3 id="contact">Contact</h3><p>Email: <a href="mailto:${f.email}">${f.email}</a><br>Phone: <a href="tel:${f.phone}">${f.phone}</a></p></div></div></section>`;
    if (location.hash === '#contact') $('#contact').scrollIntoView();
  }
  if (page === 'profile') profile(); else C.loadAll().then(pages[page]).catch(C.fail);
})();
