/*
  =====================================================================
  DATENDATEI – Netzwerk (Edge-Table-Konzeption)
  =====================================================================

  Diese Datei wird per XSLT aus den XML-Quellen generiert.
  Struktur:

  personen:  Statische Personentabelle mit Metadaten.
             Wird manuell gepflegt oder separat generiert.
             id muss mit den source/target-Werten im Edge-Table
             übereinstimmen.

  kanten:    Edge-Table. Jede Zeile repräsentiert ein Dokument.
             Felder:
               source   – Personen-ID des Absenders / ersten Beteiligten
               target   – Personen-ID des Empfängers / zweiten Beteiligten
               doc_id   – Dokument-ID (eindeutig)
               date     – ISO-Datum (YYYY-MM-DD)
               label    – Anzeigedatum (beliebiger Text)
               title    – Dokumenttitel
               url      – Pfad zur Transkription ('' = kein Link)

  XSLT-Hinweis:
  Das folgende XSLT-Muster erzeugt einen Eintrag pro Dokument,
  sofern <teiHeader> ein <correspDesc> mit <correspAction> enthält:

    <xsl:for-each select="//correspDesc">
      { source: "<xsl:value-of select="correspAction[@type='sent']/persName/@ref"/>",
        target: "<xsl:value-of select="correspAction[@type='received']/persName/@ref"/>",
        doc_id: "<xsl:value-of select="ancestor::TEI/@xml:id"/>",
        date:   "<xsl:value-of select="correspAction[@type='sent']/date/@when"/>",
        label:  "<xsl:value-of select="correspAction[@type='sent']/date"/>",
        title:  "<xsl:value-of select="//titleStmt/title"/>",
        url:    "<xsl:value-of select="concat(ancestor::TEI/@xml:id, '.html')"/>" },
    </xsl:for-each>
*/

const NETZWERK_DATEN = {

  personen: [
    { id: "silberer",   name: "Geza Silberer",   gnd: "", modularity: 0 },
    { id: "servaes", name: "Franz Servaes",   gnd: "", modularity: 0 },
    { id: "benedikt", name: "Moriz Benedikt", gnd: "", modularity: 1 },
    { id: "strauss",    name: "Adele Strauss",     gnd: "", modularity: 1 },
    { id: "althof",      name: "Paul Althof",       gnd: "", modularity: 1 },
    { id: "wilhelm",      name: "Kaiser Wilhelm",       gnd: "", modularity: 2 }
  ],

  /*
    Edge-Table – wird per XSLT generiert.
    Eine Zeile = ein Dokument.
  */
  kanten: [
    { source: "silberer",   target: "servaes", doc_id: "d1", date: "1908-04-24", label: "24. April 1908",   title: "Brief an Franz Servaes",       url: "AT_WBR_1623242_ref.html" },
    { source: "silberer", target: "servaes", doc_id: "d2", date: "1913-05-11", label: "11. Mai 1913",    title: "Brief an Franz Servaes", url: "AT_WBR_1627964_ref.html" },
    { source: "servaes", target: "althof",    doc_id: "d2", date: "1913-05-11", label: "11. Mai 1913",    title: "Brief an Franz Servaes", url: "AT_WBR_1627964_ref.html" },
    { source: "silberer", target: "althof",    doc_id: "d2", date: "1913-05-11", label: "11. Mai 1913",    title: "Brief an Franz Servaes", url: "AT_WBR_1627964_ref.html" },
    { source: "servaes", target: "benedikt",    doc_id: "d2", date: "1913-05-11", label: "11. Mai 1913",    title: "Brief an Franz Servaes", url: "AT_WBR_1627964_ref.html" },
    { source: "silberer", target: "benedikt",    doc_id: "d2", date: "1913-05-11", label: "11. Mai 1913",    title: "Brief an Franz Servaes", url: "AT_WBR_1627964_ref.html" },
    { source: "silberer",   target: "strauss",      doc_id: "d3", date: "1908-04-01", label: "1. April. 1908",   title: "Brief an Adele Strauss",      url: "AT_WBR_1626695_ref.html" },
    { source: "silberer",    target: "servaes",      doc_id: "d4", date: "1487-04-08", label: "8. April 1487",   title: "Brief an Franz Servaes",        url: "AT_WBR_1623242_ref.html" },
    { source: "silberer",   target: "servaes", doc_id: "d4", date: "1907-11-22", label: "22. Nov. 1907",  title: "Brief an Franz Servaes",          url: "AT_WBR_1623242_ref.html" },
    { source: "silberer",   target: "wilhelm",    doc_id: "d4", date: "1907-11-22", label: "22. Nov. 1907",  title: "Brief an Franz Servaes",          url: "AT_WBR_1623242_ref.html" },
    { source: "servaes", target: "wilhelm",    doc_id: "d4", date: "1907-11-22", label: "22. Nov. 1907",  title: "Brief an Franz Servaes",          url: "AT_WBR_1623242_ref.html" }
  ]

};
