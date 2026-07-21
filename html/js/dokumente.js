/*
  =====================================================================
  DATENDATEI – hier trägst du deine Dokumente ein
  =====================================================================
  Diese Datei ersetzt dokumente.json. Durch die Deklaration als
  const-Variable kann sie direkt per <script src="dokumente.js">
  eingebunden werden – kein Server, kein fetch() nötig.

  Felder je Dokument:
    id        – eindeutige ID (string)
    date      – ISO-Datum für Sortierung (YYYY-MM-DD)
    label     – Anzeigedatum (beliebiger Text)
    title     – Dokumenttitel
    type      – Schlüssel aus "typen" unten (z. B. "letter")
    archive   – Archivangabe
    summary   – Kurzzusammenfassung (Timeline-Ansicht)
    excerpt   – Textauszug / Regest (aufgeklapptes Panel)
    facsimile – URL zum Scan (optional, '' = ausblenden)
*/

const DATEN = {

  edition: {
    title:    "Digitale Edition",
    subtitle: "Briefwechsel Geza Silberer"
  },

  typen: {
    letter:  "Brief",
    decree:  "Erlass",
    brief:   "Urkunde"
  },

  dokumente: [
    {
      id:        "d1",
      date:      "1908-04-01",
      label:     "1. April 1908",
      title:     "Brief an Adele Strauß",
      type:      "letter",
      archive:   "Wienbibliothek digital, AT_WBR_1626695",
      summary:   "Brief an Adele Strauß, den Vertrieb der Operetten ihres Ehemanns in England betreffend.",
      excerpt:   "…und um Ihnen zu beweisen,dass es mir ernst um die Sache war,habe ich die Angelegenheit dem besten Agenten hier vorgelegt und ihn für die Operetten interessirt…",
      facsimile: "", 
      url:       "AT_WBR_1626695_ref.html"
    },
    {
      id:        "d2",
      date:      "1907-11-22",
      label:     "22. November 1907",
      title:     "Brief an Franz Serveas",
      type:      "letter",
      archive:   "Wienbibliothek digital, AT-WBR-1623242",
      summary:   "Sil Vara beklagt sich über Ablehnung seiner bei der Neuen Freien Presse eingereichten Artikel.",
      excerpt:   "…habe für den Besuch des deutschen Kaisers in England ein Feuilleton 'Schloss Windsor' eingesandt und möchte heute nur anfragen, ob dasselbe nicht in Ihren Besitz gelangt ist?…",
      facsimile: "", 
      url:       "AT_WBR_1623242_ref.html"
    },
    {
      id:        "d3",
      date:      "1908-04-24",
      label:     "24. April 1908",
      title:     "Brief an Franz Serveas?",
      type:      "letter",
      archive:   "Wienbibliothek digital, AT-WBR-1623999",
      summary:   "Sil Vara dankt für die Annahme eines Feuilletons, beklagt aber dessen unbearbeitete Kürzung. Er übersendet dem Empfänger ein Exemplar von 'Alice im Wunderland' für dessen Tochter",
      excerpt:   "…Dank für Ihren Brief und die rasche Placirung meines letzten Feuilletons…",
      facsimile: "", 
      url:       "AT_WBR_1623999_ref.html"
    },
    {
      id:        "d4",
      date:      "1913-05-11",
      label:     "11. Mai 1913",
      title:     "Brief an Franz Serveas",
      type:      "letter",
      archive:   "Wienbibliothek digital, AT-WBR-1627964",
      summary:   "Sil Vara berichtet von seinen erfolglosen Bemühungen, Servaes Stück bei Londoner Theaterdirektoren unterzubringen.",
      excerpt:   "…Mit Ihrem Stück habe ich hier noch gar nichts erreicht…",
      facsimile: "", 
      url:       "AT_WBR_1627964_ref.html"
    },
    
    
    
  ]

};
