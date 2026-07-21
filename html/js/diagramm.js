/*
  diagramm.js
  Balkendiagramm: Dokumente pro Jahr (statisch, keine Interaktion).

  Voraussetzungen:
    – dokumente.js muss vorher geladen sein (definiert DATEN)
    – D3 v7 muss eingebunden sein
    – diagramm.css und timeline.css müssen eingebunden sein

  Benötigte Elemente im HTML:
    <div id="diagramm-wrap">
      <h2>Dokumente pro Jahr</h2>
      <div id="diagramm"></div>
    </div>
*/

/* ── Konfiguration ── */
const MARGIN = { top: 20, right: 20, bottom: 50, left: 40 };
const HOEHE  = 320;   /* Innenhöhe des SVG in Pixeln */

/* ── Initialisierung ── */
function init() {
  const docs = DATEN.dokumente || [];
  if (docs.length === 0) {
    document.getElementById('diagramm-wrap').innerHTML =
      '<p>Keine Dokumente vorhanden.</p>';
    return;
  }
  zeichnen(aggregieren(docs));
}

/* ── Aggregation: Dokumente pro Jahr zählen ── */
function aggregieren(docs) {
  const zaehler = {};
  docs.forEach(d => {
    const jahr = d.date.slice(0, 4);
    zaehler[jahr] = (zaehler[jahr] || 0) + 1;
  });

  /* Lückenlosen Jahresbereich aufbauen */
  const jahre = Object.keys(zaehler).map(Number).sort((a, b) => a - b);
  const ergebnis = [];
  for (let j = jahre[0]; j <= jahre[jahre.length - 1]; j++) {
    ergebnis.push({ jahr: String(j), anzahl: zaehler[String(j)] || 0 });
  }
  return ergebnis;
}

/* ── Diagramm zeichnen ── */
function zeichnen(daten) {
  const wrap        = document.getElementById('diagramm-wrap');
  const breite      = wrap.clientWidth || 700;
  const innenBreite = breite - MARGIN.left - MARGIN.right;
  const innenHoehe  = HOEHE  - MARGIN.top  - MARGIN.bottom;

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
  const tickSchritt = Math.ceil(daten.length / 20);

  g.append('g')
    .attr('class', 'achse achse-x')
    .attr('transform', `translate(0,${innenHoehe})`)
    .call(
      d3.axisBottom(x)
        .tickValues(daten.filter((_, i) => i % tickSchritt === 0).map(d => d.jahr))
        .tickSizeOuter(0)
    )
    .selectAll('text')
    .attr('transform', 'rotate(-40)')
    .attr('text-anchor', 'end')
    .attr('dy', '0.35em')
    .attr('dx', '-0.5em');

  g.append('g')
    .attr('class', 'achse achse-y')
    .call(
      d3.axisLeft(y)
        .ticks(Math.min(5, d3.max(daten, d => d.anzahl)))
        .tickFormat(d3.format('d'))
        .tickSizeOuter(0)
    );

  /* ── Balken ── */
  g.selectAll('.bar')
    .data(daten)
    .join('rect')
    .attr('class', 'bar')
    .attr('x',      d => x(d.jahr))
    .attr('y',      d => y(d.anzahl))
    .attr('width',  x.bandwidth())
    .attr('height', d => innenHoehe - y(d.anzahl))
    .attr('aria-label', d => `${d.jahr}: ${d.anzahl} Dokument${d.anzahl !== 1 ? 'e' : ''}`);
}

/* ── Start ── */
init();
