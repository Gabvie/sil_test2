/*
  diagramm.js
  Balkendiagramm: Dokumente pro Jahr, Klick öffnet Dokumentenliste.

  Voraussetzungen:
    – dokumente.js muss vorher geladen sein (definiert DATEN)
    – D3 v7 muss eingebunden sein (CDN-Link siehe HTML-Kommentar unten)
    – diagramm.css und timeline.css müssen eingebunden sein

  Benötigte Elemente im HTML:
    <div id="diagramm-wrap">…</div>
    <div id="dokument-liste"></div>
    <div id="tooltip"></div>
*/

/* ── Konfiguration ── */
const MARGIN   = { top: 20, right: 20, bottom: 50, left: 40 };
const HOEHE    = 320;   /* Innenhöhe des SVG in Pixeln */

/* ── Zustand ── */
let aktivesJahr = null;

/* ── Initialisierung ── */
function init() {
  const docs = DATEN.dokumente || [];
  if (docs.length === 0) {
    document.getElementById('diagramm-wrap').innerHTML =
      '<p class="dl-leer">Keine Dokumente vorhanden.</p>';
    return;
  }

  const daten = aggregieren(docs);
  zeichnen(daten, docs);
}

/* ── Aggregation: Dokumente pro Jahr zählen ── */
function aggregieren(docs) {
  const zaehler = {};
  docs.forEach(d => {
    const jahr = d.date.slice(0, 4);   /* "1482-03-14" → "1482" */
    zaehler[jahr] = (zaehler[jahr] || 0) + 1;
  });

  /* Lückenlosen Jahresbereich aufbauen */
  const jahre = Object.keys(zaehler).map(Number).sort((a, b) => a - b);
  const vonJahr = jahre[0];
  const bisJahr = jahre[jahre.length - 1];

  const ergebnis = [];
  for (let j = vonJahr; j <= bisJahr; j++) {
    ergebnis.push({ jahr: String(j), anzahl: zaehler[String(j)] || 0 });
  }
  return ergebnis;
}

