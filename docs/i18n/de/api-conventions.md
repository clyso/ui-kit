# API-Konventionen

Eine Idee hat in jeder Komponente denselben Namen. Wenn Sie auf Basis des Kits
eigene Komponenten schreiben, verwenden Sie dieselben Namen.

## Props

| Idee                                                                                                                      | Name                                                                           |
| ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Geöffnet oder geschlossen                                                                                                 | `show`, `v-model:show`                                                         |
| Wartezeit, bevor es erscheint bzw. verschwindet                                                                           | `showDelay`, `hideDelay`                                                       |
| Wie weit, 0 bis 100                                                                                                       | `percentage`                                                                   |
| Eine Farbe nach ihrer Bedeutung: `neutral`, `primary`, `info`, `success`, `warning`, `error`                              | `color`                                                                        |
| Wie eine Schaltfläche aussieht: `solid`, `outline`, `soft`, `ghost`, `link`                                               | `variant`                                                                      |
| Der Zustand eines Vorgangs: eines Schritts, einer Datei                                                                   | `status`                                                                       |
| Welche Art von Ding es ist, einschließlich des HTML-Typs einer Schaltfläche oder eines Felds                              | `type`                                                                         |
| Die Betonung von Text: `default`, `strong`, `muted` (`CText`)                                                             | `tone`                                                                         |
| Auf dem Bildschirm angezeigter Text                                                                                       | `label`                                                                        |
| Ein Name, den nur ein Screenreader vorliest                                                                               | `aria-label`                                                                   |
| Ein eingebauter, auf dem Bildschirm angezeigter Text                                                                      | `…Text`: `emptyText`, `confirmText`                                            |
| Ein eingebauter Name, den nur ein Screenreader vorliest                                                                   | `…Label`: `closeLabel`, `clearLabel`                                           |
| Was eine Liste zeigt: Seiten, Tabs, Schritte, Links                                                                       | `items`                                                                        |
| Was eine Auswahl anbietet                                                                                                 | `options`                                                                      |
| Datensätze: Zeilen, Knoten, Messwerte                                                                                     | `data`                                                                         |
| Die Reihen eines Diagramms: die Linien eines Liniendiagramms; die Namen der Werte eines gruppierten Balkens               | `series`                                                                       |
| Der Zeitpunkt jedes Messwerts, in ms, für eine Zeitachse                                                                  | `timestamps`                                                                   |
| Der Zeitraum, auf den eine Zeitachse gezoomt ist, `[from, to]`                                                            | `v-model:zoom`                                                                 |
| Diagramme mit einem gemeinsamen Cursor: derselbe Name bei jedem                                                           | `group`                                                                        |
| Der aktuelle Wert                                                                                                         | `v-model`                                                                      |
| Das gewählte Element einer Liste                                                                                          | `v-model:selectedKey`                                                          |
| Mit einer Checkbox angehakte Zeilen                                                                                       | `checkable`, `v-model:checkedKeys`; bei einer Tabelle `v-model:checkedRowKeys` |
| Eine Checkbox, die nur zu ihrer eigenen Zeile gehört: ein Ordner wird allein angehakt, sein Inhalt bleibt, wie er ist     | `checkStrictly`                                                                |
| Geöffnete Zeilen                                                                                                          | `v-model:expandedKeys`; bei einer Tabelle `v-model:expandedRowKeys`            |
| Elemente per Ziehen umsortieren (Element, Naive, Ant `draggable`)                                                         | `draggable`                                                                    |
| Nur die sichtbaren Zeilen werden gezeichnet, für Tausende davon                                                           | `virtualScroll`                                                                |
| Die Eingabe blendet aus, was nicht passt                                                                                  | `filterable`                                                                   |
| Die Eingabe findet, ohne auszublenden (die Ausgabe eines Terminals)                                                       | `searchable`                                                                   |
| Der eingegebene Text                                                                                                      | `v-model:search`                                                               |
| Ihr eigener Abgleich                                                                                                      | `filterMethod`                                                                 |
| Das Steuerelement eines Filters wird angezeigt; die gewählte Kategorie                                                    | `showFilter`; `v-model:filter`                                                 |
| Text eines leeren Zustands; eines Filters ohne Treffer                                                                    | `emptyText`; `noMatchText`, `noMatchDescription`                               |
| Eine Zeile unter einem Titel                                                                                              | `description`                                                                  |
| Eine kleine Zeile am Fuß                                                                                                  | `note`                                                                         |
| In welche Richtung die Elemente laufen: `horizontal`, `vertical` (die Elemente eines Stapels, die Panels eines Splitters) | `direction`                                                                    |
| Die Größe eines Panels in Pixeln oder Prozent; ihre Grenzen                                                               | `v-model:size`; `min`, `max`                                                   |
| Ein Panel, das sich auf null einklappt und wieder öffnet                                                                  | `collapsible`                                                                  |
| Das gerenderte Element                                                                                                    | `tag`                                                                          |
| Wie viele Zeilen sichtbar sind, bevor der Text abgeschnitten wird                                                         | `lineClamp`                                                                    |
| Der Schlüssel eines Elements                                                                                              | `Key`: ein String oder eine Zahl                                               |

