# Typografie

Jede Überschrift und jeder Text in einer App übernimmt sein Aussehen von der
Schriftskala des Kits, über zwei Komponenten: `CTitle` für Überschriften und
`CText` für Text. Setzen Sie Schriftgröße, Schrift oder Textfarbe nicht von
Hand: Nehmen Sie die nächstliegende Stufe der Skala, damit die ganze App wie aus
einem Guss wirkt.

## Überschriften

`CTitle` hat sechs Ebenen. `level` wählt die Größe und ist zugleich das Tag,
sodass die Gliederung der Seite ihm folgt.

| Ebene | Größe | Tag  | Verwendung                                        |
| ----- | ----- | ---- | ------------------------------------------------- |
| `1`   | 26 px | `h1` | Der einzige Titel einer Seite                     |
| `2`   | 22 px | `h2` | Ein Abschnitt einer Seite                         |
| `3`   | 20 px | `h3` | Ein Block in einem Abschnitt, ein großes Ergebnis |
| `4`   | 18 px | `h4` | Ein Drawer, ein kleines Ergebnis                  |
| `5`   | 16 px | `h5` | Ein Modal, eine Benachrichtigung                  |
| `6`   | 14 px | `h6` | Eine Karte                                        |

<!-- live: type-titles -->

```vue
<CTitle :level="2">Replication policies</CTitle>

<!-- The text font, for a heading that should not stand out -->
<CTitle :level="4" font="sans">Cluster health</CTitle>

<!-- A modal's title: looks like level 5, is an h2 -->
<CTitle :level="5" tag="h2">Pause replication?</CTitle>

<!-- A hero title: the display size, the tag still from the level -->
<CTitle :level="1" size="display">Good morning</CTitle>
```

`tag` setzt ein anderes Tag als das der Ebene, wenn die Gliederung der Seite es
verlangt (`h1`–`h6`, oder `span` für einen Titel, der keine Überschrift ist);
die Größe bleibt die der Ebene.

`font` ist `accent` (die Displayschrift, der Standard) oder `sans` (die
Textschrift). `size` nimmt eine beliebige Größe in Pixeln statt der Größe der
Ebene; heben Sie sie für einen Hero-Titel auf, wie die 32 und 36 px des
Begrüßungsbanners.

## Text

`CText` ist Text auf der Skala des Kits. Der Text der Oberfläche ist 13 px
groß, ebenso der einer Seite: Das Kit setzt `body` und `p` darauf. Die Größen
unten gelten für die Dichte „Mittel“; „Kompakt“ macht jede ein Pixel kleiner,
„Großzügig“ ein Pixel größer, und keine ist je kleiner als 10 px.

| Prop         | Größe | Verwendung                                                             |
| ------------ | ----- | ---------------------------------------------------------------------- |
| `size="lg"`  | 15 px | Ein Absatz zum Lesen: Hilfe, eine Beschreibung unter einem Seitentitel |
| `size="md"`  | 13 px | Der Text der Oberfläche: der Standard, nichts zu wählen                |
| `size="sm"`  | 12 px | Nebentext neben etwas: eine zweite Zeile, eine Bildunterschrift        |
| `size="xs"`  | 11 px | Metadaten, kein Satz: eine Uhrzeit, eine Anzahl, ein Hinweis           |
| `size="2xs"` | 10 px | In einem Tag oder einem Badge, an der Achse eines Diagramms            |
| `eyebrow`    | 10 px | Eine Beschriftung in Großbuchstaben über einem Block                   |
| `mono`       | —     | Eine ID, eine Version, Zahlen in einer Spalte                          |

Die Regel: `md`, außer es gibt einen Grund; eine Stufe kleiner ist Nebentext,
zwei Stufen sind Metadaten; `2xs` nur in einer kleinen Form oder an einem
Diagramm; `lg` nur für einen Absatz.

Kleine Stufen unterscheidet man an der Farbe, nicht am Pixel. `tone="muted"`
färbt Nebensächliches grau, `tone="strong"` hellt auf, was hervorstechen muss,
`strong` setzt ein Wort fett. Kleinerer Text ist meist `muted`.

| Prop            | Farbe            | Verwendung                                        |
| --------------- | ---------------- | ------------------------------------------------- |
| `tone="strong"` | die hellste      | Ein Name, eine Zahl, die gesehen werden muss      |
| (Standard)      | die der Umgebung | Alles andere: übernimmt die Farbe seiner Umgebung |
| `tone="muted"`  | grau             | Metadaten, ein Hinweis, Nebensächliches           |

<!-- live: type-text -->

```vue
<CText tag="p" size="lg">Object lock keeps every version for 30 days.</CText>
<CText tone="strong">ceph-node-04</CText>
<CText size="xs" tone="muted">Updated 4 min ago</CText>
<CText eyebrow>Capacity by tier</CText>
<CText mono>req-7b4e2f9a-3c1d</CText>
```

`CText` ist ein `span`; `tag="p"` macht ihn zu einem Absatz, `tag="div"` zu
einem Block. Ein Absatz zum Lesen bleibt bei etwa 70 Zeichen pro Zeile: Die
Breite legt das Layout fest.

## Links

Ein Link ist ein `CButton`:

- `variant="link" color="primary"` ist ein Link in einem Satz, in der
  Linkfarbe.
- `variant="link"` ist eine unauffällige graue Aktion neben anderem Inhalt:
  „Details anzeigen“, „Alle anzeigen“.

Beide übernehmen die Größe des Textes, in dem sie stehen.

## Code

Eine ID oder eine Version im Text: `CText mono`. Ein Befehl oder eine Datei:
`CCodeBlock`. Eine Tastenkombination: `CKbd`.
