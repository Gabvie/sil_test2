/*
  netzwerk-vis.js
  Netzwerkvisualisierung auf Basis eines Edge-Tables.

  Voraussetzungen:
    – netzwerk.js muss vorher geladen sein (definiert NETZWERK_DATEN)
    – D3 v7 muss eingebunden sein
    – netzwerk.css und timeline.css müssen eingebunden sein

  Benötigte Elemente im HTML:
    <div id="netzwerk-legende"></div>
    <div id="netzwerk-wrap">
      <svg id="netzwerk-svg"></svg>
    </div>
    <div id="netzwerk-info"></div>
*/

/* ── Konfiguration ── */
const HOEHE_NW   = 500;
const RADIUS_MIN = 12;
const RADIUS_MAX = 24;
const LINK_ABST  = 120;
const KOLLISION  = 30;

/* ── Zustand ── */
let aktiverKnoten = null;

/* ── Initialisierung ── */
function init() {
  const { knoten, kanten } = graphAufbauen(NETZWERK_DATEN);
  legende();
  zeichnen(knoten, kanten);
}

/*
  ── Graph aus Edge-Table aufbauen ──────────────────────────────────

  Der Edge-Table enthält eine Zeile pro Dokument. Mehrere Zeilen
  können dieselbe source-target-Kombination haben (verschiedene
  Dokumente). Für D3 wird daraus:

    knoten  – deduplizierte Personenliste aus NETZWERK_DATEN.personen,
              ergänzt um die Anzahl der Dokumente, in denen die Person
              vorkommt (= Knotengröße)

    kanten  – deduplizierte Paarliste; mehrere Dokumente zum selben
              Paar werden zu einer Kante zusammengefasst, die alle
              betreffenden Dokumente als Array trägt
*/
function graphAufbauen(daten) {

  /* Knoten: Personentabelle übernehmen, Dokumentenzahl ergänzen */
  const knoten = daten.personen.map(p => ({
    ...p,
    dokAnzahl: daten.kanten.filter(
      k => k.source === p.id || k.target === p.id
    ).length
  }));

  /*
    Kanten deduplizieren: Schlüssel ist das sortierte Personenpaar.
    Alle Dokumente desselben Paares werden gesammelt.
  */
  const kantenMap = {};
  daten.kanten.forEach(k => {
    const key = [k.source, k.target].sort().join('|');
    if (!kantenMap[key]) {
      kantenMap[key] = {
        source:    k.source,
        target:    k.target,
        dokumente: []
      };
    }
    /* Dasselbe Dokument nicht doppelt eintragen */
    if (!kantenMap[key].dokumente.find(d => d.doc_id === k.doc_id)) {
      kantenMap[key].dokumente.push({
        doc_id: k.doc_id,
        date:   k.date,
        label:  k.label,
        title:  k.title,
        url:    k.url
      });
    }
  });

  const kanten = Object.values(kantenMap);
  return { knoten, kanten };
}

/* ── Legende ── */
function legende() {
  const el = document.getElementById('netzwerk-legende');
  if (!el) return;
  el.innerHTML = `
    <span><span class="nw-legende-kreis"></span>Person</span>
    <span><span class="nw-legende-linie"></span>gemeinsames Dokument</span>
    <span>Knotengröße = Anzahl der Dokumente</span>`;
}

