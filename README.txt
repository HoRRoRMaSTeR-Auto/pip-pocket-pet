PIP POCKET PET V4.6 – KOSTENLOS, OFFLINE, ERWEITERBAR

WAS IST NEU IN V4.6: PIPS LADEN (STERNE AUSGEBEN, GAMIFICATION)
- Neuer Tab "🏪 Laden" (im Einsteigerpfad ab Spieltag 7, bei alten Spielständen sofort). Ein Tipp auf das ⭐ oben öffnet ihn auch. Ein roter Punkt am Tab zeigt, wenn es etwas Neues gibt (Glücksrad, neue Angebote).
- Wochenangebote: Jede Woche gibt es 4 neue Sachen mit Countdown ("Letzter Tag!"). Dazu kommen rund 57 Sammelstücke (Emojis, kommen als Kleinteile ins Zimmer) und 10 neue Outfits für Pip (Goldkrone, Zauberhut, Piratenhut, Sonnenbrille, Perlenkette und mehr), die es nur im Laden gibt. Seltenheiten: Gewöhnlich (24 ⭐), Selten (55 ⭐), Episch (130 ⭐, ab Woche 3), Legendär (320 ⭐, ab Woche 6). So kommen regelmäßig neue Sachen dazu.
- Tagesangebote: Jeden Tag 2 bis 4 Möbel, Wände oder Böden aus dem Zimmer-Katalog mit 25 % Rabatt.
- Überraschungsboxen: Bronze (30 ⭐), Silber (80 ⭐, ab Rang Stammkunde), Gold (170 ⭐, ab Rang Goldkunde). Die Chancen werden offen angezeigt. Höchstens 3 bezahlte Boxen am Tag (jede weitere am Tag kostet 50 % mehr). Nach 6 Boxen ohne Episches kommt garantiert eins. Doppelte geben 40 % des Preises zurück.
- Glücksrad: einmal am Tag gratis (1 bis 12 ⭐, manchmal Serien-Schutz oder eine Gratis-Box).
- Serien-Schutz (40 ⭐, höchstens 2): rettet die Serie (Tage in Folge), wenn 1 oder 2 Tage ausgefallen sind. Sternen-Doppel (45 ⭐): die nächsten 3 Minispiele bringen doppelt viele Sterne.
- Sammelserien: 8 Serien mit je 5 Teilen (Pips Band, Unterwasser, Zirkus, Weltraum, Naschwerk, Bauernhof, Fahrzeuge, Sportfest). Komplett = 70 ⭐ Bonus.
- Ladenrang (nach ausgegebenen Sternen: Neukunde, Stammkunde, Silber, Gold, Platin, Diamant): mehr Tagesangebote, mehr Wochenplätze, neue Boxen, eine Gratis-Box bei jedem Aufstieg. Stempelkarte: Jeder Einkauf ab 15 ⭐ gibt einen Stempel, 8 Stempel = Gratis-Bronze-Box. Wunschzettel: Ein Wunsch wird mit Fortschrittsbalken angezeigt, dazu kommt eine Meldung, wenn die Sterne reichen.
- Alle Käufe zählen für Rang und Stempel, auch die im Zimmer-Editor und im Kleiderschrank. Neue Erfolge: Shopper, Box-Öffner, Glückskind, Serienmeister, Ladenrang, Serienretter.
- PREISE: Alles Dauerhafte im Spiel zu kaufen (Zimmer-Katalog, Outfits, Laden) kostet zusammen etwa 7.500 ⭐. In 100 Tagen verdienen die Kinder grob 2.700 ⭐ (wenig spielen, ca. 18 ⭐ am Tag), 4.500 ⭐ (regelmäßig, ca. 35 am Tag) oder 6.300 ⭐ (sehr eifrig, ca. 52 am Tag), jeweils mit Erfolgen und Glücksrad. Dazu kommen Dinge, die Sterne nur verbrauchen (Boxen, Boosts), und die Wochenauswahl begrenzt, was man wann kaufen kann. Wer alles will, braucht also deutlich länger als 100 Tage. Die Zahlen stehen oben in shop.js und shopitems.js (SHOP_RAR, SHOP_BOX, SHOP_SHIELD, SHOP_BOOST, SHOP_RANKS) und lassen sich leicht ändern.
- Neue Sachen für den Laden: einfach in SHOP_ITEMS oder SHOP_OUTFITS (shopitems.js) einen Eintrag ergänzen, die Anleitung steht oben in der Datei. Neue Dateien: shop.js, shopitems.js.

