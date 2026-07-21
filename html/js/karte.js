/*
  karte.js
  Kartendarstellung der Orte mit Leaflet.js.

  Voraussetzungen:
    – orte.js muss vorher geladen sein (definiert ORTE_DATEN)
    – Leaflet CSS und JS müssen eingebunden sein (CDN-Links siehe HTML)
    – karte.css und timeline.css müssen eingebunden sein

  Benötigte Elemente im HTML:
    <div id="karte-legende"></div>
    <div id="karte-wrap">
      <div id="karte"></div>
    </div>

    sowie

    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
        integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV/XN2GqnM=" crossorigin=""></script>
    <script src="js/orte.js"></script>
    <script src="js/karte.js"></script>

    sowie die Stylesheets in HTML_head.xsl:

    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
      integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
      crossorigin=""></link>
      <link rel="stylesheet" href="css/karte.css" type="text/css"></link>
*/

/* ── Konfiguration ── */

/*
  Hintergrundkarte: OpenStreetMap-Kacheln (kostenlos, kein API-Key).
  Alternativen:
    – Stadia Stamen Toner (schwarz-weiß, historisch wirkend):
      https://tiles.stadiamaps.com/tiles/stamen_toner/{z}/{x}/{y}{r}.png
    – Stadia Stamen Watercolor (aquarell):
      https://tiles.stadiamaps.com/tiles/stamen_watercolor/{z}/{x}/{y}.jpg
    Für Stadia-Kacheln ist ein kostenloser Account nötig (stadiamaps.com).
*/

/* ── Leaflet-Icon-Fehler unterdrücken ── */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl:       null,
  iconRetinaUrl: null,
  shadowUrl:     null,
});

const KACHEL_URL        = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const KACHEL_ATTRIBUTION = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-Mitwirkende';
const KARTE_ZOOM_START  = 8;    /* Startzoom                      */
const KARTE_ZOOM_MIN    = 5;    /* minimaler Zoom                 */
const KARTE_ZOOM_MAX    = 16;   /* maximaler Zoom                 */

/*
  Marker-Farben nach Ortstyp.
  Schlüssel = typ-Wert aus orte.js.
*/
const TYP_FARBEN = {
  stadt:   '#8b3a1e',
  kloster: '#2a6b4a',
  burg:    '#2a4a8b',
  region:  '#8b7a2a'
};

/* Fallback für unbekannte Typen */
const FARBE_DEFAULT = '#5a5850';

/* ── Initialisierung ── */
function init() {
  const orte = ORTE_DATEN.orte || [];
  if (orte.length === 0) {
    document.getElementById('karte-wrap').innerHTML =
      '<p>Keine Orte vorhanden.</p>';
    return;
  }
  legende();
  karteZeichnen(orte);
}

/* ── Legende ── */
function legende() {
  const el = document.getElementById('karte-legende');
  if (!el) return;

  /* Nur Typen anzeigen, die tatsächlich vorkommen */
  const vorhandeneTypen = [...new Set(ORTE_DATEN.orte.map(o => o.typ))];
  const typenLabel = Object.assign(
    { stadt: 'Stadt', kloster: 'Kloster', burg: 'Burg', region: 'Region' },
    ORTE_DATEN.typen || {}
  );

  el.innerHTML = vorhandeneTypen.map(typ => `
    <span>
      <span class="kl-punkt"
        style="background:${TYP_FARBEN[typ] || FARBE_DEFAULT}"></span>
      ${typenLabel[typ] || typ}
    </span>`
  ).join('');
}

/* ── Karte aufbauen ── */
function karteZeichnen(orte) {

  /* Mittelpunkt: geografisches Zentrum aller Orte */
  const latMitte = orte.reduce((s, o) => s + o.lat, 0) / orte.length;
  const lngMitte = orte.reduce((s, o) => s + o.lng, 0) / orte.length;

  const karte = L.map('karte', {
    center:  [latMitte, lngMitte],
    zoom:    KARTE_ZOOM_START,
    minZoom: KARTE_ZOOM_MIN,
    maxZoom: KARTE_ZOOM_MAX
  });

  /* Hintergrundkacheln */
  L.tileLayer(KACHEL_URL, {
    attribution: KACHEL_ATTRIBUTION,
    maxZoom: KARTE_ZOOM_MAX
  }).addTo(karte);

  /* Marker */
  orte.forEach(ort => {
    const farbe  = TYP_FARBEN[ort.typ] || FARBE_DEFAULT;
    const marker = L.circleMarker([ort.lat, ort.lng], {
      radius:      ort.dokumente.length > 0 ? 8 + ort.dokumente.length : 7,
      fillColor:   farbe,
      color:       farbe,
      weight:      2,
      opacity:     1,
      fillOpacity: 0.75
    }).addTo(karte);

    marker.bindPopup(popupHTML(ort), {
      maxWidth: 340,
      className: 'karte-popup'
    });
  });

  /* Karte auf alle Marker zoomen */
  const bounds = L.latLngBounds(orte.map(o => [o.lat, o.lng]));
  karte.fitBounds(bounds, { padding: [40, 40] });
}

/* ── Popup-Inhalt ── */
function popupHTML(ort) {
  const typenLabel = Object.assign(
    { stadt: 'Stadt', kloster: 'Kloster', burg: 'Burg', region: 'Region' },
    ORTE_DATEN.typen || {}
  );

  const farbe = TYP_FARBEN[ort.typ] || FARBE_DEFAULT;

  let html = `
    <div class="karte-popup-header">
      <h3>${ort.name}</h3>
      <span class="typ-tag" style="border-left:3px solid ${farbe}">
        ${typenLabel[ort.typ] || ort.typ}
      </span>
      ${ort.geonames
        ? `<a class="geonames-link"
              href="https://www.geonames.org/${ort.geonames}"
              target="_blank" rel="noopener">GeoNames</a>`
        : ''}
    </div>
    <div class="karte-popup-docs">`;

  if (ort.dokumente.length === 0) {
    html += '<p class="dok-leer">Keine Dokumente verknüpft.</p>';
  } else {
    const sortiert = [...ort.dokumente]
      .sort((a, b) => a.date.localeCompare(b.date));

    sortiert.forEach(d => {
      html += `
        <div class="karte-popup-doc">
          <span class="datum">${d.label}</span>
          <h4>${d.url
            ? `<a href="${d.url}" target="_blank" rel="noopener">${d.title}</a>`
            : d.title}
          </h4>
        </div>`;
    });
  }

  html += '</div>';
  return html;
}

/* ── Start ── */
init();
