# Icônes

Un seul jeu d’icônes au trait : une grille de 24 unités, un trait de 1,5 aux
extrémités arrondies, dessiné dans la couleur du texte qui l’entoure. Le jeu
est celui du design system ; la page CIcon du playground montre chaque icône
avec son nom, et `COMPONENTS.md` liste les noms.

## Utiliser une icône

```vue
<CIcon name="refresh" />

<CButton icon="refresh">Refresh</CButton>
```

Seuls les noms du jeu sont acceptés. Une faute de frappe comme `refesh` est
détectée par TypeScript : l’éditeur la signale et le build échoue, si bien que
la page n’affiche jamais un espace vide à la place de l’icône.

**Tailles.** `sm` 14 dans les boutons et les lignes denses, `md` 16 dans le
texte (par défaut), `lg` 20 dans les lignes de tableau et les listes, `xl` 24
pour une icône isolée, et `2xl`, `3xl`, `4xl` (32, 40, 48) pour l’icône de
résultat d’une carte, d’une section ou d’une page. `inherit` donne à l’icône la
taille du texte dans lequel elle se trouve. Dans un bouton, c’est le bouton qui
choisit la taille.

**Couleur.** Une icône n’a pas de couleur propre ; définissez `color` sur le
texte qui l’entoure.

**Sens.** À côté d’un texte qui dit la même chose, une icône est décorative et
reste masquée aux lecteurs d’écran. Seule, donnez-lui un `aria-label` :

```vue
<CIcon name="warning" aria-label="Warning" />
```

Dans un bouton ou une ligne de menu, l’icône se place avant le texte : la prop
`icon` la met à cet endroit, et aucune prop ne la place après.

## Quand l’icône dont vous avez besoin n’est pas dans le jeu

Inutile d’attendre qui que ce soit. Ajoutez l’icône à votre application,
utilisez-la et passez à la suite.

**1. Dessinez-la, ou prenez-la chez [Lucide](https://lucide.dev).** Lucide est
dessiné sur la même grille, avec les mêmes extrémités arrondies : ses icônes
s’accordent bien avec les nôtres. Sa licence (ISC) demande seulement de
conserver la mention : laissez donc un commentaire qui indique la source.

Ce qui permet à une icône de s’intégrer au jeu :

- une grille de 24 × 24 ;
- des traits, pas des aplats ; une petite partie pleine se dessine avec
  `fill="currentColor"` ;
- aucun attribut `stroke`, `stroke-width` ni de couleur : c’est `CIcon` qui les
  définit ;
- uniquement `<path>`, `<circle>`, `<rect>`, `<ellipse>`, `<line>`,
  `<polyline>`.

**2. Enregistrez-la une fois, au démarrage.** Gardez toutes les icônes propres
à l’application dans un seul fichier :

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

Dès lors, `<CIcon name="gauge">` et `<CButton icon="gauge">` fonctionnent et
sont vérifiés par TypeScript comme n’importe quelle icône du jeu.

**3. Quand une deuxième application veut la même icône**, elle a sa place dans
le design system. Demandez au designer de l’ajouter au jeu ; une fois qu’elle
est dans le kit, supprimez-la des applications. Si elle garde le même nom, rien
d’autre ne change.

Les icônes qui n’ont de sens que dans un seul produit, comme `crush-osd` ou
`crush-rack` de l’arbre CRUSH, restent définitivement dans ce produit.

## Remplacer une icône du jeu

`registerIcons` permet aussi de remplacer une icône du jeu pour votre
application. Utilisez-le pour une correction rapide en attendant que le design
system suive, pas pour redessiner le jeu.

## Pour les mainteneurs : mettre à jour le jeu

Le jeu se trouve dans `src/icons/icons.svg`, copié depuis le fichier
`assets/icons.svg` du design system. Pour intégrer de nouvelles icônes :

1. Remplacez les éléments `<symbol>` par ceux du design system.
2. Lancez `yarn icons:generate`. Il réécrit `src/icons/icons.ts`, que lit
   `CIcon`, et `yarn lint` échoue tant que vous ne l’avez pas fait.
3. Lancez `yarn docs:components`, pour que `COMPONENTS.md` liste les nouveaux
   noms.

Une icône erronée se corrige dans le design system, pas ici.