WAS KAM IN V4.5 DAZU: AKKU, SPASSECKE UND MEHR WEIHNACHTEN
- Akku-Anzeige: Der echte Akkustand des Handys ist Pips Akku (🔋 im Hauptbild, ab Spieltag 2). Unter 15 Prozent wird Pip müde und blass, bei 5 Prozent oder weniger (und ohne Ladekabel) schläft Pip und kann nichts mehr tun. Steckt man das Handy ein, freut sich Pip: einmal pro Stunde gibt es Energie, einmal am Tag 2 Sterne (Erfolg "Stromer"). Im Tab Setup lässt sich die Anzeige ausschalten. Handys oder Browser, die den Akkustand nicht melden, zeigen nichts an (der Hinweis steht dann im Setup). Der Akkustand wird nur gelesen und nie gespeichert oder gesendet. Zum Testen die Adresse mit ?bat=15 (Prozent), ?bat=3 oder ?bat=60c (c = lädt) öffnen.
- Spaßecke (😂, ab Spieltag 5, bei alten Spielständen sofort): Witze, Rätsel und Zungenbrecher mit Pip, ein Spaßbuch mit allem, was man schon gesehen hat, und je Runde 1 Stern (die ersten 4 am Tag). Dazu Erfolge "Spaßvogel".
- Kitzeln: Schnell mehrmals auf Pip tippen, dann kichert Pip (einmal am Tag 1 Stern, Erfolg "Kitzelmeister").
- Kleine Ereignisse: Ab und zu hat Pip Schluckauf, niest, tanzt, pustet Seifenblasen, fliegt oder ruft ein Echo. Ein Knopf erscheint oben links im Zimmer. Schnell antippen, dann gibt es einen Stern (bis zu 5 am Tag, Erfolg "Retter in der Not").
- Weihnachten ausgebaut: Der Plan hat jetzt 18 Tage. Neu sind Kakao-Tisch, Weihnachtskamin, Sternen-Stehlampe, Rentier, Frostfenster und Nussknacker, die Outfits Bommelmütze und Schnurrbart, und das Minispiel "Geschenke fangen" (Stufen ab Weihnachtstag 5, 9 und 13, Erfolg "Geschenkefänger"). Weihnachtsschätze: jetzt 13.
- Silvester: Die letzten Plan-Tage bringen Partyhut, Sternchen-Brille, Fliege, Luftballons, Glücksschwein, Feuerwerkshimmel und Feuerwerksraketen. Am 31. Dezember und 1. Januar zündet Pip ein Feuerwerk und schenkt jedem Kind 20 Sterne und einen Silvesterschatz (Konfetti, Glücksklee, Silvesterrakete). Zum Testen ?xmas=silv.
- Neue Datei fun.js (Akku, Spaßecke, Kitzeln, Ereignisse). Die Zahlen zum Anpassen stehen oben in den Listen JOKES, RIDDLES, TWISTERS, FUN_EVENTS (fun.js), XM_PLAN und XM_GAMES_DAY (xmas.js) und UI_DAY (progress.js).

