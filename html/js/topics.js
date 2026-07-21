/*
  topics.js
  BERTopic-Visualisierung: Bubble-Chart + Barchart + Dokumentenliste.

  Voraussetzungen:
    – D3 v7 muss eingebunden sein
    – dokumente.js muss vorher geladen sein (definiert DATEN)
    – topics-daten.js muss vorher geladen sein (definiert TOPICS_DATEN)
    – topics.css und timeline.css müssen eingebunden sein

  Kein fetch() nötig – funktioniert direkt per file:// ohne Webserver.

  Benötigte Elemente im HTML:
    <div id="topics-layout">
      <div id="bubble-wrap">
        <h2>Topics</h2>
        <svg id="bubble-svg"></svg>
      </div>
      <div id="barchart-wrap">
        <h2>Top-Wörter</h2>
        <div id="barchart-titel"></div>
        <svg id="barchart-svg"></svg>
      </div>
    </div>
    <div id="topics-dok-liste"></div>
*/

/* ── Konfiguration ── */
const TOP_N_WORDS  = 8;     /* Anzahl der Wörter im Barchart   */
const BUBBLE_HOEHE = 380;   /* Höhe des Bubble-SVG in Pixeln   */
const BAR_MARGIN   = { top: 10, right: 20, bottom: 10, left: 110 };

const TOPIC_FARBEN = [
  '#8b3a1e', '#2a6b4a', '#2a4a8b',
  '#7a2a8b', '#8b7a2a', '#1a6b7a',
  '#6b1a2a', '#3a5a1a'
];

function topicFarbe(id) {
  return TOPIC_FARBEN[id % TOPIC_FARBEN.length];
}

/* ── Zustand ── */
let aktivesTopicId = null;
let docTopicMap    = {};   /* doc_id → { topic_id, probability } */

/* ── Initialisierung ── */
function init() {
  try {
    /* Outlier (topic_id = -1) ausschließen, nach Häufigkeit sortieren */
    const topics = (TOPICS_DATEN.topics || [])
      .filter(t => t.id >= 0)
      .slice()
      .sort((a, b) => b.count - a.count);

    /* Dokument-Topic-Zuweisung als Lookup-Map aufbauen */
    (TOPICS_DATEN.doc_topics || []).forEach(r => {
      docTopicMap[r.doc_id] = {
        topic_id:    r.topic_id,
        probability: r.probability
      };
    });

    bubbleChart(topics);
    if (topics.length > 0) barchart(topics[0]);
    topicTimeline(topics);

  } catch (err) {
    document.getElementById('topics-layout').innerHTML =
      `<p style="color:var(--ink2)">Fehler beim Aufbau der Visualisierung: ${err.message}</p>`;
    console.error('topics.js:', err);
  }
}

