PIP POCKET PET V3.1 – KOSTENLOS, OFFLINE, ERWEITERBAR

WAS IST NEU IN V3.1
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
- species.js: Zeichnungen aller Tierarten (hier neue Arten ergänzen).
- manifest.json: Installationsdaten (App-Name, Icons).
- sw.js: Offline-Cache (Cache-Name v3).
- icon.svg, icon-192.png, icon-512.png: App-Symbol. Die PNGs braucht Chrome für die Installation.

AUF DEM PC TESTEN
1. Ordner entpacken.
2. index.html im Browser öffnen: Das Spiel läuft.
3. Für den Offline-Cache: Im Ordner "python -m http.server 8000" starten und http://localhost:8000 öffnen.

AUF DAS HONOR 6X BRINGEN (GITHUB PAGES, KOSTENLOS)
1. Alle Dateien (index.html, species.js, manifest.json, sw.js, icon.svg, icon-192.png, icon-512.png) in das bestehende Repository pip-pocket-pet hochladen und die alten ersetzen. Wichtig: direkt in den Hauptordner, nicht in einen Unterordner.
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
- Neues Minispiel: Eine Funktion nach dem Muster von memory(), bugs() oder math() schreiben, in startGame() eintragen, in gameMenu() einen Button ergänzen und am Ende finishGame(key, sterne, text) aufrufen.
- Wachstum: STAGE_AT (Erfahrungspunkte pro Stufe) und STAGE_NAMES. Die Grafik pro Stufe steht in der draw-Funktion jeder Art in species.js.
- Speicherstand: defaults() und load(). Neue Felder dort mit Standardwerten ergänzen. SAVE_KEY nie ändern, sonst gehen alte Stände verloren.

DATENSCHUTZ
Pip speichert nur lokal im Browser (localStorage) und lädt nie etwas hoch. Es gibt keine Werbung, kein Tracking, keine Konten. Wer Website-Daten löscht, Adresse oder Browser wechselt oder "Zurücksetzen" drückt, verliert den Spielstand.
