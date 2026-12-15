# Icons

Ein einziges Linien-Icon-Set: ein Raster von 24 Einheiten, eine Strichstärke
von 1,5 mit runden Enden, gezeichnet in der Farbe des umgebenden Textes. Das Set
gehört dem Designsystem; die CIcon-Seite des Playgrounds zeigt jedes Icon mit
seinem Namen, und `COMPONENTS.md` listet die Namen.

## Ein Icon verwenden

```vue
<CIcon name="refresh" />

<CButton icon="refresh">Refresh</CButton>
```

Nur Namen aus dem Satz werden angenommen. Einen Tippfehler wie `refesh`
findet TypeScript: Der Editor markiert ihn und der Build schlägt fehl, so
steht auf der Seite nie eine leere Stelle, wo das Symbol sein sollte.

**Größen.** `sm` 14 in Schaltflächen und dichten Zeilen, `md` 16 im Text (der
Standard), `lg` 20 in Tabellenzeilen und Listen, `xl` 24 frei stehend, und
`2xl`, `3xl`, `4xl` (32, 40, 48) für das Ergebnis-Icon einer Karte, eines
Abschnitts oder einer Seite. `inherit` macht das Icon so groß wie den Text, in
dem es steht. In einer Schaltfläche wählt die Schaltfläche die Größe.

**Farbe.** Ein Icon hat keine eigene Farbe; setzen Sie `color` auf den
umgebenden Text.

**Bedeutung.** Neben einem Text, der dasselbe sagt, ist ein Icon Dekoration und
für Screenreader ausgeblendet. Allein stehend braucht es ein `aria-label`:

```vue
<CIcon name="warning" aria-label="Warning" />
```

In einer Schaltfläche oder einer Menüzeile steht das Symbol vor dem Text:
Die Eigenschaft `icon` setzt es dorthin, und keine setzt es dahinter.

## Wenn das benötigte Icon nicht im Set ist

Sie müssen auf niemanden warten. Fügen Sie das Icon Ihrer Anwendung hinzu,
verwenden Sie es und machen Sie weiter.

**1. Zeichnen Sie es, oder nehmen Sie es von [Lucide](https://lucide.dev).**
Lucide ist auf demselben Raster mit denselben runden Enden gezeichnet, daher
passen seine Icons gut neben unsere. Seine Lizenz (ISC) verlangt nur, dass Sie
den Lizenzhinweis beibehalten; hinterlassen Sie daher einen Kommentar mit der Quelle.

Was ein Icon passend zum Set macht:

- ein Raster von 24 × 24;
- Linien, keine Flächen; ein kleiner gefüllter Teil wird mit
  `fill="currentColor"` gezeichnet;
- keine Attribute `stroke`, `stroke-width` oder Farbe: Diese setzt `CIcon`;
- nur `<path>`, `<circle>`, `<rect>`, `<ellipse>`, `<line>`, `<polyline>`.

**2. Registrieren Sie es einmal, beim Start.** Halten Sie alle eigenen Icons
der Anwendung in einer Datei:

```ts
// src/icons.ts
import { registerIcons } from '@clyso/ui-kit';

declare module '@clyso/ui-kit' {
  interface IconRegistry {
    'crush-osd': true;
    gauge: true;
  }
}

registerIcons({
  'crush-osd': '<path d="M6 3h12v18H6z" /><path d="M9 17h6" />',
  // Lucide `gauge` (ISC)
  gauge: '<path d="m12 14 4-4" /><path d="M3.34 19a10 10 0 1 1 17.32 0" />',
});
```

```ts
// main.ts
import './icons';
```

Von da an funktionieren `<CIcon name="gauge">` und `<CButton icon="gauge">`
und werden wie jedes Icon des Sets typgeprüft.

**3. Wenn eine zweite Anwendung dasselbe Icon braucht**, gehört es ins
Designsystem. Bitten Sie den Designer, es dem Set hinzuzufügen; sobald es im
Kit ist, löschen Sie es aus den Anwendungen. Behält es denselben Namen, ändert
sich sonst nichts.

Icons, die nur in einem Produkt sinnvoll sind, wie `crush-osd` oder
`crush-rack` des CRUSH-Baums, bleiben dauerhaft in diesem Produkt.

## Ein Icon des Sets ersetzen

`registerIcons` ersetzt auch ein Icon des Sets für Ihre Anwendung. Nutzen Sie
das für eine schnelle Korrektur, bis das Designsystem nachzieht, nicht, um das
Set umzugestalten.

## Für Maintainer: das Set aktualisieren

Das Set ist `src/icons/icons.svg`, kopiert aus `assets/icons.svg` des
Designsystems. So übernehmen Sie neue Icons:

1. Ersetzen Sie die `<symbol>`-Elemente durch die des Designsystems.
2. Führen Sie `yarn icons:generate` aus. Es schreibt `src/icons/icons.ts` neu,
   das `CIcon` liest, und `yarn lint` schlägt fehl, bis Sie das tun.
3. Führen Sie `yarn docs:components` aus, damit `COMPONENTS.md` die neuen
   Namen listet.

Ein falsches Icon wird im Designsystem korrigiert, nicht hier.