/* ── Diagramm zeichnen ── */
function zeichnen(knoten, kanten) {
  const wrap   = document.getElementById('netzwerk-wrap');
  const breite = wrap.clientWidth || 700;

  const rSkala = d3.scaleLinear()
    .domain([0, d3.max(knoten, d => d.dokAnzahl) || 1])
    .range([RADIUS_MIN, RADIUS_MAX]);

  const svg = d3.select('#netzwerk-svg')
    .attr('viewBox', `0 0 ${breite} ${HOEHE_NW}`)
    .attr('aria-label', 'Personennetzwerk');

  const container = svg.append('g');
  svg.call(
    d3.zoom()
      .scaleExtent([0.4, 3])
      .on('zoom', e => container.attr('transform', e.transform))
  );

  /* ── Force-Simulation ── */
  const sim = d3.forceSimulation(knoten)
    .force('link',
      d3.forceLink(kanten)
        .id(d => d.id)
        .distance(LINK_ABST)
    )
    .force('charge', d3.forceManyBody().strength(-300))
    .force('center',  d3.forceCenter(breite / 2, HOEHE_NW / 2))
    .force('collision', d3.forceCollide().radius(d => rSkala(d.dokAnzahl) + KOLLISION));

  /* ── Kanten ── */
  const kantenEl = container.append('g')
    .selectAll('.kante')
    .data(kanten)
    .join('line')
    .attr('class', 'kante')
    /* Kantenbreite wächst mit Anzahl gemeinsamer Dokumente */
    .attr('stroke-width', d => 1 + d.dokumente.length * 0.5);

  /* ── Knoten ── */
  const knotenEl = container.append('g')
    .selectAll('.knoten')
    .data(knoten)
    .join('g')
    .attr('class', 'knoten')
    .attr('tabindex', '0')
    .attr('role', 'button')
    .attr('aria-label', d => d.name)
    .call(drag(sim));

  knotenEl.append('circle')
    .attr('r', d => rSkala(d.dokAnzahl));

  knotenEl.append('text')
    .attr('dy', d => rSkala(d.dokAnzahl) + 13)
    .attr('text-anchor', 'middle')
    .text(d => d.name);

  /* Klick & Tastatur */
  knotenEl
    .on('click', (event, d) => {
      event.stopPropagation();
      knotenKlick(d, kanten, knotenEl, kantenEl);
    })
    .on('keydown', (event, d) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        knotenKlick(d, kanten, knotenEl, kantenEl);
      }
    });

  /* Klick ins Leere → Auswahl aufheben */
  svg.on('click', () => {
    aktiverKnoten = null;
    knotenEl.classed('aktiv', false);
    kantenEl.classed('hervorgehoben', false);
    const info = document.getElementById('netzwerk-info');
    info.classList.remove('sichtbar');
    info.innerHTML = '';
  });

  sim.on('tick', () => {
    kantenEl
      .attr('x1', d => d.source.x).attr('y1', d => d.source.y)
      .attr('x2', d => d.target.x).attr('y2', d => d.target.y);
    knotenEl
      .attr('transform', d => `translate(${d.x},${d.y})`);
  });
}

/* ── Knoten-Klick ── */
function knotenKlick(person, kanten, knotenEl, kantenEl) {
  if (aktiverKnoten === person.id) {
    aktiverKnoten = null;
    knotenEl.classed('aktiv', false);
    kantenEl.classed('hervorgehoben', false);
    const info = document.getElementById('netzwerk-info');
    info.classList.remove('sichtbar');
    info.innerHTML = '';
    return;
  }

  aktiverKnoten = person.id;
  knotenEl.classed('aktiv', d => d.id === person.id);
  kantenEl.classed('hervorgehoben', d =>
    d.source.id === person.id || d.target.id === person.id
  );
  zeigeInfo(person, kanten);
}

/* ── Infobox ── */
function zeigeInfo(person, kanten) {
  const info = document.getElementById('netzwerk-info');

  /*
    Alle Dokumente dieser Person aus dem Edge-Table:
    Kanten, an denen die Person beteiligt ist, dann deren
    Dokumentenlisten einsammeln und nach doc_id deduplizieren.
  */
  const docMap = {};
  kanten
    .filter(k => k.source.id === person.id || k.target.id === person.id)
    .forEach(k => k.dokumente.forEach(d => { docMap[d.doc_id] = d; }));

  const dokumente = Object.values(docMap)
    .sort((a, b) => a.date.localeCompare(b.date));

  /* Verbundene Personen */
  const verbunden = new Set();
  kanten.forEach(k => {
    if (k.source.id === person.id) verbunden.add(k.target.id);
    if (k.target.id === person.id) verbunden.add(k.source.id);
  });
  const verbundenNamen = [...verbunden].map(id => {
    const p = NETZWERK_DATEN.personen.find(p => p.id === id);
    return p ? p.name : id;
  });

  let html = `
    <h3>${person.name}</h3>
    <p class="verbindungen">
      ${dokumente.length} Dokument${dokumente.length !== 1 ? 'e' : ''}
      ${verbundenNamen.length
        ? ' · verbunden mit: ' + verbundenNamen.join(', ')
        : ''}
    </p>`;

  dokumente.forEach(d => {
    html += `
      <div class="nw-doc-eintrag">
        <div class="nw-doc-datum">${d.label}</div>
        <div class="nw-doc-inhalt">
          <h4>${d.url ? `<a href="${d.url}">${d.title}</a>` : d.title}</h4>
        </div>
      </div>`;
  });

  info.innerHTML = html;
  info.classList.add('sichtbar');
  info.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ── Drag-Verhalten ── */
function drag(sim) {
  return d3.drag()
    .on('start', (event, d) => {
      if (!event.active) sim.alphaTarget(0.3).restart();
      d.fx = d.x; d.fy = d.y;
    })
    .on('drag',  (event, d) => { d.fx = event.x; d.fy = event.y; })
    .on('end',   (event, d) => {
      if (!event.active) sim.alphaTarget(0);
      d.fx = null; d.fy = null;
    });
}

/* ── Start ── */
init();