/* ── Bubble-Chart ── */
function bubbleChart(topics) {
  const wrap   = document.getElementById('bubble-wrap');
  const breite = wrap.clientWidth || 380;

  const root = d3.hierarchy({ children: topics }).sum(d => d.count);
  d3.pack().size([breite, BUBBLE_HOEHE]).padding(6)(root);

  const svg = d3.select('#bubble-svg')
    .attr('viewBox', `0 0 ${breite} ${BUBBLE_HOEHE}`);

  const node = svg.selectAll('.bubble')
    .data(root.leaves())
    .join('g')
    .attr('class', 'bubble')
    .attr('transform', d => `translate(${d.x},${d.y})`)
    .attr('tabindex', '0')
    .attr('role', 'button')
    .attr('aria-label', d => `${d.data.label}, ${d.data.count} Dokumente`);

  node.append('circle')
    .attr('r', d => d.r)
    .attr('fill', d => topicFarbe(d.data.id));

  node.append('text')
    .attr('dy', d => d.r > 30 ? '-0.35em' : '0.1em')
    .text(d => d.r > 20 ? kuerzen(d.data.label, Math.floor(d.r / 4.5)) : '')
    .style('font-size', d => Math.min(13, d.r / 3) + 'px');

  node.append('text')
    .attr('dy', d => d.r > 30 ? '1em' : '0')
    .text(d => d.r > 30 ? d.data.count : '')
    .style('font-size', d => Math.min(11, d.r / 4) + 'px')
    .style('fill', 'rgba(255,255,255,.75)');

  /* Tooltip (einmaliges Element, wiederverwendet) */
  let tooltip = d3.select('#topic-tooltip');
  if (tooltip.empty()) {
    tooltip = d3.select('body').append('div').attr('id', 'topic-tooltip');
  }
  tooltip
    .style('position', 'absolute')
    .style('pointer-events', 'none')
    .style('background', 'var(--surface)')
    .style('border', '1px solid var(--line)')
    .style('border-radius', '3px')
    .style('padding', '.35rem .6rem')
    .style('font-family', 'Georgia, serif')
    .style('font-size', '.75rem')
    .style('opacity', 0)
    .style('z-index', 100);

  node
    .on('mousemove', (event, d) => {
      tooltip
        .style('opacity', 1)
        .style('left', (event.pageX + 12) + 'px')
        .style('top',  (event.pageY - 28) + 'px')
        .html(`<strong>${d.data.label}</strong><br>${d.data.count} Dokumente`);
    })
    .on('mouseleave', () => tooltip.style('opacity', 0))
    .on('click', (event, d) => {
      tooltip.style('opacity', 0);
      topicWaehlen(d.data, node);
    })
    .on('keydown', (event, d) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        topicWaehlen(d.data, node);
      }
    });
}

/* ── Topic auswählen (Bubble-Klick) ── */
function topicWaehlen(topic, node) {
  if (aktivesTopicId === topic.id) {
    aktivesTopicId = null;
    node.classed('aktiv', false).classed('inaktiv', false);
    const liste = document.getElementById('topics-dok-liste');
    liste.classList.remove('sichtbar');
    liste.innerHTML = '';
    return;
  }

  aktivesTopicId = topic.id;
  aktiverVerlaufKey = null;   /* Jahresfilter aus dem Verlauf zurücksetzen */
  if (verlaufTopics.length > 0) topicTimeline(verlaufTopics);

  node
    .classed('aktiv',   d => d.data.id === topic.id)
    .classed('inaktiv', d => d.data.id !== topic.id);

  barchart(topic);
  zeigeDokumente(topic);
}

