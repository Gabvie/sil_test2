<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet 
    xmlns="http://www.w3.org/1999/xhtml"
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:tei="http://www.tei-c.org/ns/1.0"
    xmlns:xs="http://www.w3.org/2001/XMLSchema"
    xmlns:local="http://dse-static.foo.bar"
    version="2.0" exclude-result-prefixes="xsl tei xs local">
    <xsl:output encoding="UTF-8" media-type="text/html" method="html" version="5.0" indent="yes" omit-xml-declaration="yes"/>
    
    <xsl:import href="partials/html_navbar.xsl"/>
    <xsl:import href="partials/html_head.xsl"/>
    <xsl:import href="partials/html_footer.xsl"/>
    <xsl:import href="partials/tabulator_dl_buttons.xsl"/>
    <xsl:import href="partials/tabulator_js.xsl"/>


    <xsl:template match="/">
        <xsl:variable name="doc_title" select="'Zeitleiste'"/>
        <html class="h-100">
            <head>
                <xsl:call-template name="html_head">
                    <xsl:with-param name="html_title" select="$doc_title"></xsl:with-param>
                </xsl:call-template>
                
            </head>
            
            <body class="d-flex flex-column h-100">
            <xsl:call-template name="nav_bar"/>
                <main class="flex-shrink-0 flex-grow-1">
                    <div class="container">
                        <h1 id="edition-label">Zeitleiste</h1>
                        <div class="edition-title" id="edition-title">Lade Daten…</div>
                        
                        <!-- Filter-Buttons werden dynamisch aus den Typen der JSON erzeugt -->
                        <div id="filters" role="group" aria-label="Filter nach Dokumenttyp">
                            <span>Filtern:</span>
                        </div>

                        <div id="timeline" role="list" aria-label="Timeline der Dokumente">
                            <p class="tl-empty" id="loading-msg">Dokumente werden geladen…</p>
                        </div>



                        
                    </div>
                </main>
                <xsl:call-template name="html_footer"/>
                <!--<xsl:call-template name="tabulator_js"/>-->
                <!-- Daten vor Logik laden: DATEN muss definiert sein, wenn timeline.js läuft -->
                <script src="js/dokumente.js" type="text/javascript"></script>
                <script src="js/timeline.js"></script>
            </body>
        </html>
    </xsl:template>
</xsl:stylesheet>