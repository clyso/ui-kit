# Icone

Un unico set di icone a linee: una griglia di 24 unità, un tratto di 1,5 con
estremità arrotondate, disegnate nel colore del testo circostante. Il set è
quello del design system; la pagina CIcon del playground mostra ogni icona con
il suo nome, e `COMPONENTS.md` elenca i nomi.

## Usare un’icona

```vue
<CIcon name="refresh" />

<CButton icon="refresh">Refresh</CButton>
```

Sono accettati solo i nomi del set. Un errore di battitura come `refesh`
viene trovato da TypeScript: l’editor lo segnala e la build fallisce, così
la pagina non mostra mai uno spazio vuoto al posto dell’icona.

**Dimensioni.** `sm` 14 nei pulsanti e nelle righe compatte, `md` 16 in linea
(il valore predefinito), `lg` 20 nelle righe delle tabelle e negli elenchi,
`xl` 24 da sola, e `2xl`, `3xl`, `4xl` (32, 40, 48) per l’icona del risultato
di una card, di una sezione o di una pagina. `inherit` rende l’icona grande
quanto il testo in cui si trova. Dentro un pulsante, la dimensione la sceglie
il pulsante.

**Colore.** Un’icona non ha un colore proprio; imposta `color` sul testo
circostante.

**Significato.** Accanto a un testo che dice la stessa cosa, un’icona è
decorazione ed è nascosta agli screen reader. Da sola, dalle un `aria-label`:

```vue
<CIcon name="warning" aria-label="Warning" />
```

In un pulsante o in una riga di menu l’icona sta prima del testo: la
proprietà `icon` la mette lì, e nessuna la mette dopo.

## Quando l’icona che ti serve non è nel set

Non devi aspettare nessuno. Aggiungi l’icona alla tua applicazione, usala e
vai avanti.

**1. Disegnala, o prendila da [Lucide](https://lucide.dev).** Lucide è
disegnato sulla stessa griglia con le stesse estremità arrotondate, quindi le
sue icone stanno bene accanto alle nostre. La sua licenza (ISC) chiede solo di
mantenere l’avviso, quindi lascia un commento con la fonte.

Cosa fa sì che un’icona si adatti al set:

- una griglia 24 × 24;
- linee, non riempimenti; una piccola parte piena si disegna con
  `fill="currentColor"`;
- nessun attributo `stroke`, `stroke-width` o di colore: li imposta `CIcon`;
- solo `<path>`, `<circle>`, `<rect>`, `<ellipse>`, `<line>`, `<polyline>`.

**2. Registrala una sola volta, all’avvio.** Tieni tutte le icone proprie
dell’applicazione in un solo file:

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

Da quel momento `<CIcon name="gauge">` e `<CButton icon="gauge">` funzionano e
il controllo dei tipi le verifica come qualsiasi icona del set.

**3. Quando una seconda applicazione vuole la stessa icona**, il suo posto è
nel design system. Chiedi al designer di aggiungerla al set; quando è nel kit,
eliminala dalle applicazioni. Se mantiene lo stesso nome, non cambia
nient’altro.

Le icone che hanno senso solo in un prodotto, come `crush-osd` o `crush-rack`
dell’albero CRUSH, restano in quel prodotto per sempre.

## Sostituire un’icona del set

`registerIcons` sostituisce anche un’icona del set per la tua applicazione.
Usalo per una correzione rapida mentre il design system si aggiorna, non come
modo per ridisegnare il set.

## Per i maintainer: aggiornare il set

Il set è `src/icons/icons.svg`, copiato da `assets/icons.svg` del design
system. Per aggiungere nuove icone:

1. Sostituisci gli elementi `<symbol>` con quelli del design system.
2. Esegui `yarn icons:generate`. Riscrive `src/icons/icons.ts`, che `CIcon`
   legge, e `yarn lint` fallisce finché non lo fai.
3. Esegui `yarn docs:components`, così `COMPONENTS.md` elenca i nuovi nomi.

Un’icona sbagliata si corregge nel design system, non qui.