WAS KAM IN V4.4 DAZU: ALLES KOMMT NACH UND NACH (EINSTEIGERPFAD)
- Bei einem neuen Spiel ist am ersten Tag nur das Nötigste zu sehen: Füttern, Streicheln, Waschen, Schlafen und das Tagebuch. Jeden Spieltag kommt etwas dazu: Tag 2 Toben, Umarmen und Tagesaufgaben, Tag 3 Geschenk, Minispiele (zuerst nur Memory) und "Über Pip", Tag 4 Zimmer gestalten, Tag 6 Ziele, Tag 8 Team.
- Minispiele nacheinander: Memory Tag 3, Käferfang Tag 5, Rechen-Snack Tag 7, Farbenecho Tag 9. Spielstufen: Leicht von Anfang an, Mittel ab Tag 8, Schwer ab Tag 12. Noch nicht freigeschaltete Spiele und Stufen sind unsichtbar.
- Jeden neuen Spieltag erscheint beim Öffnen die Meldung "Neu heute". Die Tagesaufgaben passen sich an: Es kommen nur Aufgaben vor, die schon freigeschaltet sind.
- Weihnachten läuft danach: Beim Einsteigerpfad zählen die Weihnachtstage erst ab Spieltag 4 (wenn das Zimmer da ist). Der Weihnachtsplan hat jetzt 15 Tage mit 2 bis 3 Neuheiten pro Tag. Plätzchen verzieren gibt es ab Weihnachtstag 3, Mittel ab Tag 7, Schwer ab Tag 11.
- Schalter im Tab Setup: "Neues nach und nach" An oder Aus. Alte Spielstände und neue Runden starten mit Aus (alles sichtbar), ein neu angelegtes oder zurückgesetztes Spiel mit An.
- Einstellungen zum Anpassen: UI_DAY, GUIDE_GAME_DAY und GUIDE_LEVEL_DAY in progress.js, XM_PLAN in xmas.js.

WAS KAM IN V4.3 DAZU: WEIHNACHTEN BAUT SICH NACH UND NACH AUF
- Weihnachtstage: Jeden Tag, an dem die App geöffnet wird (solange Weihnachten an ist), kommt ein neuer Weihnachtstag dazu. Pro Tag gibt es 1 bis 5 neue Sachen: Möbel, Wände, Outfits, Fundstücke und die Plätzchen-Stufen. Nach 11 Tagen ist alles da (Tag 1: Weihnachtsbaum und Nikolausmütze, Tag 11: Lebkuchenhaus).
- Beim ersten Öffnen am Tag erscheint die Meldung "Weihnachtstag N – Neu heute" mit den neuen Sachen. Noch nicht freigeschaltete Sachen sind unsichtbar, im Zimmer-Tab "Fest" und im Kleiderschrank steht nur, wie viele Überraschungen noch kommen.
- Plätzchen verzieren: Stufe Leicht ab Weihnachtstag 1, Mittel ab Tag 4, Schwer ab Tag 8. Weihnachtsschätze (Fundstücke) werden ebenfalls nach und nach findbar.
- Was schon gekauft wurde, bleibt immer sichtbar. Der Plan steht oben in xmas.js (XM_PLAN, XM_LEVEL_DAY) und lässt sich leicht ändern.

WAS KAM IN V4.2 DAZU: WEIHNACHTSSCHALTER, WEIHNACHTSMÖBEL UND OUTFITS
- Schalter im Tab Setup ("🎄 Weihnachten"): Automatisch (1. Dezember bis 6. Januar), Immer an oder Aus. Damit kann man Weihnachten auch im Sommer anschalten oder früher ausschalten. Die Bescherung bleibt an die echten Tage 24. bis 26. Dezember gebunden.
- Weihnachtsmöbel (Zimmer gestalten, Tab "🎄 Fest"): Weihnachtsbaum, Adventskranz, Geschenkestapel, Schneemann, Schlitten, Lebkuchenhaus-Bett, Türkranz, Weihnachtsstrümpfe, Zuckerteppich, Eiszapfen-Lichterkette, Strohsterne, dazu die Wände Winterwald und Lebkuchen-Tapete und der Schneeboden. Bäume und Lichterketten leuchten, die Kerzen am Adventskranz flackern.
- Kaufen kann man Weihnachtssachen nur, wenn Weihnachten an ist. Was gekauft wurde, gehört für immer und kann auch außerhalb der Saison benutzt werden. Das Tab "Fest" bleibt dann sichtbar, solange etwas davon gekauft wurde.
- Kleiderschrank (Tab Zimmer, "👕 Kleiderschrank"): 10 Outfits für Pip, die auf alle 8 Tierarten passen. Kopf: Nikolausmütze, Elfenmütze, Rentiergeweih, Engelsring, Tannenhütchen. Gesicht: Rudolph-Nase, Weihnachtsbart. Hals: Weihnachtsschal, Glöckchenband, Schleife. Je ein Teil pro Rubrik kann gleichzeitig getragen werden. Mit Hut verschwindet die Krone der höchsten Stufe.
- Neue Outfits oder Möbel lassen sich in xmasdeco.js ergänzen (Anleitung am Dateianfang).

