# Conventions d’API

Une même idée porte le même nom dans tous les composants. Si vous écrivez vos
propres composants par-dessus le kit, reprenez ces noms.

## Props

| Idée                                                                                                       | Nom                                                                            |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Ouvert ou fermé                                                                                            | `show`, `v-model:show`                                                         |
| Délai avant l’affichage, délai avant le masquage                                                           | `showDelay`, `hideDelay`                                                       |
| Avancement, de 0 à 100                                                                                     | `percentage`                                                                   |
| Une couleur selon son sens : `neutral`, `primary`, `info`, `success`, `warning`, `error`                   | `color`                                                                        |
| L’apparence d’un bouton : `solid`, `outline`, `soft`, `ghost`, `link`                                      | `variant`                                                                      |
| L’état d’un processus : une étape, un fichier                                                              | `status`                                                                       |
| Le genre d’élément, y compris le type HTML d’un bouton ou d’un champ                                       | `type`                                                                         |
| L’emphase d’un texte : `default`, `strong`, `muted` (`CText`)                                              | `tone`                                                                         |
| Un texte affiché à l’écran                                                                                 | `label`                                                                        |
| Un nom que seul le lecteur d’écran annonce                                                                 | `aria-label`                                                                   |
| Un texte intégré affiché à l’écran                                                                         | `…Text` : `emptyText`, `confirmText`                                           |
| Un nom intégré que seul le lecteur d’écran annonce                                                         | `…Label` : `closeLabel`, `clearLabel`                                          |
| Ce qu’affiche une liste : pages, onglets, étapes, liens                                                    | `items`                                                                        |
| Les choix proposés par un sélecteur                                                                        | `options`                                                                      |
| Les éléments : lignes, nœuds, mesures                                                                      | `data`                                                                         |
| Les séries d’un graphique : les courbes d’un graphique en courbes, les noms des valeurs de barres groupées | `series`                                                                       |
| L’horodatage de chaque mesure, en ms, pour un axe temporel                                                 | `timestamps`                                                                   |
| La période zoomée sur un axe temporel, `[from, to]`                                                        | `v-model:zoom`                                                                 |
| Des graphiques qui partagent un même curseur : le même nom sur chacun                                      | `group`                                                                        |
| La valeur courante                                                                                         | `v-model`                                                                      |
| L’élément choisi dans une liste                                                                            | `v-model:selectedKey`                                                          |
| Les lignes cochées                                                                                         | `checkable`, `v-model:checkedKeys` ; pour un tableau, `v-model:checkedRowKeys` |
| Une case qui ne concerne que sa ligne : un dossier coché seul, sans toucher à son contenu                  | `checkStrictly`                                                                |
| Les lignes développées                                                                                     | `v-model:expandedKeys` ; pour un tableau, `v-model:expandedRowKeys`            |
| Des éléments que l’on réordonne en les faisant glisser (`draggable` dans Element, Naive et Ant)            | `draggable`                                                                    |
| Seules les lignes visibles sont dessinées, quand il y en a des milliers                                    | `virtualScroll`                                                                |
| La saisie masque ce qui ne correspond pas                                                                  | `filterable`                                                                   |
| La saisie trouve sans rien masquer (la sortie d’un terminal)                                               | `searchable`                                                                   |
| Le texte saisi                                                                                             | `v-model:search`                                                               |
| Votre propre logique de correspondance                                                                     | `filterMethod`                                                                 |
| Afficher le contrôle d’un filtre ; la catégorie choisie                                                    | `showFilter` ; `v-model:filter`                                                |
| Le texte d’un état vide ; celui d’un filtre sans résultat                                                  | `emptyText` ; `noMatchText`, `noMatchDescription`                              |
| Une ligne sous un titre                                                                                    | `description`                                                                  |
| Une petite ligne en bas                                                                                    | `note`                                                                         |
| Le sens des éléments, `horizontal` ou `vertical` (les éléments d’une pile, les panneaux d’un splitter)     | `direction`                                                                    |
| La taille d’un panneau, en pixels ou en pourcentage ; ses bornes                                           | `v-model:size` ; `min`, `max`                                                  |
| Un panneau qui se réduit complètement et se rouvre                                                         | `collapsible`                                                                  |
| L’élément HTML rendu                                                                                       | `tag`                                                                          |
| Le nombre de lignes affichées avant que le texte soit coupé                                                | `lineClamp`                                                                    |
| La clé d’un élément                                                                                        | `Key` : une chaîne ou un nombre                                                |

Cinq noms ont chacun un sens unique, mais différent de celui qu’ils ont
ailleurs :

- `size` désigne la taille du composant sur l’échelle (`sm`, `md`, `lg`), sauf
  dans `CUploadItem`, où le `size` d’un fichier est exprimé en octets, comme
  `File.size`.
- `danger` sur `CModal`, `CDialog` et `CPopconfirm` décrit un comportement (une
  boîte de dialogue d’alerte, avec le focus sur Annuler), pas une couleur. Un
  bouton destructif est `solid` ou `outline` avec `color="error"` (sur `soft` et
  `ghost`, `error` est la couleur d’un échec, par exemple un bouton Réessayer
  dans une alerte d’erreur).
- `title` est le texte d’un titre : celui d’une étape, d’une ancre, d’une
  carte, d’une boîte de dialogue. Le texte d’un élément de liste s’appelle
  `label`.
- `steps` sur `CProgress` est un nombre : celui des segments qui découpent sa
  barre (comme le `Progress` d’Ant). Une liste d’étapes s’appelle `items`.
- `group` sur `CLineChart` est une chaîne : le nom commun aux graphiques qui
  partagent un même curseur. Un groupe d’éléments s’écrit
  `{ key, label, children }`.

## Champs des éléments

Un groupe s’écrit `{ key, label, children }` ; un élément a une `key` et un
`label`, une étape et une ancre ont un `title`. Le texte affiché en fin de
ligne dans un arbre s’appelle `suffix`.

## Événements

`update:<model>` pour chaque `v-model`, `select` quand un élément est choisi,
`clear`, `remove`, `confirm` et `cancel`, et `load-more` quand on approche de
la fin d’une liste (un journal qui charge des lignes plus anciennes émet
`load-older`, car il les ajoute en haut). La barre que l’on fait glisser entre
deux panneaux émet `resize-start`, `resize` et `resize-end`, et un panneau qui
se réduit ou se rouvre émet `collapse` (comme le `Splitter` d’Element Plus).

## Slots

| Emplacement                                                                         | Nom                   |
| ----------------------------------------------------------------------------------- | --------------------- |
| Le haut d’un bloc, le bas d’un bloc                                                 | `#header`, `#footer`  |
| Les boutons d’un bloc, dans son texte (une alerte, un résultat, un en-tête de page) | `#actions`            |
| La fin de la ligne d’un titre                                                       | `#extra`              |
| Avant et après la valeur dans un champ ; en fin de ligne                            | `#prefix`, `#suffix`  |
| Un titre ou un label avec du balisage                                               | `#title`, `#label`    |
| Le contenu d’un overlay avec du balisage                                            | `#content`            |
| Un état vide, un filtre sans résultat                                               | `#empty`, `#no-match` |