Fünf Namen bedeuten jeweils eine Sache, aber nicht das, was sie anderswo
bedeuten:

- `size` ist die Größe der Komponente auf der Skala (`sm`, `md`, `lg`), außer
  `size` einer Datei in `CUploadItem`: Das sind Bytes, wie bei `File.size`.
- `danger` bei `CModal`, `CDialog` und `CPopconfirm` ist ein Verhalten (ein
  Warndialog, Abbrechen hat den Fokus), keine Farbe; eine destruktive Schaltfläche
  ist `solid` oder `outline` mit `color="error"` (bei `soft` und `ghost` ist
  `error` die Farbe eines Fehlschlags: ein Wiederholen in einem Fehler-Alert).
- `title` ist der Text einer Überschrift: eines Schritts, eines Ankers, einer
  Karte, eines Dialogs. Der Text eines Listenelements ist `label`.
- `steps` bei `CProgress` ist eine Zahl, die Segmente, in die der Balken
  geteilt ist (Ant `Progress`); eine Liste von Schritten ist `items`.
- `group` bei `CLineChart` ist ein String, der Name der Diagramme mit einem
  gemeinsamen Cursor; eine Gruppe von Elementen ist `{ key, label, children }`.

## Felder der Elemente

Eine Gruppe ist `{ key, label, children }`; ein Element hat `key` und `label`,
ein Schritt und ein Anker `title`. Der Text am Ende einer Baumzeile ist
`suffix`.

## Events

`update:<model>` für jedes `v-model`, `select`, wenn ein Element gewählt wird,
`clear`, `remove`, `confirm` und `cancel`, `load-more`, wenn das Ende einer
Liste naht (ein Protokoll, das ältere Zeilen lädt, sendet `load-older`: Es
fügt sie oben hinzu). Eine Leiste, die zwischen Panels gezogen wird, sendet
`resize-start`, `resize` und `resize-end`, ein ein- oder ausgeklapptes Panel
`collapse` (Element Plus `Splitter`).

## Slots

| Ort                                                                                      | Name                  |
| ---------------------------------------------------------------------------------------- | --------------------- |
| Der obere Rand eines Blocks, der untere Rand eines Blocks                                | `#header`, `#footer`  |
| Die Schaltflächen eines Blocks, in seinem Text (ein Alert, ein Ergebnis, ein Seitenkopf) | `#actions`            |
| Das Ende der Zeile einer Überschrift                                                     | `#extra`              |
| Vor und nach dem Wert in einem Feld; am Ende einer Zeile                                 | `#prefix`, `#suffix`  |
| Ein Titel oder eine Beschriftung mit Markup                                              | `#title`, `#label`    |
| Der Inhalt eines Overlays mit Markup                                                     | `#content`            |
| Ein leerer Zustand, einer ohne Treffer                                                   | `#empty`, `#no-match` |