WAS KAM IN V4.1 DAZU: WEIHNACHTEN UND NEUE RUNDE
- Weihnachtszeit (1. Dezember bis 6. Januar, jedes Jahr wieder): Schnee im Zimmer (im Tab Setup abschaltbar), eine blinkende Lichterkette oben, weihnachtliche Sprüche von Pip und ein Zähler "noch X Mal schlafen".
- Neues Minispiel "Plätzchen verzieren" (nur in der Weihnachtszeit, drei Stufen): Nach Bestellung Zuckerguss wählen und Verzierungen auf die Plätzchen setzen. Auf Mittel und Schwer verschwindet die Bestellung nach wenigen Sekunden, man muss sie sich merken.
- Bescherung am 24., 25. und 26. Dezember: Pip schenkt jedem Kind 25 Sterne und einen Weihnachtsschatz.
- Weihnachtsalbum mit 10 Schätzen, die Pip nur in der Weihnachtszeit findet. Nicht jeder muss gelingen. Was man hat, behält man für immer.
- Zum Ausprobieren außerhalb der Saison die Adresse mit ?xmas=1 öffnen (oder ?xmas=gift für die Bescherung, ?xmas=0 zum Abschalten).
- Neue Runde (Tab Setup, ab Stufe Weiser Freund): Pip geht in den Ruhestand, ein neues Ei kommt, die Spieltage fangen wieder bei 1 an. Zimmer, Möbel, Erfolge, Album und Sterne bleiben, jede neue Runde bringt Startsterne. Alle acht Tierarten bis zur Legende zu bringen füllt die Ahnengalerie (Tab Ziele) und bringt eigene Erfolge.

WAS KAM IN V4 DAZU: LANGZEIT-SPIELSPASS (ca. 55 TAGE BIS ALLES FREI IST)
- Spieltage: Gezählt werden die Tage, an denen die App geöffnet wurde (oben "Tag 7"). Nur Spieltage schalten Neues frei, nicht Sterne. Man kann also nicht an einem Tag alles durchspielen. Wer einen Tag auslässt, verliert nichts, es dauert nur länger. Mehrere Tage in Folge ergeben eine Serie mit Extra-Belohnungen.
- Freischaltplan: Jeden Tag oder alle paar Tage kommt etwas Neues in den Laden, die großen Sachen später (Holzbett Tag 14, Sofa Tag 24, Aquarium Tag 40, Kamin Tag 45, Sternenbett Tag 55). Gesperrtes ist im Editor mit "Tag X" markiert, neue Sachen mit "NEU". Alle Preise sind höher als in V3.3.
- Spiele: Die Stufe Mittel gibt es ab Tag 3, Schwer ab Tag 7, Farbenecho ab Tag 4. Pro Tag bringen 6 Spiele volle Sterne, danach nur noch 1 Stern.
- Wachstum: Fünf Stufen, die fünfte ist "Legende" (mit goldenem Glanz). Pro Tag gibt es höchstens 30 Wachstumspunkte, und jede Stufe hat einen frühesten Spieltag (4, 9, 18, 35).
- Tagesaufgaben: Jeden Tag drei neue Aufgaben (3 Sterne je Aufgabe, 5 Sterne Bonus für alle drei). Unter "Heute" auf der Startseite.
- Erfolge (Tab Ziele): 74 Erfolge in Stufen, z. B. Spieltage, Serie, Füttern, Spiele, Sterne, Album. Dafür gibt es Sterne, und manche schenken Trophäen für das Zimmer (Goldpokal, Regenbogen, Goldener Stern, Königsteppich).
- Sammelalbum: 25 Schätze, die Pip nach und nach findet. Viele gibt es erst ab einem bestimmten Spieltag.
- Alte Spielstände werden übernommen. Alles, was schon gekauft wurde, bleibt.
- Einstellungen zum Anpassen stehen am Anfang von progress.js (Freischaltplan UNLOCK, Preisfaktor PRICE_MULT, Tageslimits, Spielstufen-Tage).

