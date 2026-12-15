# Tipografia

Ogni titolo e ogni testo di un’app prende il suo aspetto dalla scala
tipografica del kit, attraverso due componenti: `CTitle` per i titoli e
`CText` per il testo. Non impostare a mano una dimensione, un font o un colore
del testo: prendi il passo della scala più vicino, così tutta l’app risulta
uniforme.

## Titoli

`CTitle` ha sei livelli. `level` sceglie la dimensione ed è anche il tag, quindi
la struttura della pagina lo segue.

| Livello | Dimensione | Tag  | Usalo per                                         |
| ------- | ---------- | ---- | ------------------------------------------------- |
| `1`     | 26 px      | `h1` | L’unico titolo di una pagina                      |
| `2`     | 22 px      | `h2` | Una sezione di una pagina                         |
| `3`     | 20 px      | `h3` | Un blocco dentro una sezione, un risultato grande |
| `4`     | 18 px      | `h4` | Un drawer, un risultato piccolo                   |
| `5`     | 16 px      | `h5` | Una finestra modale, una notifica                 |
| `6`     | 14 px      | `h6` | Una card                                          |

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

`tag` imposta un tag diverso da quello del livello quando la struttura della
pagina lo richiede (`h1`–`h6`, o `span` per un titolo che non è un’intestazione);
la dimensione resta quella del livello.

`font` è `accent` (il font display, il valore predefinito) o `sans` (il font
del testo). `size` accetta qualsiasi dimensione in pixel al posto di quella del
livello; riservala a un titolo hero, come i 32 e 36 px del banner di saluto.

## Testo

`CText` è testo sulla scala del kit. Il testo dell’interfaccia è di 13 px, e
così quello di una pagina: il kit imposta `body` e `p` a questa dimensione. Le
dimensioni qui sotto sono quelle della densità Media; Compatta le riduce di un pixel
ciascuna, Ampia le aumenta di un pixel, e nessuna scende mai sotto i
10 px.

| Prop         | Dimensione | Usalo per                                                                       |
| ------------ | ---------- | ------------------------------------------------------------------------------- |
| `size="lg"`  | 15 px      | Un paragrafo da leggere: un aiuto, una descrizione sotto il titolo della pagina |
| `size="md"`  | 13 px      | Il testo dell’interfaccia: il valore predefinito, niente da scegliere           |
| `size="sm"`  | 12 px      | Testo secondario accanto a qualcosa: una seconda riga, una didascalia           |
| `size="xs"`  | 11 px      | Metadati, non una frase: un’ora, un conteggio, un suggerimento                  |
| `size="2xs"` | 10 px      | Dentro un tag o un badge, sull’asse di un grafico                               |
| `eyebrow`    | 10 px      | Un’etichetta in maiuscolo sopra un blocco                                       |
| `mono`       | —          | Un id, una versione, numeri in una colonna                                      |

La regola: `md`, salvo un motivo preciso; un passo sotto è secondario, due sono
metadati; `2xs` solo in una forma piccola o in un grafico; `lg` solo per un
paragrafo.

I passi piccoli si distinguono per il colore, non per il pixel. `tone="muted"`
rende grigio ciò che è secondario, `tone="strong"` schiarisce ciò che deve
risaltare, `strong` mette una parola in grassetto. Il testo più piccolo di
solito è `muted`.

| Prop            | Colore              | Usalo per                                                  |
| --------------- | ------------------- | ---------------------------------------------------------- |
| `tone="strong"` | il più luminoso     | Un nome, un numero che deve essere visto                   |
| (predefinito)   | quello del contesto | Tutto il resto: prende il colore del punto in cui si trova |
| `tone="muted"`  | grigio              | Metadati, un suggerimento, ciò che è secondario            |

<!-- live: type-text -->

```vue
<CText tag="p" size="lg">Object lock keeps every version for 30 days.</CText>
<CText tone="strong">ceph-node-04</CText>
<CText size="xs" tone="muted">Updated 4 min ago</CText>
<CText eyebrow>Capacity by tier</CText>
<CText mono>req-7b4e2f9a-3c1d</CText>
```

`CText` è uno `span`; `tag="p"` lo rende un paragrafo, `tag="div"` un blocco.
Un paragrafo da leggere resta intorno ai 70 caratteri per riga: la larghezza la
stabilisce il layout.

## Link

Un link è un `CButton`:

- `variant="link" color="primary"` è un link in una frase, nel colore dei link.
- `variant="link"` è un’azione grigia e discreta accanto ad altri contenuti:
  “Mostra dettagli”, “Visualizza tutto”.

Entrambi prendono la dimensione del testo in cui si trovano.

## Codice

Un id o una versione in linea: `CText mono`. Un comando o un file:
`CCodeBlock`. Una scorciatoia da tastiera: `CKbd`.
