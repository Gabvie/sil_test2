/*
  =====================================================================
  DATENDATEI – BERTopic-Ergebnisse
  =====================================================================
  Diese Datei wird vom Python-Exportskript (siehe Kommentar weiter
  unten) automatisch erzeugt. Sie kann aber auch manuell angepasst
  werden, z.B. um Topic-Labels zu verfeinern.

  topics:      Eine Zeile pro Topic (Outlier/-1 ist bereits entfernt).
    id      – numerische Topic-ID (entspricht BERTopics Topic-Spalte)
    label   – Anzeigename (kann manuell verbessert werden)
    count   – Anzahl der zugewiesenen Dokumente
    words   – Array der wichtigsten Wörter, nach Relevanz sortiert.
              Zwei Formate werden unterstützt:
                a) einfache Strings:        ["markt", "handel", …]
                b) Objekte mit Score:       [{"word":"markt","score":0.42}, …]
              Format (b) ermöglicht ein Balkendiagramm mit echten
              Relevanzwerten statt einer Index-Schätzung. topics.js
              erkennt automatisch, welches Format vorliegt.

  doc_topics:  Eine Zeile pro Dokument.
    doc_id      – muss mit den IDs in dokumente.js übereinstimmen
    topic_id    – zugewiesenes Topic (-1 = Outlier, ohne Zuordnung)
    probability – Konfidenzwert von BERTopic (0–1)

  ─────────────────────────────────────────────────────────────────────
  PYTHON-EXPORTSKRIPT (nach dem Training des Modells ausführen):

    import json

    topic_info = topic_model.get_topic_info()
    topics_export = []
    for _, row in topic_info.iterrows():
        if row['Topic'] == -1:
            continue
        # get_topic() liefert Liste von (wort, c-TF-IDF-score) Tupeln
        top_words = topic_model.get_topic(row['Topic'])[:10]
        words = [
            {"word": w, "score": round(float(score), 4)}
            for w, score in top_words
        ]
        topics_export.append({
            "id": int(row['Topic']),
            "label": row['Name'],
            "count": int(row['Count']),
            "words": words
        })

    doc_info = topic_model.get_document_info(docs)
    doc_topics_export = [
        {
            "doc_id": doc_ids[i],
            "topic_id": int(row['Topic']),
            "probability": float(row['Probability'])
        }
        for i, row in doc_info.iterrows()
    ]

    with open('topics-daten.js', 'w', encoding='utf-8') as f:
        f.write('const TOPICS_DATEN = ')
        json.dump(
            {"topics": topics_export, "doc_topics": doc_topics_export},
            f, ensure_ascii=False, indent=2
        )
        f.write(';\n')
  ─────────────────────────────────────────────────────────────────────
*/

const TOPICS_DATEN = {
  "topics": [
    {
      "id": 0,
      "label": "Markt & Handel",
      "count": 12,
      "words": [
        { "word": "markt",    "score": 0.0421 },
        { "word": "handel",   "score": 0.0387 },
        { "word": "waren",    "score": 0.0312 },
        { "word": "preis",    "score": 0.0298 },
        { "word": "kaufmann", "score": 0.0245 },
        { "word": "zunft",    "score": 0.0211 },
        { "word": "steuer",   "score": 0.0179 },
        { "word": "geld",     "score": 0.0152 }
      ]
    },
    {
      "id": 1,
      "label": "Verwaltung & Recht",
      "count": 8,
      "words": [
        { "word": "rat",       "score": 0.0398 },
        { "word": "beschluss", "score": 0.0356 },
        { "word": "ordnung",   "score": 0.0301 },
        { "word": "amt",       "score": 0.0287 },
        { "word": "recht",     "score": 0.0234 },
        { "word": "siegel",    "score": 0.0198 },
        { "word": "urkunde",   "score": 0.0167 },
        { "word": "mandat",    "score": 0.0143 }
      ]
    },
    {
      "id": 2,
      "label": "Besitz & Nachlass",
      "count": 6,
      "words": [
        { "word": "inventar",    "score": 0.0376 },
        { "word": "besitz",      "score": 0.0341 },
        { "word": "erbe",        "score": 0.0289 },
        { "word": "nachlass",    "score": 0.0267 },
        { "word": "gut",         "score": 0.0223 },
        { "word": "haus",        "score": 0.0195 },
        { "word": "grundstück",  "score": 0.0161 },
        { "word": "schulden",    "score": 0.0138 }
      ]
    },
    {
      "id": 3,
      "label": "Korrespondenz & Person",
      "count": 5,
      "words": [
        { "word": "brief",           "score": 0.0412 },
        { "word": "absender",        "score": 0.0334 },
        { "word": "empfänger",       "score": 0.0298 },
        { "word": "bitte",           "score": 0.0256 },
        { "word": "anliegen",        "score": 0.0214 },
        { "word": "herr",            "score": 0.0187 },
        { "word": "gehorsamst",      "score": 0.0152 },
        { "word": "unterzeichneter", "score": 0.0129 }
      ]
    }
  ],
  "doc_topics": [
    { "doc_id": "d1", "topic_id": 3, "probability": 0.82 },
    { "doc_id": "d2", "topic_id": 1, "probability": 0.91 },
    { "doc_id": "d3", "topic_id": 2, "probability": 0.74 },
    { "doc_id": "d4", "topic_id": 2, "probability": 0.88 },
    { "doc_id": "d5", "topic_id": 1, "probability": 0.79 }
  ]
};