WAS KAM IN V3.3 DAZU: GESTALTBARES ZIMMER
- Oben im Bild auf "Gestalten" tippen (oder im Tab Zimmer auf "Zimmer gestalten"). Dort wählt ihr unten fünf Rubriken: Stil (Wandfarbe und Tapete, Fußboden, Teppiche), Möbel (Betten, Sofa, Sessel, Regale, Tisch, Pflanzen, Aquarium, Spielzeug), Licht, Deko (Fenster, Bilder, Uhr, Wimpelkette, Mobile) und Zeug (die kleinen Fundstücke).
- Alles ist selbst gezeichnet, ca. 45 Möbel, 11 Wände und 8 Böden. Manches ist gratis, der Rest kostet Sterne. Beim Antippen wird gekauft und gleich aufgestellt.
- Im Zimmerbild ein Teil antippen und mit dem Finger ziehen, um es zu verschieben. Darunter: Spiegeln und Wegräumen (gekaufte Sachen bleiben euch erhalten).
- Betten: Körbchen, Kuschelkissen, Holzbett, Tipi-Zelt, Hängematte, Sternenbett. Wenn Pip schlafen geht, läuft er zum Bett, legt sich hinein und wird (bei manchen Betten) zugedeckt. Beim Aufwachen steht er wieder auf.
- Beleuchtung: Stehlampe, Tischlampe, Hängelampe, Lichterkette, Mond-Nachtlicht, Lavalampe, Kamin, Sternenlicht. Modus Auto (abends und nachts von allein), An oder Aus, dazu 5 Lichtfarben. Abends wird das Zimmer dunkler und die Lampen leuchten. Tagsüber fällt Licht durch das Fenster, und das Fenster zeigt Tag, Abend oder Nacht.
- Mit den Knöpfen "Tag, Abend, Nacht, Schlaf" im Editor kann man ausprobieren, wie das Zimmer zu jeder Zeit aussieht.
- Alte Spielstände werden übernommen: Eingerichtete Sachen aus V3.2 stehen weiter im Zimmer, Sterne und Besitz bleiben.

WAS KAM IN V3.2 DAZU
- Niedliche Bewegungen: Pip atmet, blinzelt, schaut sich um, hüpft, dreht sich, streckt sich, gähnt (nachts), wackelt mit Ohren und Schwanz und läuft von selbst durchs Zimmer (Hüpfen oder Watscheln, je nach Tier). Jede Art hat eine Lieblingsbewegung: Drache pustet Feuer, Giraffe wiegt den Hals, Fuchs springt, Panda kaut, Eule und Pinguin legen den Kopf schief.
- Jede Aktion hat ihre Animation mit Teilchen: Füttern (Apfel, Kauen), Toben (Sprung oder Drehung mit Ball), Streicheln und Umarmen (Herzen), Waschen (Seifenblasen), Geschenk (Tusch). Mag Pip eine Aktion nicht, schüttelt er den Kopf.
- Die Stimmung sieht man: hungrig (Bauch-Wackeln), müde (hängt durch), glücklich (hüpft, Ohren wackeln), traurig (zittert), schlafend (atmet langsam, Z-Zeichen).
- Beim Wachsen, Schlüpfen und Tierwechsel gibt es eine kleine Show. Nach einem Spiel jubelt Pip.
- Wer in den Systemeinstellungen "Bewegung reduzieren" aktiviert hat, bekommt keine Animationen.
- Spiele mit drei Schwierigkeitsstufen (Leicht bis 3 Sterne, Mittel bis 5, Schwer bis 8) und Rekorden:
  Memory: bis 10 Paare und Zeitlimit. Käferfang: Schmetterlinge zählen dreifach, Bienen kosten Leben, Combo bis x3, flitzende Käfer. Rechen-Snack: Zeit pro Aufgabe, große Zahlen, Doppelschritte wie 4 x 6 + 7 und Klammern. Neu: Farbenecho (Folge von Tieren merken und nachspielen, auf Schwer ab Runde 8 rückwärts).