/* ── Barchart: Top-Wörter des gewählten Topics ── */
function barchart(topic) {
  document.getElementById('barchart-titel').textContent = topic.label;

  /*
    words kann zwei Formate haben:
      a) einfache Strings:  ["markt", "handel", …]
      b) Objekte mit Score: [{word:"markt", score:0.042}, …]
    Hier wird auf ein einheitliches internes Format normalisiert:
    { word, score, geschaetzt }. geschaetzt=true bedeutet: kein
    echter Score vorhanden, Länge basiert nur auf dem Rang.
  */
  const roh = topic.words.slice(0, TOP_N_WORDS);
  const hatScores = roh.length > 0 && typeof roh[0] === 'object' && 'score' in roh[0];

  const words = hatScores
    ? roh.map(w => ({ word: w.word, score: w.score, geschaetzt: false }))
    : roh.map((w, i) => ({
        word: typeof w === 'string' ? w : w.word,
        score: roh.length - i,       /* absteigender Platzhalterwert */
        geschaetzt: true
      }));

  const wrap   = document.getElementById('barchart-wrap');
  const breite = wrap.clientWidth || 380;
  const m      = BAR_MARGIN;
  const innenB = breite - m.left - m.right;
  const zeilenH = 30;
  const innenH  = zeilenH * Math.max(words.length, 1);
  const gesamtH = innenH + m.top + m.bottom;

  const svg = d3.select('#barchart-svg')
    .attr('viewBox', `0 0 ${breite} ${gesamtH}`);

  svg.selectAll('*').remove();

  if (words.length === 0) {
    svg.append('text')
      .attr('x', m.left).attr('y', m.top + 16)
      .style('font-family', 'Georgia, serif')
      .style('font-size', '12px')
      .style('fill', 'var(--ink2)')
      .text('Keine Wörter für dieses Topic vorhanden.');
    return;
  }

  /* Hinweis, falls nur geschätzte Ränge statt echter Scores vorliegen */
  if (words[0].geschaetzt) {
    svg.append('text')
      .attr('x', breite - m.right).attr('y', 12)
      .attr('text-anchor', 'end')
      .style('font-family', 'Georgia, serif')
      .style('font-size', '10px')
      .style('font-style', 'italic')
      .style('fill', 'var(--ink2)')
      .text('Rang geschätzt – keine Scores in den Daten');
  }

  const g = svg.append('g')
    .attr('transform', `translate(${m.left},${m.top})`);

  const y = d3.scaleBand()
    .domain(words.map(w => w.word))
    .range([0, innenH])
    .padding(0.3);

  /* X-Skala: Domäne reicht von 0 bis zum höchsten Score in dieser Liste */
  const x = d3.scaleLinear()
    .domain([0, d3.max(words, w => w.score)])
    .range([0, innenB]);

  g.append('g')
    .attr('class', 'achse')
    .call(d3.axisLeft(y).tickSize(0))
    .call(ax => ax.select('.domain').remove());

  g.selectAll('.wort-balken')
    .data(words)
    .join('rect')
    .attr('class', 'wort-balken')
    .attr('x', 0)
    .attr('y', d => y(d.word))
    .attr('width', d => x(d.score))
    .attr('height', y.bandwidth())
    .attr('fill', topicFarbe(topic.id))
    .attr('opacity', (d, i) => 1 - i * (0.55 / words.length));

  /* Score-Wert am Balkenende anzeigen, wenn echte Scores vorliegen */
  if (!words[0].geschaetzt) {
    g.selectAll('.wort-score')
      .data(words)
      .join('text')
      .attr('class', 'wort-score')
      .attr('x', d => x(d.score) + 6)
      .attr('y', d => y(d.word) + y.bandwidth() / 2)
      .attr('dy', '0.35em')
      .style('font-family', 'Georgia, serif')
      .style('font-size', '10px')
      .style('fill', 'var(--ink2)')
      .text(d => d.score.toFixed(3));
  }
}

