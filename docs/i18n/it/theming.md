# Temi e densità

Tre temi: `light`, `dark` e `hc` (contrasto elevato). Tre densità:
`compact`, `cozy` e `comfortable`. Nessuno dei due è una prop dei componenti.
Entrambi sono attributi su un antenato, quindi un componente legge le variabili
CSS che ne risultano e non sa mai quale tema è attivo.

## Cambiarli da qualsiasi punto

```ts
import { useDensity, useTheme } from '@clyso/ui-kit';

const { theme, setTheme, resetTheme } = useTheme();
const { density, setDensity } = useDensity();

setTheme('dark'); // remembered for the next visit
resetTheme(); // forget the choice and follow the system again
setDensity('compact');
```

`theme` e `density` sono di sola lettura. Scriverci salterebbe la scelta
salvata e andrebbe contro un provider con ambito limitato, quindi usa i setter.

## Nessun lampo chiaro al caricamento

Il tema viene impostato all’avvio dell’app, quindi in una pagina con il sistema
in modalità scura, o con una scelta scura salvata, per un attimo si vede prima
il tema chiaro. `themeScript()` restituisce un piccolo script che imposta il
tema e la densità su `<html>` prima che l’app parta, come farà il kit: legge la
stessa scelta salvata e, se non c’è, segue il sistema. Mettilo all’inizio del
`<head>` della pagina; con Vite:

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

Prendilo dal pacchetto invece di copiarne il testo: resta allineato alle chiavi
in cui il kit salva la scelta e ai suoi temi. Una Content Security Policy che vieta gli
script inline richiede il suo hash o un nonce.

## Una parte della pagina in un altro tema

Un pannello scuro in una pagina chiara, o un widget inserito dove non puoi
toccare `<html>`:

```vue
<CConfigProvider theme="dark" target="self">
  <Panel />
</CConfigProvider>
```

## Cosa cambia la densità

I controlli `md` (pulsanti, campi di input) sono alti 30, 36 o 44 px in
`compact`, `cozy` e `comfortable`, e spaziature interne, righe delle tabelle e
testo si adeguano. Le dimensioni fisse, come `sm`, `lg` o `touch` di un
pulsante, restano uguali in ogni densità.

## Applicare lo stile al tuo markup

Leggi gli stessi token dei componenti, e il tuo markup segue ogni tema e ogni
densità senza alcuno sforzo:

```css
.my-panel {
  padding: var(--space-6);
  color: var(--fg-1);
  background: var(--card-bg);
  border: var(--bw-hair) solid var(--card-border);
  border-radius: var(--radius-md);
}
```

Non scrivere mai un colore o una dimensione letterale. Se un valore che ti
serve non ha un token, è una lacuna del design system: segnalala invece di
scrivere il valore a mano.

I token che userai più spesso:

| Cosa       | Token                                                                        |
| ---------- | ---------------------------------------------------------------------------- |
| Testo      | `--fg-1` (principale), `--fg-2` (corpo), `--fg-3` (attenuato)                |
| Sfondi     | `--bg` (pagina), `--card-bg`, `--bg-deep`                                    |
| Linee      | `--border`, `--card-border`, `--line`                                        |
| Stato      | `--success`, `--warning`, `--error`, `--info`, e `-ink`, `-tint` di ciascuno |
| Spaziatura | `--space-1` … `--space-12` (passi di 4 px)                                   |
| Densità    | `--d-input-h`, `--d-text-base`, `--d-cell-py`, `--d-cell-px`                 |
| Caratteri  | `--font-sans`, `--font-mono`, `--fs-xs` … `--fs-h1`                          |

L’elenco completo è in `src/tokens/colors_and_type.css`, copiato dal design
system.

## Il font dei titoli

I titoli (`CTitle`, `--font-display`) sono composti in NeueMachina (PP Neue
Machina, di Pangram Pangram), un font a pagamento: il kit lo nomina ma non
include il file. Un’app con la licenza mette il woff2 tra i propri asset e lo
dichiara una sola volta, con il nome che il kit richiede:

```css
@font-face {
  font-family: 'NeueMachina';
  font-weight: 400 700;
  font-display: swap;
  src: url('./fonts/NeueMachina.woff2') format('woff2');
}
```

Senza di esso, i titoli sono in Noto Sans, incluso nel kit.

## Cosa imposta il foglio di stile sulla pagina

`@clyso/ui-kit/styles` contiene la base del design system oltre ai componenti,
e agisce anche al di fuori di essi:

| Cosa                                                                                | Su                                      |                                                                                                                         |
| ----------------------------------------------------------------------------------- | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Il font, la sua dimensione e l’interlinea, il colore del testo, lo sfondo           | `html`, `body`                          | il testo e la pagina del design system                                                                                  |
| `box-sizing: border-box`; nessun margine attorno alla pagina                        | ogni elemento; `body`                   | la dimensione di un riquadro include padding e bordo; una parte che ha bisogno di `content-box` lo imposta su se stessa |
| Il font display, il peso e il margine; il font del testo e il margine               | `h1`–`h5`; `p`; `code`, `kbd`, `pre`    |                                                                                                                         |
| Il colore dei link, senza sottolineatura                                            | `a`                                     |                                                                                                                         |
| Una barra di scorrimento sottile nei colori del tema                                | ogni elemento                           | quella di sistema è larga 17 px su Windows                                                                              |
| Animazioni e transizioni ridotte a un istante, con `prefers-reduced-motion: reduce` | ogni elemento, compresi quelli dell’app | il design system lo richiede a ogni prodotto                                                                            |
| Variabili senza prefisso: `--primary`, `--bg`, `--fg-1`, `--space-4`…               | `:root`                                 | i nomi propri del design system                                                                                         |

Una regola propria dell’app con più specificità ha la meglio su tutte: `.article a { … }` su `a`. Un
movimento che deve continuare anche per chi chiede di ridurlo, come quello di
uno spinner, imposta la sua durata con `!important` in un proprio blocco
`prefers-reduced-motion`, come fa `CSpinner`. Con questa regola nessuna
transizione viene eseguita, quindi non scatta nessun `transitionend`: il codice
dell’app che ne aspetta uno deve proseguire anche quando la `transition-duration`
dell’elemento è `0s`, come fa `<Transition>` di Vue; un `animationend` arriva
comunque. Una variabile dell’app con lo stesso nome di una del design system
va rinominata.
