# SauceDemo Playwright Regression Suite

Deutsch | [English](README.md)

[![Playwright Tests](https://github.com/wpbucaoto/saucedemo-playwright-ts/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/wpbucaoto/saucedemo-playwright-ts/actions/workflows/playwright.yml)

Automatisierte Regressionstests für [SauceDemo](https://www.saucedemo.com/) mit **Playwright** und **TypeScript**.

## Überblick
- **Autor:** [Wilson Bucaoto](https://github.com/wpbucaoto)
- **Test-Framework:** Playwright (`@playwright/test`)
- **Sprache:** TypeScript
- **Getestete Anwendung:** https://www.saucedemo.com/

## Testbericht
[HTML-Report des letzten Testlaufs](https://wpbucaoto.github.io/saucedemo-playwright-ts/)

## Risiken für den Shop-Inhaber

| Schweregrad | Risiko | Auswirkung |
| --- | --- | --- |
| **Hoch** | [Ein anderer Benutzer sieht den Warenkorb](#ein-anderer-benutzer-sieht-im-selben-browser-den-warenkorb) | An einem gemeinsam genutzten Computer kann ein Benutzer Artikel sehen und bestellen, die jemand anderes ausgewählt hat |
| **Mittel** | [Bestellung lässt sich nach Reset App State abschließen](#bestellung-lässt-sich-nach-reset-app-state-abschließen) | Der Shop kann Bestellungen erhalten, die nicht zum Warenkorb passen |
| **Mittel** | [Checkout ist mit leerem Warenkorb möglich](#checkout-ist-mit-leerem-warenkorb-möglich) | Kunden können eine Bestellung ohne Artikel beginnen |

Die Einstufung ist meine Einschätzung. Ein grüner Testlauf bedeutet nicht, dass es keine Bugs gibt.

## Projektstruktur

```text
.
├── .github/workflows/   # CI: führt die Tests mit GitHub Actions aus
├── helpers/             # Wiederverwendbare Hilfsfunktionen
├── pages/               # Page Objects: Locators und Aktionen
├── test-data/           # Benutzer und Eingabedaten
├── tests/               # Test-Specs, nach Funktion gegliedert: Schritte und Assertions
├── playwright.config.ts # Browser, emulierte Mobilgeräte, Base-URL, Traces
└── tsconfig.json        # TypeScript-Einstellungen für die Typprüfung
```

## Testabdeckung

| Bereich | Abgedeckt |
| --- | --- |
| **Login** | Erfolgreicher Login, gesperrter Benutzer, Benutzer mit verzögerten Ladezeiten (`performance_glitch_user`), unbekannter Benutzername, falsches Passwort, fehlende Eingaben |
| **Zugriffsschutz** | Geschützte Seiten lassen sich nicht ohne Login öffnen |
| **Menü** | „About“ führt zur Website von Sauce Labs, „Logout“ meldet den Benutzer ab |
| **Produktübersicht** | Sortierung nach Namen und Preis, Preisformat, Wechsel zwischen `Add to cart` und `Remove` |
| **Warenkorb** | Artikel hinzufügen und entfernen, weiter einkaufen, Preisformat, Übereinstimmung von Namen und Preisen mit der Produktübersicht, Warenkorbinhalt nach erneutem Laden der Seite, nach Logout/Login und nach dem Löschen des Session-Cookies |
| **Checkout** | Bestellung abschließen, fehlende Felder, Abbruch in beiden Schritten, Zwischensumme entspricht der Summe der Artikelpreise, Gesamtbetrag entspricht Zwischensumme plus Steuer, Download der Bestellung als PDF |
| **Mobile Tests** | Die wichtigsten Tests für Login, Warenkorb und Checkout auf zwei emulierten Smartphones: Galaxy A55 (Chromium) und iPhone 17 (WebKit) |

### Nicht abgedeckt

| Bereich | Grund |
| --- | --- |
| Produktdetailseite | Geplant, aber mit geringerem Risiko verbunden als Warenkorb und Checkout |
| Menü: All Items und Reset App State | Geringeres Risiko als Warenkorb und Checkout. Ein Bug bei Reset App State steht unter „Bekannte Bugs“ |
| Steuersatz | Der Test prüft, ob die Steuer korrekt addiert wird, nicht, ob der Steuersatz korrekt ist. SauceDemo dokumentiert keinen Steuersatz |
| Inhalt der Bestell-PDF | Geprüft werden nur Dateiname und Dateigröße, nicht jedoch die Artikel oder der Gesamtbetrag |
| Echte Smartphones | Die mobilen Tests nutzen die Emulation von Playwright (Bildschirmgröße, Touch, User Agent), keine echten Geräte |
| Barrierefreiheit und visuelles Design | Noch nicht automatisiert. Der Fokus liegt auf der Funktionalität des Shops |

### Designentscheidungen

- **Locators:** Ich bevorzuge `getByTestId`, gefolgt von semantischen Locators wie `getByRole`. SauceDemo verwendet stabile `data-test`-Attribute, die in der Playwright-Konfiguration über `testIdAttribute` festgelegt sind.
- **Page Objects:** Sie enthalten Locators und Aktionen. Die Assertions bleiben in den Tests, damit direkt ersichtlich ist, welches Verhalten geprüft wird.
- **Warten:** Ich verzichte auf feste Wartezeiten. Assertions wie `toHaveText` wiederholen die Prüfung automatisch, bis die erwartete Bedingung erfüllt ist oder das Zeitlimit erreicht wird.
- **Mobile Tests:** In den mobilen Browserprojekten werden nur Tests mit dem Tag `@mobile` ausgeführt. Sie decken die wichtigsten Benutzerabläufe ab. Da Sortierung und Preisformat unabhängig von der Bildschirmgröße funktionieren sollten, werden diese Funktionen nur auf dem Desktop getestet.
- **Umgang mit unklarem Verhalten und Bugs:** Ist das erwartete Verhalten unklar, prüft der Test das aktuelle Verhalten. Die offene Frage wird in der README dokumentiert. Liegt eindeutig ein Bug vor, prüft der Test das korrekte Verhalten und wird mit `test.fail()` markiert.
- **Prüfung der Tests:** Ein Test muss Fehler zuverlässig erkennen. Deshalb habe ich gezielt Fehler eingebaut und überprüft, ob die entsprechenden Tests wie erwartet fehlschlagen. Der Branch [`experiment/mutation-check`](https://github.com/wpbucaoto/saucedemo-playwright-ts/tree/experiment/mutation-check) dokumentiert diese Überprüfung für die Tests bis einschließlich PR #23. Für spätere Tests ist die Überprüfung im Abschnitt „Testing“ des jeweiligen Pull Requests dokumentiert.

## Schnellstart

Voraussetzung ist [Node.js](https://nodejs.org/) (LTS-Version).

```bash
git clone https://github.com/wpbucaoto/saucedemo-playwright-ts.git
cd saucedemo-playwright-ts
npm ci
npx playwright install
npm test
```

### Tests ausführen

**Hinweis:** `npm test` führt das Skript `test` aus der `package.json` aus, also `playwright test`. Das entspricht `npx playwright test`. Optionen für Playwright werden nach `--` angegeben.

| Befehl | Wirkung |
| --- | --- |
| `npm test` | Alle Tests in allen konfigurierten Browsern und auf den emulierten Smartphones ausführen (headless) |
| `npm test -- --project=chromium` | Alle Tests in einem Browser ausführen |
| `npm run test:ui` | Den interaktiven UI-Modus von Playwright öffnen |
| `npm run report` | Den HTML-Report des letzten Testlaufs öffnen |
| `npm run typecheck` | Die TypeScript-Typen prüfen |

## Arbeitsweise und Konventionen

### Branching-Strategie

Alle Änderungen werden auf Feature-Branches entwickelt und über Pull Requests (PRs) in `main` gemergt.

Die Branch-Namen folgen dem Schema `<type>/<short-description>`. Sie werden kleingeschrieben, einzelne Wörter werden durch Bindestriche getrennt. Für den Typ gelten die unten aufgeführten Commit-Typen.

Beispiele: `test/checkout-flow`, `fix/cart-badge-assertion`, `docs/ai-usage`

### Commits

Die Commits folgen [Conventional Commits](https://www.conventionalcommits.org/) (z. B. `test(login): verify valid login`, `chore: initialize and configure playwright`). Folgende Typen sind vorgesehen:

| Typ | Verwendung | Beispiel |
| --- | --- | --- |
| `test` | Tests hinzufügen oder ändern | `test(login): verify valid login` |
| `fix` | Instabile oder fehlerhafte Tests und Page Objects reparieren | `fix(cart): stabilize badge assertion` |
| `refactor` | Code umstrukturieren, ohne das Verhalten zu ändern | `refactor(cart): move helpers to InventoryPage` |
| `ci` | Änderungen am GitHub-Actions-Workflow | `ci: upload HTML report on failure` |
| `docs` | Dokumentation aktualisieren | `docs: add AI usage section` |
| `chore` | Konfiguration, Abhängigkeiten und Wartung | `chore: update Playwright config` |

### KI-gestütztes Testen

Ich habe **Claude** während des gesamten Entwicklungsprozesses eingesetzt – vom Testdesign bis zur Fehleranalyse. Die Verantwortung für die Teststrategie lag bei mir. Claude hat alternative Lösungsansätze aufgezeigt und als zusätzliche Review-Instanz gedient. Die Standards für die Testsuite habe ich selbst festgelegt, insbesondere die Priorisierung der Locators und die Vorgehensweise bei der Prüfung des Anwendungsverhaltens.

| Bereich | Unterstützung durch Claude |
| --- | --- |
| **Programmierung** | Refactorings vorgeschlagen, Code vor dem Merge geprüft und beim Debuggen sowie bei der Fehleranalyse unterstützt |
| **Testen** | Ideen für Testfälle gesammelt, Testcode entworfen, bei der Stabilisierung von Tests geholfen sowie Assertions und Testabdeckung überprüft |
| **CI/CD** | Den GitHub-Actions-Workflow erklärt und bei der Analyse fehlgeschlagener Testläufe unterstützt |
| **Dokumentation** | Entwürfe für die README und ihre deutsche Fassung erstellt. Die Inhalte prüfe ich selbst anhand meines Fachwissens |

## Bekannte Bugs

Für die ersten beiden Bugs gibt es jeweils einen Test, der das **korrekte** Verhalten überprüft und mit `test.fail()` markiert ist. Da Playwright bei diesen Tests einen Fehlschlag erwartet, bleibt der Testlauf trotz der bekannten Bugs grün. Sobald ein Bug behoben ist, besteht der zugehörige Test unerwartet. Playwright wertet dies als Fehler. Anschließend kann die Markierung `test.fail()` entfernt werden. Der dritte Bug wurde manuell gefunden und hat noch keinen Test.

### Ein anderer Benutzer sieht im selben Browser den Warenkorb

- **Schritte:** Als `standard_user` anmelden, Artikel hinzufügen, abmelden, dann als `problem_user` anmelden und den Warenkorb öffnen.
- **Erwartet:** Der Warenkorb ist leer.
- **Tatsächlich:** Der Warenkorb enthält weiterhin die Artikel des ersten Benutzers.
- **Auswirkung:** An einem gemeinsam genutzten Computer können Benutzer Artikel sehen und bestellen, die jemand anderes ausgewählt hat.
- **Frage:** Soll der Warenkorb an den Browser oder an den Benutzer gebunden sein?

### Checkout ist mit leerem Warenkorb möglich

- **Schritte:** Anmelden, den leeren Warenkorb öffnen und auf **Checkout** klicken.
- **Erwartet:** Der Checkout lässt sich nicht starten.
- **Tatsächlich:** Der erste Schritt des Checkouts wird angezeigt.
- **Auswirkung:** Benutzer können eine Bestellung ohne Artikel beginnen.
- **Frage:** Soll der Button deaktiviert oder ausgeblendet werden, oder soll eine Fehlermeldung erscheinen?

### Bestellung lässt sich nach Reset App State abschließen

- **Schritte:** Artikel hinzufügen, zur Bestellübersicht gehen, das Menü öffnen, auf **Reset App State** und dann auf **Finish** klicken.
- **Erwartet:** Die Bestellung lässt sich nicht abschließen, weil der Warenkorb leer ist.
- **Tatsächlich:** Der Warenkorb wird geleert, die Bestellung lässt sich trotzdem abschließen.
- **Auswirkung:** Der Shop kann Bestellungen erhalten, die nicht zum Warenkorb passen.
- **Frage:** Soll Reset den Checkout verlassen, oder soll Finish den Warenkorb erneut prüfen?

## Offene Fragen

### „Cancel“ in der Bestellübersicht führt zur Produktübersicht

- **Tatsächlich:** „Cancel“ im ersten Schritt führt zum Warenkorb. „Cancel“ im zweiten Schritt (Übersicht) führt zu `/inventory.html`.
- **Vorschlag:** Zum Warenkorb zurückkehren oder separate Links „Warenkorb bearbeiten“ und „Angaben bearbeiten“ anbieten, damit Benutzer ihre Bestellung korrigieren können.
- **Test:** Da unklar ist, ob dieses Verhalten beabsichtigt ist, prüft der Test das aktuelle Verhalten.