/* ── Dokumentenliste ── */
function zeigeDokumente(topic, jahrFilter = null) {
  const liste = document.getElementById('topics-dok-liste');

  const typLabel = Object.assign(
    { letter: 'Brief', decree: 'Erlass', brief: 'Urkunde' },
    DATEN.typen || {}
  );
  const catClass = {
    letter: 'cat-letter', decree: 'cat-decree', brief: 'cat-brief'
  };

  let zugeordnet = (DATEN.dokumente || [])
    .filter(d => docTopicMap[d.id]?.topic_id === topic.id)
    .map(d => ({ ...d, probability: docTopicMap[d.id]?.probability }));

  if (jahrFilter) {
    zugeordnet = zugeordnet.filter(d => d.date.startsWith(jahrFilter));
  }

  zugeordnet.sort((a, b) => a.date.localeCompare(b.date));

  const ueberschrift = jahrFilter
    ? `${topic.label} · ${jahrFilter}`
    : topic.label;

  let html = `
    <h3 style="border-left:3px solid ${topicFarbe(topic.id)};padding-left:.6rem">
      ${ueberschrift}
      <span style="font-weight:400;font-size:.8rem;color:var(--ink2);margin-left:.5rem">
        ${zugeordnet.length} Dokument${zugeordnet.length !== 1 ? 'e' : ''}
      </span>
    </h3>`;

  if (zugeordnet.length === 0) {
    html += '<p style="font-size:.85rem;color:var(--ink2);padding:.5rem 0">Keine Dokumente zugeordnet.</p>';
  } else {
    zugeordnet.forEach(d => {
      html += `
        <div class="tdok-eintrag">
          <div class="tdok-datum">${d.label}</div>
          <div class="tdok-inhalt">
            <h4>${d.url ? `<a href="${d.url}">${d.title}</a>` : d.title}</h4>
            <div class="tl-tags" style="margin:.2rem 0">
              <span class="tl-tag ${catClass[d.type] || ''}">
                ${typLabel[d.type] || d.type}
              </span>
            </div>
            <span class="prob">
              Konfidenz: ${(d.probability * 100).toFixed(0)} %
            </span>
          </div>
        </div>`;
    });
  }

  liste.innerHTML = html;
  liste.classList.add('sichtbar');
  liste.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ── Hilfsfunktion: Text auf Maximallänge kürzen ── */
function kuerzen(text, max) {
  return text.length > max ? text.slice(0, Math.max(1, max)) + '…' : text;
}

/*
  ── Topic-Verlauf: gestapeltes Balkendiagramm pro Jahr ──────────────

  Zeigt für jedes Jahr, wie viele Dokumente welchem Topic zugeordnet
  sind. Klick auf ein Segment filtert die Dokumentenliste zusätzlich
  nach diesem Jahr UND Topic. Klick in der Legende blendet ein Topic
  ein-/aus, ohne die Auswahl zu verändern.

  Benötigtes Element im HTML:
    <div id="topics-verlauf-wrap">
      <h2>Topics im Zeitverlauf</h2>
      <div id="topics-verlauf-legende"></div>
      <svg id="verlauf-svg"></svg>
    </div>
*/

let verlaufTopics      = [];   /* alle Topics, für Legende/Farben      */
let ausgeblendeteTopics = new Set();
let aktiverVerlaufKey   = null;   /* "jahr|topicId" oder null          */

function topicTimeline(topics) {
  verlaufTopics = topics;

  /* Pro Dokument: Jahr + zugewiesenes Topic ermitteln */
  const eintraege = (DATEN.dokumente || [])
    .map(d => {
      const zuordnung = docTopicMap[d.id];
      if (!zuordnung || zuordnung.topic_id < 0) return null;   /* Outlier raus */
      return { jahr: d.date.slice(0, 4), topicId: zuordnung.topic_id };
    })
    .filter(Boolean);

  if (eintraege.length === 0) {
    document.getElementById('topics-verlauf-wrap').innerHTML =
      '<p style="font-size:.85rem;color:var(--ink2)">Keine datierten Topic-Zuweisungen vorhanden.</p>';
    return;
  }

  /* Lückenlosen Jahresbereich aufbauen */
  const jahre = [...new Set(eintraege.map(e => e.jahr))]
    .map(Number).sort((a, b) => a - b);
  const jahresListe = [];
  for (let j = jahre[0]; j <= jahre[jahre.length - 1]; j++) {
    jahresListe.push(String(j));
  }

  /* Pro Jahr: Anzahl je Topic zählen → { jahr, topic0: n, topic1: n, … } */
  const datenProJahr = jahresListe.map(jahr => {
    const zeile = { jahr };
    topics.forEach(t => { zeile['t' + t.id] = 0; });
    eintraege
      .filter(e => e.jahr === jahr)
      .forEach(e => { zeile['t' + e.topicId] = (zeile['t' + e.topicId] || 0) + 1; });
    return zeile;
  });

  verlaufLegende(topics);
  verlaufZeichnen(datenProJahr, topics);
}

/* ── Legende für den Verlauf ── */
function verlaufLegende(topics) {
  const el = document.getElementById('topics-verlauf-legende');
  if (!el) return;

  el.innerHTML = topics.map(t => `
    <span data-topic-id="${t.id}">
      <span class="tv-legende-punkt" style="background:${topicFarbe(t.id)}"></span>
      ${t.label}
    </span>`
  ).join('');

  el.querySelectorAll('span[data-topic-id]').forEach(span => {
    span.addEventListener('click', () => {
      const id = +span.dataset.topicId;
      if (ausgeblendeteTopics.has(id)) {
        ausgeblendeteTopics.delete(id);
        span.classList.remove('inaktiv');
      } else {
        ausgeblendeteTopics.add(id);
        span.classList.add('inaktiv');
      }
      /* Höhen neu berechnen, daher kompletter Re-Render des Verlaufs */
      topicTimeline(verlaufTopics);
    });
  });
}

/* ── Stacked Bar Chart zeichnen ── */
function verlaufZeichnen(datenProJahr, topics) {
  const wrap   = document.getElementById('topics-verlauf-wrap');
  const breite = wrap.clientWidth || 700;
  const m      = { top: 10, right: 10, bottom: 30, left: 35 };
  const hoehe  = 220;
  const innenB = breite - m.left - m.right;
  const innenH = hoehe  - m.top  - m.bottom;

  /* Sichtbare Topics (nicht ausgeblendet) */
  const sichtbareTopics = topics.filter(t => !ausgeblendeteTopics.has(t.id));
  const keys = sichtbareTopics.map(t => 't' + t.id);

  /* D3 Stack-Layout: berechnet für jedes Jahr die übereinandergestapelten Segmente */
  const stack = d3.stack().keys(keys);
  const series = stack(datenProJahr);

  const x = d3.scaleBand()
    .domain(datenProJahr.map(d => d.jahr))
    .range([0, innenB])
    .padding(0.25);

  const maxSumme = d3.max(datenProJahr, d =>
    keys.reduce((s, k) => s + (d[k] || 0), 0)
  ) || 1;

  const y = d3.scaleLinear()
    .domain([0, maxSumme])
    .nice()
    .range([innenH, 0]);

  const svg = d3.select('#verlauf-svg')
    .attr('viewBox', `0 0 ${breite} ${hoehe}`);
  svg.selectAll('*').remove();

  const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`);

  /* Y-Achse, ganzzahlig */
  g.append('g')
    .attr('class', 'achse')
    .call(d3.axisLeft(y).ticks(Math.min(5, maxSumme)).tickFormat(d3.format('d')));

  /* X-Achse: bei vielen Jahren ausdünnen */
  const tickSchritt = Math.ceil(datenProJahr.length / 15);
  g.append('g')
    .attr('class', 'achse')
    .attr('transform', `translate(0,${innenH})`)
    .call(
      d3.axisBottom(x)
        .tickValues(datenProJahr.filter((_, i) => i % tickSchritt === 0).map(d => d.jahr))
    );

  /* Eine Gruppe pro Topic-Serie, darin ein Rect pro Jahr */
  g.selectAll('.serie')
    .data(series)
    .join('g')
    .attr('class', 'serie')
    .attr('fill', (d, i) => topicFarbe(sichtbareTopics[i].id))
    .each(function(serie, i) {
      const topicId = sichtbareTopics[i].id;
      d3.select(this).selectAll('.tv-segment')
        .data(serie)
        .join('rect')
        .attr('class', 'tv-segment')
        .classed('gedimmt', d =>
          aktiverVerlaufKey && aktiverVerlaufKey !== `${d.data.jahr}|${topicId}`
        )
        .attr('x', d => x(d.data.jahr))
        .attr('width', x.bandwidth())
        .attr('y', d => y(d[1]))
        .attr('height', d => y(d[0]) - y(d[1]))
        .attr('tabindex', d => (d[1] - d[0]) > 0 ? '0' : null)
        .attr('aria-label', d =>
          `${d.data.jahr}, ${sichtbareTopics[i].label}: ${d[1] - d[0]} Dokumente`)
        .on('click', (event, d) => {
          if (d[1] - d[0] === 0) return;
          verlaufKlick(d.data.jahr, topicId);
        })
        .on('keydown', (event, d) => {
          if ((event.key === 'Enter' || event.key === ' ') && d[1] - d[0] > 0) {
            event.preventDefault();
            verlaufKlick(d.data.jahr, topicId);
          }
        });
    });
}

/* ── Klick auf ein Segment: Jahr + Topic gemeinsam filtern ── */
function verlaufKlick(jahr, topicId) {
  const key = `${jahr}|${topicId}`;

  if (aktiverVerlaufKey === key) {
    aktiverVerlaufKey = null;
    topicTimeline(verlaufTopics);
    document.getElementById('topics-dok-liste').classList.remove('sichtbar');
    document.getElementById('topics-dok-liste').innerHTML = '';
    return;
  }

  aktiverVerlaufKey = key;
  topicTimeline(verlaufTopics);   /* Re-Render mit Dimm-Effekt */

  const topic = verlaufTopics.find(t => t.id === topicId);
  zeigeDokumente(topic, jahr);
}

/* ── Start ── */
init();