WAS KAM IN V3.1 DAZU
- Acht Tierarten zur Auswahl beim Schlüpfen: Fellknäuel, Drache, Zebra, Giraffe, Fuchs, Pinguin, Eule und Panda. Alle wachsen sichtbar mit (Drache bekommt Flügel, die Giraffe einen längeren Hals, der Pinguin einen Schal ...). Die Art kann man jederzeit im Tab Setup wechseln.

WAS KAM IN V3 DAZU
- Alles auf Deutsch, für Kinder von etwa 7 bis 10 Jahren.
- Pflege pro Kind: Jeder Sohn hat einen Namen und zählt seine Aktionen, Spiele und Sterne. Wer gerade dran ist, wählt man oben aus.
- Teamwork statt Wettbewerb: Wenn beide Kinder am selben Tag helfen, gibt es 5 Sterne Bonus. Alle 25 gemeinsamen Aktionen schenkt Pip etwas.
- Drei Minispiele: Memory, Käferfang (Marienkäfer fangen, Bienen meiden) und Rechen-Snack (Plus, Minus, Mal, Geteilt). Sie kosten etwas Energie und bringen Sterne.
- Vier Wachstumsstufen mit eigener Grafik: Baby (Keimling), Kleiner Freund (Ohren), Abenteurer (Schwanz), Weiser Freund (Krone).
- Zimmer: Gefundene und gekaufte Sachen können ins Zimmer gestellt werden (6 Plätze). Im Laden kauft man Dinge mit Sternen.
- Tag und Nacht: Hintergrund, Sonne und Mond folgen der Uhrzeit des Handys.
- Sicherungscode: Im Tab Setup kann man den Spielstand als Text sichern und wieder einspielen.
- Emojis sind absichtlich alt (bis Unicode 8), damit sie auch auf einem älteren Handy sichtbar sind.

DATEIEN
- index.html: Oberfläche, Spielregeln, Minispiele.
- room.js: Katalog und Zeichnungen für Zimmer, Möbel, Wände, Böden und Licht (hier neue Möbel ergänzen).
- roomedit.js: Der Editor zum Gestalten des Zimmers.
- xmas.js: Weihnachtszeit mit Schnee, Girlande, Bescherung und dem Plätzchen-Spiel.
- progress.js: Spieltage, Freischaltplan, Tagesaufgaben, Erfolge, Sammelalbum.
- species.js: Zeichnungen aller Tierarten (hier neue Arten ergänzen, mit Bewegungsstil).
- manifest.json: Installationsdaten (App-Name, Icons).
- shop.js und shopitems.js: Pips Laden (Angebote, Boxen, Glücksrad, Serien, Rang) und die Sachen, die es nur dort gibt.
- fun.js: Akku-Anzeige, Spaßecke, Kitzeln und kleine Ereignisse.
- xmasdeco.js: Weihnachtsmöbel, Wände und Outfits.
- sw.js: Offline-Cache (Cache-Name v14).
- icon.svg, icon-192.png, icon-512.png: App-Symbol. Die PNGs braucht Chrome für die Installation.

AUF DEM PC TESTEN
1. Ordner entpacken.
2. index.html im Browser öffnen: Das Spiel läuft.
3. Für den Offline-Cache: Im Ordner "python -m http.server 8000" starten und http://localhost:8000 öffnen.

