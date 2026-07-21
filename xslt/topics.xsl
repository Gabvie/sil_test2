<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet xmlns="http://www.w3.org/1999/xhtml"
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:tei="http://www.tei-c.org/ns/1.0"
    xmlns:xs="http://www.w3.org/2001/XMLSchema"
    xmlns:local="http://dse-static.foo.bar" version="2.0" exclude-result-prefixes="xsl tei xs local">
    <xsl:output encoding="UTF-8" media-type="text/html" method="html" version="5.0" indent="yes" omit-xml-declaration="yes" />

    <xsl:import href="partials/html_navbar.xsl" />
    <xsl:import href="partials/html_head.xsl" />
    <xsl:import href="partials/html_footer.xsl" />
    <xsl:import href="partials/tabulator_dl_buttons.xsl" />
    <xsl:import href="partials/tabulator_js.xsl" />


    <xsl:template match="/">
        <xsl:variable name="doc_title" select="'Topics'" />
        <html class="h-100">
            <head>
                <xsl:call-template name="html_head">
                    <xsl:with-param name="html_title" select="$doc_title"></xsl:with-param>
                </xsl:call-template>
            </head>

            <body class="d-flex flex-column h-100">
                <xsl:call-template name="nav_bar" />
                <main class="flex-shrink-0 flex-grow-1">
                    <div class="container">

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
                        <div id="topics-verlauf-wrap">
                            <h2>Topics im Zeitverlauf</h2>
                            <div id="topics-verlauf-legende"></div>
                            <svg id="verlauf-svg"></svg>
                        </div>
                        
                        <div id="topics-dok-liste"></div>
                    </div>
                </main>
                <xsl:call-template name="html_footer" />
                <!--<xsl:call-template name="tabulator_js"/>-->
                <script src="https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js"></script>
                <script src="js/dokumente.js"></script>
                <script src="js/topics-daten.js"></script>
                <script src="js/topics.js"></script>
            </body>
        </html>
    </xsl:template>
</xsl:stylesheet>