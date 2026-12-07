# Anila Paul | Academic Resource Portal

A static website (HTML, CSS, vanilla JavaScript, JSON) where students browse materials by **Academic Year → Branch → Semester → Subject → Module → Resource**. No framework, backend or database. Faculty: Anila Paul, Assistant Professor, CSE, VJCET.

> The four subjects and all files under `resources/` are **sample placeholders**. Verify subject codes, schemes and module titles against the official KTU syllabus, and replace placeholder files before publishing.

## Folder structure
```
index.html subjects.html subject-details.html resources.html archive.html profile.html
assets/css/style.css          styles (light and dark)
assets/js/main.js             shared code (layout, data loading, preview)
assets/js/subjects.js         home, subjects, subject details, archive, profile
assets/js/resources.js        resource search page
assets/js/theme.js            light/dark mode
assets/faculty-photo.jpg, assets/college-logo.png   placeholders to replace
data/config.js                faculty, college, colours, navigation
data/academic-index.json      years > branches > semesters > subjects
data/subjects/<slug>/subject.json, materials.json
resources/<slug>/module-N/    your files
```

## 1. Run locally
Browsers block `fetch()` of JSON from `file://`, so use a local server. In the project folder run `python -m http.server 8000` (or `npx serve`), then open <http://localhost:8000>. Hosted sites need nothing extra.

## 2. Add a new academic year
Open `data/academic-index.json` and add an object to `"years"` (copy an existing one), e.g. `"year": "2027–2028"`. Then set `academicYear` in `data/config.js` to the new year. Older years automatically appear in the **Archive**.

## 3. Add a new semester
Inside a branch, add to `"semesters"`: `{ "name": "S6", "subjects": [ ... ] }`.

## 4. Add a new subject (no HTML editing)
1. Create `data/subjects/my-subject/` and `resources/my-subject/module-1/` … `module-5/`.
2. Copy `subject.json` and `materials.json` from an existing subject and edit them.
3. Add `{ "slug": "my-subject", "name": "...", "code": "...", "path": "data/subjects/my-subject/" }` to the right semester in `academic-index.json`. The `slug` must match the folder name.
4. Put files in the module folders and list them in `materials.json`.

## 5. Add modules
Edit `"modules"` in the subject's `subject.json`: `{ "number": 6, "name": "Module title" }`. Add a matching `resources/<slug>/module-6/` folder.

## 6. Upload notes and presentations
Copy the file (for example `unit1-notes.pdf`) into `resources/<slug>/module-N/`. Avoid spaces in file names.

## 7. Update resource paths in JSON
Add an entry to `materials.json`:
```json
{ "module": 1, "category": "Lecture Notes", "title": "Introduction", "format": "pdf",
  "path": "resources/machine-learning/module-1/intro.pdf", "description": "Short summary",
  "keywords": ["intro"], "preview": true, "download": true, "added": "2026-08-01" }
```
- Paths are relative to the project root and are case-sensitive on hosting.
- For an external link use `"url": "https://..."` instead of `path` (it opens in a new tab).
- The site checks that each local file exists and **hides entries whose file is missing**, so there are no broken links.
- Preview works for PDF, images, MP4, TXT, MD, CSV and code files. For PPT/DOC/XLS/ZIP only Download is offered.
- Files over 100 MB are not accepted by GitHub; use an external link for large videos.

## 8. Change faculty details
Edit `data/config.js` (name, email, phone, about text, expertise, research interests, navigation). Add publications or profile links only when real details are available.

## 9. Replace photo and logo
Replace `assets/faculty-photo.jpg` (portrait, about 4:5) and `assets/college-logo.png` (square) with the same file names. Also replace `assets/images/faculty-photo.jpg`, used as a fallback. The supplied images are generic placeholders, not an official logo.

## 10. Deploy on GitHub Pages
1. Create a repository and upload all project files (`index.html` at the top level).
2. Go to **Settings → Pages**, choose branch `main`, folder `/ (root)`, and save.
3. Open `https://<username>.github.io/<repository>/` after a minute.

## 11. Deploy on Netlify or Vercel
- **Netlify:** log in, choose *Add new site → Deploy manually*, and drag the project folder in.
- **Vercel:** import the repository (or run `vercel`), set Framework Preset to *Other*, leave build command empty and output directory `.`.

## Notes
Theme choice is saved in `localStorage`. Colours are CSS variables at the top of `assets/css/style.css`.