AUF DAS HONOR 6X BRINGEN (GITHUB PAGES, KOSTENLOS)
1. Alle Dateien (index.html, species.js, room.js, progress.js, xmas.js, xmasdeco.js, fun.js, shopitems.js, shop.js, roomedit.js, manifest.json, sw.js, icon.svg, icon-192.png, icon-512.png) in das bestehende Repository pip-pocket-pet hochladen und die alten ersetzen. Wichtig: direkt in den Hauptordner, nicht in einen Unterordner.
2. Unter Settings > Pages muss weiterhin "Deploy from a branch", main, /(root) eingestellt sein.
3. Eine Minute warten, bis die Seite veröffentlicht ist.
4. Am Handy mit WLAN die Adresse in Chrome öffnen, komplett laden lassen, dann Menü (drei Punkte) > App installieren / Zum Startbildschirm.
5. Das Symbol einmal online öffnen. Danach im Flugmodus testen.
6. Update ankommen lassen: Pip einmal öffnen und schließen, beim zweiten Öffnen ist die neue Version da.

SPIELSTAND BEHALTEN
- V3 benutzt denselben Speicherschlüssel wie V1 und V2 (pip-pocket-pet-v1). Alte Spielstände werden automatisch übernommen.
- Alte Funde (englische Texte) werden in die neuen Gegenstände umgewandelt. Alte Haustiere behalten ihre Persönlichkeit und Wachstumsstufe.
- Dazu dieselbe Adresse und denselben Browser benutzen. Website-Daten in Chrome nicht löschen und nicht "Zurücksetzen" drücken.
- Wenn doch gewechselt werden muss: Im alten Setup-Tab "Code erstellen", den Text kopieren und im neuen "Code einspielen". (Die Sicherungsfunktion gibt es erst ab V3. Ein V2-Spielstand lässt sich also nur durch Upload von V3 an derselben Adresse mitnehmen.)

SO ERWEITERT MAN PIP
- Neue Tierart: In species.js einen Eintrag in SPECIES ergänzen und den Schlüssel in SPECIES_ORDER eintragen. Die Anleitung steht am Anfang der Datei. Sie muss dann auch in FILES in sw.js stehen (ist schon der Fall).
- Neue Persönlichkeit: PERSONALITIES in index.html um einen Eintrag ergänzen (Farben, Vorlieben, Sätze).
- Neue Aktion: In "const actions" eine Funktion hinzufügen, in LABEL den deutschen Namen eintragen und in der Oberfläche einen Button mit data-action="name" einfügen.
- Neuer Gegenstand: In ITEMS einen Eintrag hinzufügen. Mit find:1 wird er gefunden, mit price:N kann man ihn im Laden kaufen.
- Neues Minispiel: Eine Funktion nach dem Muster von memory(level), bugs(level), math(level) oder echo(level) schreiben, in startGame() eintragen, in GAMES und LEVEL_TEXT beschreiben und am Ende finishGame(key, level, leistung, text) aufrufen. Leistung ist eine Zahl von 0 bis 1, die Sterne ergeben sich aus der Stufe.
- Schwierigkeit anpassen: Die Zahlen stehen am Anfang jeder Spielfunktion (zum Beispiel C in bugs(), P und limit in memory()). Die Sterne pro Stufe stehen in LEVELS.
- Neues Möbelstück: In room.js in FURN einen Eintrag ergänzen (die Anleitung steht am Anfang der Datei: Name, Rubrik, Preis, Ebene, Größe und eine draw-Funktion, die SVG zurückgibt). Neue Wand oder neuer Boden: in WALLS oder FLOORS.
- Neue Bewegung: In index.html im CSS eine Klasse .a-name mit @keyframes anlegen, die Dauer in ANIM_MS eintragen und mit playAnim('name') abspielen. Die Lieblingsbewegung einer Art steht in species.js bei moves.
- Wachstum: STAGE_AT (Erfahrungspunkte pro Stufe) und STAGE_NAMES. Die Grafik pro Stufe steht in der draw-Funktion jeder Art in species.js.
- Speicherstand: defaults() und load(). Neue Felder dort mit Standardwerten ergänzen. SAVE_KEY nie ändern, sonst gehen alte Stände verloren.

DATENSCHUTZ
Pip speichert nur lokal im Browser (localStorage) und lädt nie etwas hoch. Es gibt keine Werbung, kein Tracking, keine Konten. Wer Website-Daten löscht, Adresse oder Browser wechselt oder "Zurücksetzen" drückt, verliert den Spielstand.
