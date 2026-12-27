# SauceDemo Playwright Regression Suite

Deutsch | [English](README.de.md)

[![Playwright Tests](https://github.com/wpbucaoto/saucedemo-playwright-ts/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/wpbucaoto/saucedemo-playwright-ts/actions/workflows/playwright.yml)

Automatisierte Regressionstests für [SauceDemo](https://www.saucedemo.com/) mit **Playwright** und **TypeScript**.

## Überblick
- **Autor:** [Wilson Bucaoto](https://github.com/wpbucaoto)
- **Test-Framework:** Playwright (`@playwright/test`)
- **Sprache:** TypeScript
- **Getestete Anwendung:** https://www.saucedemo.com/

## Testbericht
[HTML-Report des letzten Testlaufs](https://wpbucaoto.github.io/saucedemo-playwright-ts/)

## Projektstruktur

```text
.
├── .github/workflows/   # CI: führt die Tests mit GitHub Actions aus
├── helpers/             # Wiederverwendbare Hilfsfunktionen
├── pages/               # Page Objects: Locators und Aktionen
├── test-data/           # Benutzer und Eingabedaten
├── tests/               # Test-Specs, eine pro Funktion: Schritte und Assertions
├── playwright.config.ts # Browser, emulierte Mobilgeräte, Base-URL, Traces
└── tsconfig.json        # TypeScript-Einstellungen für die Typprüfung
```

## Testabdeckung

| Bereich | Abgedeckt |
| --- | --- |
| **Login** | Gültiger Login, gesperrter Benutzer, langsamer Benutzer (`performance_glitch_user`), unbekannter Benutzername, falsches Passwort, fehlende Eingaben |
| **Zugriffsschutz** | Geschützte Seiten lassen sich nicht ohne Login öffnen |
| **Produktübersicht** | Sortierung nach Name und Preis, Preisformat, Wechsel zwischen `Add to cart` und `Remove` |
| **Warenkorb** | Artikel hinzufügen und entfernen, weiter einkaufen, Preisformat, gleiche Namen und Preise wie in der Produktübersicht, Inhalt nach Neuladen, nach Logout/Login und nach dem Löschen des Session-Cookies |
| **Checkout** | Bestellung abschließen, fehlende Felder, Abbrechen in beiden Schritten, Zwischensumme entspricht der Summe der Artikelpreise, Gesamtbetrag entspricht Zwischensumme plus Steuer, Download der Bestellung als PDF |
| **Mobil** | Die wichtigsten Tests für Login, Warenkorb und Checkout auf zwei emulierten Smartphones: Galaxy A55 (Chromium) und iPhone 17 (WebKit) |

### Nicht abgedeckt

| Bereich | Grund |
| --- | --- |
| Produktdetailseite | Geplant, geringeres Risiko als Warenkorb und Checkout |
| Burger-Menü (außer Logout) | Geringeres Risiko als Warenkorb und Checkout |
| Steuersatz | Der Test prüft, ob die Steuer korrekt addiert wird, nicht ob der Satz stimmt. SauceDemo dokumentiert keinen Steuersatz |
| Inhalt der Bestell-PDF | Geprüft werden nur Dateiname und Dateigröße, nicht Artikel oder Gesamtbetrag |
| Echte Smartphones | Die mobilen Tests nutzen die Emulation von Playwright (Bildschirmgröße, Touch, User Agent), keine echten Geräte |
| Barrierefreiheit und visuelles Design | Noch nicht automatisiert. Der Fokus liegt auf der Funktion des Shops |

### Designentscheidungen

- **Locators:** Zuerst `getByTestId`, danach benutzernahe Locators wie `getByRole`. SauceDemo hat stabile `data-test`-Attribute, auf die `testIdAttribute` in der Konfiguration verweist.
- **Page Objects:** Sie enthalten Locators und Aktionen. Die Assertions bleiben in den Tests, damit jeder Test zeigt, was er prüft.
- **Warten:** Keine festen Wartezeiten. Assertions wie `toHaveText` wiederholen die Prüfung, bis die Seite bereit ist.
- **Mobil:** Auf den Smartphones laufen nur Tests mit dem Tag `@mobile`. Sie decken die wichtigsten Benutzerwege ab. Prüfungen wie Sortierung und Preisformat sollten nicht von der Bildschirmgröße abhängen und laufen deshalb nur auf dem Desktop.
- **Unklares Verhalten oder Bug:** Ist das Verhalten unklar, prüft der Test den Ist-Zustand, und die Frage wird hier notiert. Ist es eindeutig ein Bug, prüft der Test das korrekte Verhalten und verwendet `test.fail()`.
- **Prüfung der Tests:** Ein Test ist nur nützlich, wenn er fehlschlagen kann. Ich habe absichtlich Fehler eingebaut, um die Tests fehlschlagen zu sehen. Der Branch [`experiment/mutation-check`](https://github.com/wpbucaoto/saucedemo-playwright-ts/tree/experiment/mutation-check) zeigt das für die Tests bis PR #23. Für spätere Tests siehe den Abschnitt „Testing“ im jeweiligen Pull Request.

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

**Hinweis:** `npm test` führt das Skript `test` aus der `package.json` aus, also `playwright test`. Das entspricht `npx playwright test`. Optionen für Playwright stehen nach `--`.

| Befehl | Wirkung |
| --- | --- |
| `npm test` | Alle Tests in allen drei Browsern ausführen (headless) |
| `npm test -- --project=chromium` | Alle Tests in einem Browser ausführen |
| `npm run test:ui` | Den interaktiven UI-Modus von Playwright öffnen |
| `npm run report` | Den HTML-Report des letzten Testlaufs öffnen |
| `npm run typecheck` | Die TypeScript-Typen prüfen |

## Arbeitsweise und Konventionen

### Branching-Strategie

Alle Änderungen werden auf Feature-Branches entwickelt und über Pull Requests (PRs) in `main` gemergt.

Branches heißen `<type>/<short-description>`, in Kleinbuchstaben und mit Bindestrichen. Der Typ entspricht den Commit-Typen unten.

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

Ich habe **Claude** im gesamten Entwicklungsprozess eingesetzt, vom Testdesign bis zur Fehleranalyse. Die Verantwortung für die Teststrategie lag bei mir. Claude hat zusätzliche Optionen aufgezeigt und als zweite Review-Instanz gedient. Die Standards der Test-Suite habe ich festgelegt, einschließlich der Locator-Priorität und der Art, wie Verhalten geprüft wird.

| Bereich | Unterstützung durch Claude |
| --- | --- |
| **Programmierung** | Refactorings vorgeschlagen, Code vor dem Merge geprüft, beim Debuggen und Erklären von Fehlern geholfen |
| **Testen** | Ideen für Testfälle gesammelt, Testcode entworfen, instabile Tests mit repariert, Assertions und Abdeckung geprüft |
| **CI/CD** | Den GitHub-Actions-Workflow erklärt und bei der Analyse fehlgeschlagener Läufe geholfen |
| **Dokumentation** | Die README und ihre deutsche Fassung entworfen. Den Inhalt prüfe ich mit meinem eigenen Fachwissen |

## Bekannte Bugs

Für beide Bugs gibt es einen Test, der das **korrekte** Verhalten beschreibt und mit `test.fail()` markiert ist. Playwright erwartet, dass diese Tests fehlschlagen, daher bleibt der Testlauf grün. Ist ein Bug behoben, wird sein Test als fehlgeschlagen gemeldet. Dann kann `test.fail()` entfernt werden.

### Ein anderer Benutzer sieht im selben Browser den Warenkorb

- **Schritte:** Als `standard_user` anmelden, Artikel hinzufügen, abmelden, dann als `problem_user` anmelden und den Warenkorb öffnen.
- **Erwartet:** Der Warenkorb ist leer.
- **Tatsächlich:** Der Warenkorb zeigt die Artikel des ersten Benutzers.
- **Auswirkung:** An einem gemeinsam genutzten Computer können Benutzer Artikel sehen und bestellen, die jemand anderes ausgewählt hat.
- **Frage:** Soll der Warenkorb an den Browser oder an den Benutzer gebunden sein?

### Checkout ist mit leerem Warenkorb möglich

- **Schritte:** Anmelden, den leeren Warenkorb öffnen und auf **Checkout** klicken.
- **Erwartet:** Der Checkout lässt sich nicht starten.
- **Tatsächlich:** Der erste Checkout-Schritt öffnet sich.
- **Auswirkung:** Benutzer können eine Bestellung ohne Artikel beginnen.
- **Frage:** Soll der Button deaktiviert oder ausgeblendet werden, oder soll eine Fehlermeldung erscheinen?

## Offene Fragen

### „Cancel“ in der Bestellübersicht führt zur Produktübersicht

- **Tatsächlich:** „Cancel“ im ersten Schritt führt zum Warenkorb. „Cancel“ im zweiten Schritt (Übersicht) führt zu `/inventory.html`.
- **Vorschlag:** Zum Warenkorb zurückkehren oder separate Links „Warenkorb bearbeiten“ und „Angaben bearbeiten“ anbieten, damit Benutzer ihre Bestellung korrigieren können.
- **Test:** Ob das beabsichtigt ist, ist unklar. Der Test prüft daher das aktuelle Verhalten.
