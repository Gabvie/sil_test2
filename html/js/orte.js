/*
  =====================================================================
  DATENDATEI – Kartendarstellung
  =====================================================================
  orte:  Array aller Orte.

    id        – eindeutige ID (string)
    name      – Anzeigename
    lat       – Breitengrad (dezimal)
    lng       – Längengrad (dezimal)
    geonames  – GeoNames-ID (optional, '' = kein Link)
    typ       – Ortstyp: "stadt" | "kloster" | "burg" | "region" | …
                Wird für die Marker-Farbe verwendet.
    dokumente – Array verknüpfter Dokumente
      doc_id  – Dokument-ID
      date    – ISO-Datum (YYYY-MM-DD)
      label   – Anzeigedatum
      title   – Dokumenttitel
      url     – Pfad zur Transkription ('' = kein Link)

  KOORDINATEN-TIPP:
  Koordinaten lassen sich bequem über GeoNames (geonames.org)
  oder Wikidata beziehen. Für historische Orte empfiehlt sich
  der Getty Thesaurus of Geographic Names (TGN).
*/

const ORTE_DATEN = {

  typen: {
    stadt:   "Stadt",
    kloster: "Kloster",
    burg:    "Burg",
    region:  "Region"
  },

  orte: [
    {
      id:       "wien",
      name:     "Wien",
      lat:      48.2083,
      lng:      16.3731,
      geonames: "2761369",
      typ:      "stadt",
      dokumente: [
        { doc_id: "d1", date: "1908-04-01", label: "1. April 1908",  title: "Brief an Adele Strauß",       url: "AT_WBR_1626695_ref.html" },
        { doc_id: "d2", date: "1907-11-22", label: "22. November 1907",   title: "Brief an Franz Serveas", url: "AT_WBR_1623242_ref.html" }
      ]
    },
    {
      id:       "london",
      name:     "London",
      lat:      51.5074,
      lng:      -0.1278,
      geonames: "2643743",
      typ:      "stadt",
      dokumente: [
        { doc_id: "d3", date: "1908-04-24", label: "24. April 1908",  title: "Brief an Franz Servaes?",     url: "AT_WBR_1623999_ref.html" }
      ]
    },
    {
      id:       "krems",
      name:     "Krems an der Donau",
      lat:      48.4092,
      lng:      15.6150,
      geonames: "2773848",
      typ:      "stadt",
      dokumente: [
        { doc_id: "d4", date: "1913-05-11", label: "11. Mai 1913",  title: "Brief an Franz Servaes",       url: "AT_WBR_1627964_ref.html" }
      ]
    },
    {
      id:       "wiener-neustadt",
      name:     "Wiener Neustadt",
      lat:      47.8150,
      lng:      16.2400,
      geonames: "2761353",
      typ:      "stadt",
      dokumente: [
        { doc_id: "d4", date: "1913-05-11", label: "11. Mai 1913",  title: "Brief an Franz Servaes",       url: "AT_WBR_1627964_ref.html" }
      ]
    },
    {
      id:       "perchtoldsdorf",
      name:     "Perchtoldsdorf",
      lat:      48.1183,
      lng:      16.2700,
      geonames: "2768497",
      typ:      "burg",
      dokumente: []
    }
  ]

};
