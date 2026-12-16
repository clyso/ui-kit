# Journal des modifications

## 2.0.0-alpha.2

`2026-12-16`

### Changements incompatibles

- Suppression de `CHART_LABELS`, `changesInEnglish`, `foldInEnglish` et `shortcutsInEnglish` ; utilisez `en` et `extendLocale`.

### Nouveautés

- Dix nouvelles langues : `CConfigProvider` `locale`, `setLocale`, `extendLocale`, `useLocale`, `plural`.
- Nouveau composant `CLanguagePicker`.
- Nouveau composant `CPlayer`.
- Nouveau composant `CDashboard`.
- Nouveaux composants `CSplitter` et `CSplitterPanel`.
- Nouveaux composants `CStack` et `CSpace`.
- Nouveau composant `CCodeEditor`.
- Nouveaux composants `CCoverPage` et `CSignInPage`.
- Nouvelles icônes `building`, `globe`, `grip-vertical`, `panel-left-open`, `panel-left-close`, `rewind` et `fast-forward`.
- `CCodeBlock`, `CCodeEditor` et `CDiffView` colorent la syntaxe de 33 langages (`CODE_LANGUAGES`).
- `CDataTable` ajoute `virtualScroll`, `rowContextMenu` et `v-model:column-widths`.
- `CTree` et `CTreeSelect` ajoutent `virtualScroll`.
- `CTreeSelect` ajoute `checkStrictly`.
- `CSelect` ajoute `virtualScroll`, `remote` et l’événement `search`.
- `CSelect` et `CDropdown` ajoutent le slot `#icon`.
- `placement` de `CDropdown` accepte aussi `top-start` et `top-end`.
- `CColumnPicker` ajoute `draggable` et `size`.
- `CSidebar` ajoute `collapsedWidth`, `collapsible`, `hotkey` et `v-model:expanded-keys`.
- `CSlider` ajoute `showTooltip`, `formatTooltip` et les tokens `--slider-thumb-scale` et `--slider-hover-band`.
- `CLineChart` ajoute `timestamps`, `fill`, `v-model:zoom`, `group` et accepte jusqu’à cinq séries.
- `CBarChart` ajoute `series`.
- Les graphiques utilisent les tokens `--chart-palette-1`…`5`.
- `CTabs` ajoute `activationMode`.
- `configureToasts` ajoute `placement` ; `useToast` et `useDialog` reçoivent le contexte de l’application.
- `CAlert` ajoute `banner`.
- `CLoading` ajoute `fullscreen` et le slot `#indicator`.
- `CProgress` ajoute `steps`.
- `CGreetingBanner` ajoute `animated`.
- `CLedger` ajoute `loading` ; `CCollapseTransition` ajoute `disabled` ; `CStatCard` ajoute `locale`.
- `CButton` accepte `info`, `success` et `warning` en `soft` et `ghost`.
- Les types des props acceptent les attributs natifs de leur élément, pour `strictTemplates`.
- La feuille de style applique `box-sizing: border-box` à chaque élément et supprime la marge de `body`.

### Corrections

- `CInput` et `CTextarea` préservent la composition IME.
- `CDateTimePicker` ouvre son panneau mobile sous 768 px.
- La valeur de `CSlider` suit `range` quand celui-ci change.
- `CForm` garde le focus pendant l’enregistrement.
- `CModal`, `CDrawer`, `CCommandPalette`, `CDialog` et `CShortcutOverlay` s’affichent ouverts au rendu côté serveur, rendent le focus, se ferment dans un `KeepAlive` et transmettent `id`, `class`, `style`, `data-*` et `aria-*` à la boîte de dialogue.
- `CSelect` conserve le label d’une valeur choisie quand `options` change.
- `CSidebar` met en évidence la page courante après l’échec d’une première navigation.
- `CResult` affiche sa ligne active en mode couleurs forcées.
- Le titre de `CGreetingBanner` est un `h1` par défaut.
- `CTooltip` suit son déclencheur quand son texte change.
- `CCard` garde sa marge intérieure du bas sous une description sans contenu.
- `CFooter` avec `centered` garde ses liens et ses informations sur une seule ligne sur grand écran.
- `CInput`, `CTextarea`, `CSelect`, `CTreeSelect` et `CTagInput` gardent leurs couleurs quand le navigateur les remplit automatiquement.
- `CHeader` donne à un bouton fantôme avec du texte à sa fin les marges latérales d’un bouton à icône seule.
- `CButton` affiche `label` comme texte quand il n’a ni icône ni texte.
- L’icône `dns` se lit bien comme DNS.

## 2.0.0-alpha.1

`2026-12-02`

- Première version de la v2 : 91 composants sur Vue 3.5, trois thèmes, trois densités, rendu côté serveur.
