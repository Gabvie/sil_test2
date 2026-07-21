/*
  =====================================================================
  KONFIGURATION
  =====================================================================
  Die Daten kommen aus dokumente.js, die vor diesem Script eingebunden
  wird. Dort ist die globale Variable DATEN definiert.
*/


/* ── Zustand ── */
let DOCS         = [];
let TYPE_LABEL   = {};
const CAT_CLASS  = { letter: 'cat-letter', decree: 'cat-decree', brief: 'cat-brief' };
let activeId     = null;
let activeFilter = 'all';

/* ── Initialisierung ── */
function init() {
  /* Metadaten in den Header schreiben */
  if (DATEN.edition) {
    document.getElementById('edition-label').textContent =
      DATEN.edition.title || 'Digitale Edition';
    document.getElementById('edition-title').textContent =
      DATEN.edition.subtitle || '';
    document.title = DATEN.edition.title || 'Digitale Edition';
  }

  /* Typbezeichnungen übernehmen (Fallback auf Standardwerte) */
  TYPE_LABEL = Object.assign(
    { letter: 'Brief', decree: 'Erlass', brief: 'Urkunde' },
    DATEN.typen || {}
  );

  DOCS = DATEN.dokumente || [];

  buildFilters();
  render();
}

/* ── Filter-Buttons dynamisch aufbauen ── */
function buildFilters() {
  const bar = document.getElementById('filters');

  bar.appendChild(makeFilterBtn('all', 'Alle', true));

  const usedTypes = [...new Set(DOCS.map(d => d.type))];
  usedTypes.forEach(type => {
    bar.appendChild(makeFilterBtn(type, TYPE_LABEL[type] || type, false));
  });
}

function makeFilterBtn(type, label, isActive) {
  const btn = document.createElement('button');
  btn.className = 'filter-btn' + (isActive ? ' active' : '');
  btn.dataset.type = type;
  btn.textContent = label;
  btn.addEventListener('click', () => {
    activeFilter = type;
    activeId = null;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
  return btn;
}

/* ── Render ── */
function render() {
  const tl = document.getElementById('timeline');
  tl.innerHTML = '';

  const visible = DOCS
    .filter(d => activeFilter === 'all' || d.type === activeFilter)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (visible.length === 0) {
    tl.innerHTML = '<p class="tl-empty">Keine Dokumente für diesen Filter.</p>';
    return;
  }

  visible.forEach(doc => {
    const isOpen = doc.id === activeId;
    const catCls = CAT_CLASS[doc.type] || '';

    /* Ereignis-Zeile */
    const row = document.createElement('div');
    row.className = 'tl-event';
    row.setAttribute('role', 'listitem');
    row.setAttribute('tabindex', '0');
    row.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    row.setAttribute('aria-label', doc.title + ', ' + doc.label);
    row.dataset.id = doc.id;

    row.innerHTML = `
      <div class="tl-date">${doc.label}</div>
      <div class="tl-dot" aria-hidden="true"></div>
      <div class="tl-card">
        <h3>${doc.title}</h3>
        <p>${doc.summary}</p>
        <div class="tl-tags">
          <span class="tl-tag ${catCls}">${TYPE_LABEL[doc.type] || doc.type}</span>
          <span class="tl-tag">${doc.archive.split(',')[0]}</span>
        </div>
      </div>`;

    row.addEventListener('click', () => toggle(doc.id));
    row.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') toggle(doc.id);
    });
    tl.appendChild(row);

    /* Aufgeklapptes Dokument-Panel */
    if (isOpen) {
      const panel = document.createElement('div');
      panel.className = 'tl-doc-panel';
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-label', 'Dokumentansicht: ' + doc.title);
      panel.innerHTML = `
        <button class="close-btn" aria-label="Panel schließen">✕ schließen</button>
        <h2>${doc.title}</h2>
        <div class="meta">
          <span>${doc.label}</span>
          <span>${doc.archive}</span>
          <span class="tl-tag ${catCls}">${TYPE_LABEL[doc.type] || doc.type}</span>
        </div>
        <div class="body">${doc.excerpt}
        ${doc.url
        ? `<br><a class="transkription-link" href="${doc.url}">→ Zur Transkription</a>`
        : ''}
        ${doc.facsimile
        ? `<br><a class="facsimile-link" href="${doc.facsimile}" target="_blank" rel="noopener">→ Faksimile ansehen</a>`
        : ''}
</div>`;
      panel.querySelector('.close-btn').addEventListener('click', e => {
        e.stopPropagation();
        activeId = null;
        render();
      });
      tl.appendChild(panel);
    }
  });
}

function toggle(id) {
  activeId = activeId === id ? null : id;
  render();
  if (activeId) {
    const panel = document.querySelector('.tl-doc-panel');
    if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

/* ── Start ── */
init();
