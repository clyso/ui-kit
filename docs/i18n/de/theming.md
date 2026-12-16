# Designs und Dichte

Drei Designs: `light` (Hell), `dark` (Dunkel) und `hc` (Hoher Kontrast). Drei
Dichten: `compact` (Kompakt), `cozy` (Mittel) und `comfortable` (Großzügig). Keines von beiden ist eine Prop einer
Komponente. Beide sind Attribute an einem Vorfahren: Eine Komponente liest die
daraus folgenden CSS-Variablen und weiß nie, welches Design aktiv ist.

## Von überall aus ändern

```ts
import { useDensity, useTheme } from '@clyso/ui-kit';

const { theme, setTheme, resetTheme } = useTheme();
const { density, setDensity } = useDensity();

setTheme('dark'); // remembered for the next visit
resetTheme(); // forget the choice and follow the system again
setDensity('compact');
```

`theme` und `density` sind schreibgeschützt. Ein Schreiben darauf würde die
gespeicherte Wahl übergehen und einem auf einen Teil der Seite begrenzten
Provider in die Quere kommen, also verwenden Sie die Setter.

## Kein heller Blitz beim Laden

Das Design wird beim Start der App gesetzt. Auf einer Seite mit dunklem System
oder einer gespeicherten dunklen Wahl erscheint daher zuerst kurz das helle
Design. `themeScript()` gibt ein kleines Skript zurück, das Design und Dichte
auf `<html>` setzt, bevor die App läuft, genau so, wie das Kit es tun wird: Es
liest dieselbe gespeicherte Wahl und folgt ohne sie dem System. Setzen Sie es
an den Anfang des `<head>` der Seite; mit Vite:

```ts
// vite.config.ts
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import { themeScript } from '@clyso/ui-kit/theme-script';

export default defineConfig({
  plugins: [
    vue(),
    {
      name: 'theme-script',
      transformIndexHtml: () => [
        { tag: 'script', children: themeScript(), injectTo: 'head-prepend' },
      ],
    },
  ],
});
```

Übernehmen Sie es aus dem Paket, statt seinen Text zu kopieren: So bleibt es
mit den Speicherschlüsseln und Designs des Kits im Einklang. Eine Content
Security Policy, die Inline-Skripte verbietet, braucht seinen Hash oder eine
Nonce.

## Ein Teil der Seite in einem anderen Design

Ein dunkles Panel auf einer hellen Seite oder ein eingebettetes Widget, wo Sie
`<html>` nicht anfassen dürfen:

```vue
<CConfigProvider theme="dark" target="self">
  <Panel />
</CConfigProvider>
```

## Was die Dichte ändert

`md`-Steuerelemente (Schaltflächen, Eingabefelder) sind in `compact`, `cozy` und
`comfortable` 30, 36 oder 44 px hoch, und Innenabstände, Tabellenzeilen und
Text folgen. Die festen Größen, etwa `sm`, `lg` oder `touch` einer Schaltfläche,
bleiben in jeder Dichte gleich.

## Eigenes Markup gestalten

Lesen Sie dieselben Tokens wie die Komponenten, dann folgt Ihr Markup ohne
weiteres Zutun jedem Design und jeder Dichte:

```css
.my-panel {
  padding: var(--space-6);
  color: var(--fg-1);
  background: var(--card-bg);
  border: var(--bw-hair) solid var(--card-border);
  border-radius: var(--radius-md);
}
```

Schreiben Sie nie eine feste Farbe oder Größe. Hat ein benötigter Wert kein
Token, ist das eine Lücke im Designsystem: Melden Sie sie, statt den Wert fest
einzutragen.

Die Tokens, die Sie am häufigsten brauchen:

| Was          | Tokens                                                                         |
| ------------ | ------------------------------------------------------------------------------ |
| Text         | `--fg-1` (primär), `--fg-2` (Fließtext), `--fg-3` (gedämpft)                   |
| Hintergründe | `--bg` (Seite), `--card-bg`, `--bg-deep`                                       |
| Linien       | `--border`, `--card-border`, `--line`                                          |
| Status       | `--success`, `--warning`, `--error`, `--info` sowie jeweils `-ink` und `-tint` |
| Abstände     | `--space-1` … `--space-12` (Schritte von 4 px)                                 |
| Dichte       | `--d-input-h`, `--d-text-base`, `--d-cell-py`, `--d-cell-px`                   |
| Schrift      | `--font-sans`, `--font-mono`, `--fs-xs` … `--fs-h1`                            |

Die vollständige Liste steht in `src/tokens/colors_and_type.css`, kopiert aus
dem Designsystem.

## Die Überschriftenschrift

Überschriften (`CTitle`, `--font-display`) sind in NeueMachina (PP Neue
Machina, von Pangram Pangram) gesetzt, einer kostenpflichtigen Schrift: Das Kit
nennt sie, liefert die Datei aber nicht mit. Eine App mit Lizenz legt die
woff2-Datei zu ihren eigenen Assets und deklariert sie einmal, unter dem Namen,
den das Kit erwartet:

```css
@font-face {
  font-family: 'NeueMachina';
  font-weight: 400 700;
  font-display: swap;
  src: url('./fonts/NeueMachina.woff2') format('woff2');
}
```

Ohne sie stehen Überschriften in Noto Sans, das das Kit mitliefert.

## Was das Stylesheet auf der Seite setzt

`@clyso/ui-kit/styles` enthält neben den Komponenten auch die Basis des
Designsystems und wirkt über sie hinaus:

| Was                                                                                             | Auf                                  |                                                                                                                         |
| ----------------------------------------------------------------------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Die Schrift, ihre Größe und Zeilenhöhe, die Textfarbe, der Hintergrund                          | `html`, `body`                       | Text und Seite des Designsystems                                                                                        |
| `box-sizing: border-box`; kein Rand um die Seite                                                | jedes Element; `body`                | die Größe einer Box schließt Innenabstand und Rahmen ein; ein Teil, der `content-box` braucht, setzt es bei sich selbst |
| Die Displayschrift, Schriftstärke und Außenabstand; die Textschrift und Außenabstand            | `h1`–`h5`; `p`; `code`, `kbd`, `pre` |                                                                                                                         |
| Die Linkfarbe, keine Unterstreichung                                                            | `a`                                  |                                                                                                                         |
| Eine schmale Scrollleiste in den Farben des Designs                                             | jedes Element                        | die des Systems ist unter Windows 17 px breit                                                                           |
| Animationen und Übergänge auf einen Augenblick verkürzt, unter `prefers-reduced-motion: reduce` | jedes Element, auch die der App      | das Designsystem verlangt es von jedem Produkt                                                                          |
| Variablen ohne Präfix: `--primary`, `--bg`, `--fg-1`, `--space-4`…                              | `:root`                              | die eigenen Namen des Designsystems                                                                                     |

Eine eigene Regel der App mit höherer Spezifität gewinnt gegen alle davon:
`.article a { … }` gegen `a`. Eine Bewegung, die auch für diejenigen
weiterlaufen muss, die weniger Bewegung wünschen, wie die eines Spinners, setzt
ihre Dauer mit `!important` in einem eigenen `prefers-reduced-motion`-Block, so
wie `CSpinner`. Unter der Regel läuft kein Übergang, also wird kein
`transitionend` ausgelöst: Code der App, der auf eines wartet, läuft auch dort
weiter, wo die `transition-duration` des Elements `0s` ist, wie es
`<Transition>` von Vue tut; ein `animationend` kommt weiterhin. Eine Variable
der App, die wie eine des Designsystems heißt, bekommt einen anderen Namen.
