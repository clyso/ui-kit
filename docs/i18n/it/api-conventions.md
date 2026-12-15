# Convenzioni dell’API

Un concetto ha lo stesso nome in ogni componente. Se scrivi un tuo componente
sopra il kit, usa gli stessi nomi.

## Prop

| Concetto                                                                                                      | Nome                                                                        |
| ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Aperto o chiuso                                                                                               | `show`, `v-model:show`                                                      |
| Attesa prima di mostrarsi, prima di nascondersi                                                               | `showDelay`, `hideDelay`                                                    |
| A che punto è, da 0 a 100                                                                                     | `percentage`                                                                |
| Un colore secondo il suo significato: `neutral`, `primary`, `info`, `success`, `warning`, `error`             | `color`                                                                     |
| L’aspetto di un pulsante: `solid`, `outline`, `soft`, `ghost`, `link`                                         | `variant`                                                                   |
| Lo stato di un processo: un passaggio, un file                                                                | `status`                                                                    |
| Di che tipo è, compreso il tipo HTML di un pulsante o di un campo                                             | `type`                                                                      |
| L’enfasi del testo: `default`, `strong`, `muted` (`CText`)                                                    | `tone`                                                                      |
| Testo mostrato sullo schermo                                                                                  | `label`                                                                     |
| Un nome letto solo da uno screen reader                                                                       | `aria-label`                                                                |
| Un testo predefinito mostrato sullo schermo                                                                   | `…Text`: `emptyText`, `confirmText`                                         |
| Un nome predefinito letto solo da uno screen reader                                                           | `…Label`: `closeLabel`, `clearLabel`                                        |
| Quello che mostra un elenco: pagine, schede, passaggi, link                                                   | `items`                                                                     |
| Quello che offre un selettore                                                                                 | `options`                                                                   |
| Record: righe, nodi, rilevazioni                                                                              | `data`                                                                      |
| Le serie di un grafico: le linee di un grafico a linee; i nomi dei valori di un grafico a barre raggruppate   | `series`                                                                    |
| L’ora di ogni rilevazione, in ms, per un asse temporale                                                       | `timestamps`                                                                |
| Il periodo su cui è ingrandito un asse temporale, `[from, to]`                                                | `v-model:zoom`                                                              |
| Grafici che condividono un solo cursore: lo stesso nome su ognuno                                             | `group`                                                                     |
| Il valore corrente                                                                                            | `v-model`                                                                   |
| L’elemento scelto di un elenco                                                                                | `v-model:selectedKey`                                                       |
| Righe spuntate con una casella di controllo                                                                   | `checkable`, `v-model:checkedKeys`; in una tabella `v-model:checkedRowKeys` |
| Una casella che vale solo per la sua riga: una cartella spuntata da sola, il suo contenuto lasciato com’è     | `checkStrictly`                                                             |
| Righe aperte                                                                                                  | `v-model:expandedKeys`; in una tabella `v-model:expandedRowKeys`            |
| Elementi rimessi in ordine trascinandoli (Element, Naive, Ant `draggable`)                                    | `draggable`                                                                 |
| Solo le righe visibili disegnate, per migliaia di righe                                                       | `virtualScroll`                                                             |
| Digitare nasconde ciò che non corrisponde                                                                     | `filterable`                                                                |
| Digitare trova senza nascondere (l’output di un terminale)                                                    | `searchable`                                                                |
| Il testo digitato                                                                                             | `v-model:search`                                                            |
| Una tua logica di corrispondenza                                                                              | `filterMethod`                                                              |
| Il controllo di un filtro mostrato; la categoria scelta                                                       | `showFilter`; `v-model:filter`                                              |
| Il testo di uno stato vuoto; di un filtro senza risultati                                                     | `emptyText`; `noMatchText`, `noMatchDescription`                            |
| Una riga sotto un titolo                                                                                      | `description`                                                               |
| Una piccola riga in fondo                                                                                     | `note`                                                                      |
| La direzione degli elementi: `horizontal`, `vertical` (gli elementi di uno stack, i pannelli di uno splitter) | `direction`                                                                 |
| La dimensione di un pannello, in pixel o in percentuale; i suoi limiti                                        | `v-model:size`; `min`, `max`                                                |
| Un pannello che si chiude del tutto e si riapre                                                               | `collapsible`                                                               |
| L’elemento HTML generato                                                                                      | `tag`                                                                       |
| Quante righe si vedono prima che il testo venga troncato                                                      | `lineClamp`                                                                 |
| La chiave di un elemento                                                                                      | `Key`: una stringa o un numero                                              |

Cinque nomi hanno ciascuno un solo significato, ma non quello che hanno
altrove:

- `size` è la dimensione del componente sulla scala (`sm`, `md`, `lg`), tranne
  la `size` di un file in `CUploadItem`, che è in byte, come `File.size`.
- `danger` su `CModal`, `CDialog` e `CPopconfirm` è un comportamento (una
  finestra di dialogo di avviso, con il focus su Annulla), non un colore; un pulsante
  distruttivo è `solid` o `outline` con `color="error"` (su `soft` e `ghost`,
  `error` è il colore di un errore: un Riprova in un avviso di errore).
- `title` è il testo di un titolo: di un passaggio, di un’ancora, di una
  card, di una finestra di dialogo. Il testo di un elemento di elenco è
  `label`.
- `steps` su `CProgress` è un numero, i segmenti in cui è divisa la sua barra
  (`Progress` di Ant); un elenco di passaggi è `items`.
- `group` su `CLineChart` è una stringa, il nome dei grafici che condividono
  un solo cursore; un gruppo di elementi è `{ key, label, children }`.

## Campi degli elementi

Un gruppo è `{ key, label, children }`; un elemento ha `key` e `label`, un
passaggio e un’ancora `title`. Il testo alla fine di una riga di un albero è
`suffix`.

## Eventi

`update:<model>` per ogni `v-model`, `select` quando si sceglie un elemento,
`clear`, `remove`, `confirm` e `cancel`, `load-more` quando la fine di un
elenco è vicina (un log che carica righe più vecchie emette `load-older`: le
aggiunge in alto). Una barra trascinata tra due pannelli emette
`resize-start`, `resize` e `resize-end`, un pannello chiuso o riaperto
`collapse` (Element Plus `Splitter`).

## Slot

| Posizione                                                                                   | Nome                  |
| ------------------------------------------------------------------------------------------- | --------------------- |
| La parte alta di un blocco, la parte bassa di un blocco                                     | `#header`, `#footer`  |
| I pulsanti di un blocco, nel suo testo (un avviso, un risultato, un’intestazione di pagina) | `#actions`            |
| La fine della riga di un titolo                                                             | `#extra`              |
| Prima e dopo il valore in un campo; alla fine di una riga                                   | `#prefix`, `#suffix`  |
| Un titolo o un’etichetta con markup                                                         | `#title`, `#label`    |
| Il contenuto di un overlay con markup                                                       | `#content`            |
| Uno stato vuoto, uno senza risultati                                                        | `#empty`, `#no-match` |