/* ── Diagramm zeichnen ── */
function zeichnen(daten, docs) {
  const wrap  = document.getElementById('diagramm-wrap');
  const breite = wrap.clientWidth || 700;
  const innenBreite = breite - MARGIN.left - MARGIN.right;
  const innenHoehe  = HOEHE   - MARGIN.top  - MARGIN.bottom;

  /* SVG anlegen */
  const svg = d3.select('#diagramm')
    .append('svg')
    .attr('viewBox', `0 0 ${breite} ${HOEHE}`)
    .attr('aria-label', 'Balkendiagramm: Dokumente pro Jahr');

  const g = svg.append('g')
    .attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

  /* ── Skalen ── */
  const x = d3.scaleBand()
    .domain(daten.map(d => d.jahr))
    .range([0, innenBreite])
    .padding(0.2);

  const y = d3.scaleLinear()
    .domain([0, d3.max(daten, d => d.anzahl)])
    .nice()
    .range([innenHoehe, 0]);

  /* ── Achsen ── */

  /* X-Achse: bei vielen Jahren nur jeden n-ten Tick beschriften */
  const tickSchritt = Math.ceil(daten.length / 20);
  const xAchse = d3.axisBottom(x)
    .tickValues(daten.filter((_, i) => i % tickSchritt === 0).map(d => d.jahr))
    .tickSizeOuter(0);

  g.append('g')
    .attr('class', 'achse achse-x')
    .attr('transform', `translate(0,${innenHoehe})`)
    .call(xAchse)
    .selectAll('text')
    .attr('transform', 'rotate(-40)')
    .attr('text-anchor', 'end')
    .attr('dy', '0.35em')
    .attr('dx', '-0.5em');

  const yAchse = d3.axisLeft(y)
    .ticks(Math.min(5, d3.max(daten, d => d.anzahl)))
    .tickFormat(d3.format('d'))   /* ganzzahlig */
    .tickSizeOuter(0);

  g.append('g')
    .attr('class', 'achse achse-y')
    .call(yAchse);

  /* ── Tooltip ── */
  const tooltip = d3.select('#tooltip');

  /* ── Balken ── */
  g.selectAll('.bar')
    .data(daten)
    .join('rect')
    .attr('class', d => 'bar' + (d.anzahl === 0 ? ' leer' : ''))
    .attr('x',      d => x(d.jahr))
    .attr('y',      d => y(d.anzahl))
    .attr('width',  x.bandwidth())
    .attr('height', d => innenHoehe - y(d.anzahl))
    .attr('tabindex', d => d.anzahl > 0 ? '0' : null)
    .attr('role',     d => d.anzahl > 0 ? 'button' : null)
    .attr('aria-label', d => d.anzahl > 0
      ? `${d.jahr}: ${d.anzahl} Dokument${d.anzahl > 1 ? 'e' : ''}`
      : null)
    /* Tooltip */
    .on('mousemove', function(event, d) {
      if (d.anzahl === 0) return;
      tooltip
        .style('opacity', 1)
        .style('left',  (event.pageX + 12) + 'px')
        .style('top',   (event.pageY - 28) + 'px')
        .text(`${d.jahr}: ${d.anzahl} Dokument${d.anzahl > 1 ? 'e' : ''}`);
    })
    .on('mouseleave', function() {
      tooltip.style('opacity', 0);
    })
    /* Klick */
    .on('click', function(event, d) {
      if (d.anzahl === 0) return;
      tooltip.style('opacity', 0);
      aktivesJahr = aktivesJahr === d.jahr ? null : d.jahr;
      /* Aktiv-Klasse umschalten */
      d3.selectAll('.bar').classed('aktiv', e => e.jahr === aktivesJahr);
      zeigeListe(aktivesJahr, docs);
    })
    /* Tastatur */
    .on('keydown', function(event, d) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        aktivesJahr = aktivesJahr === d.jahr ? null : d.jahr;
        d3.selectAll('.bar').classed('aktiv', e => e.jahr === aktivesJahr);
        zeigeListe(aktivesJahr, docs);
      }
    });
}

/* ── Dokumentenliste ── */
function zeigeListe(jahr, docs) {
  const container = document.getElementById('dokument-liste');

  if (!jahr) {
    container.innerHTML = '';
    return;
  }

  const treffer = docs
    .filter(d => d.date.startsWith(jahr))
    .sort((a, b) => a.date.localeCompare(b.date));

  const typLabel = Object.assign(
    { letter: 'Brief', decree: 'Erlass', brief: 'Urkunde' },
    DATEN.typen || {}
  );
  const catClass = { letter: 'cat-letter', decree: 'cat-decree', brief: 'cat-brief' };

  let html = `<h3>Dokumente aus dem Jahr ${jahr} (${treffer.length})</h3>`;

  if (treffer.length === 0) {
    html += '<p class="dl-leer">Keine Dokumente für dieses Jahr.</p>';
  } else {
    treffer.forEach(d => {
      html += `
        <div class="dl-eintrag">
          <div class="dl-datum">${d.label}</div>
          <div class="dl-inhalt">
            <h4>${d.title}</h4>
            <p>${d.summary}</p>
            <div class="tl-tags">
              <span class="tl-tag ${catClass[d.type] || ''}">${typLabel[d.type] || d.type}</span>
              <span class="tl-tag">${d.archive.split(',')[0]}</span>
            </div>
            ${d.url || d.facsimile ? `
            <div class="dl-links">
              ${d.url      ? `<a href="${d.url}">→ Zur Transkription</a>` : ''}
              ${d.facsimile? `<a href="${d.facsimile}" target="_blank" rel="noopener">→ Faksimile</a>` : ''}
            </div>` : ''}
          </div>
        </div>`;
    });
  }

  container.innerHTML = html;
  container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ── Start ── */
init();
