# Thèmes et densité

Trois thèmes : `light`, `dark` et `hc` (contraste élevé). Trois densités :
`compact`, `cozy` et `comfortable`. Ni l’un ni l’autre n’est une prop de
composant : ce sont des attributs posés sur un ancêtre. Un composant lit donc
les variables CSS qui en découlent, sans jamais savoir quel thème est actif.

## Les changer depuis n’importe où

```ts
import { useDensity, useTheme } from '@clyso/ui-kit';

const { theme, setTheme, resetTheme } = useTheme();
const { density, setDensity } = useDensity();

setTheme('dark'); // remembered for the next visit
resetTheme(); // forget the choice and follow the system again
setDensity('compact');
```

`theme` et `density` sont en lecture seule. Les modifier directement
contournerait le choix enregistré et entrerait en conflit avec un provider
limité à une zone : utilisez donc les setters.

## Pas de flash clair au chargement

Le thème est défini au démarrage de l’application : sur une page dont le
système est en mode sombre, ou dont le choix enregistré est sombre, le thème
clair s’affiche donc un instant. `themeScript()` renvoie un petit script qui
définit le thème et la densité sur `<html>` avant que l’application ne
s’exécute, exactement comme le fera le kit : il lit le même choix enregistré
et, à défaut, suit le système. Placez-le tout en haut du `<head>` de la page ;
avec Vite :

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

Prenez-le dans le package plutôt que de copier son texte : il reste ainsi
synchronisé avec les clés de stockage et les thèmes du kit. Une Content
Security Policy qui interdit les scripts inline a besoin de son hash ou d’un
nonce.

## Une partie de la page dans un autre thème

Un panneau sombre sur une page claire, ou un widget intégré là où vous ne
pouvez pas toucher à `<html>` :

```vue
<CConfigProvider theme="dark" target="self">
  <Panel />
</CConfigProvider>
```

## Ce que change la densité

Les contrôles `md` (boutons, champs de saisie) font 30, 36 ou 44 px de haut en
`compact`, `cozy` et `comfortable`, et les paddings, les lignes de tableau et
le texte suivent. Les tailles fixes, comme le `sm`, le `lg` ou le `touch` d’un
bouton, restent les mêmes dans toutes les densités.

## Styler votre propre balisage

Lisez les mêmes tokens que les composants : votre balisage suivra
gratuitement chaque thème et chaque densité.

```css
.my-panel {
  padding: var(--space-6);
  color: var(--fg-1);
  background: var(--card-bg);
  border: var(--bw-hair) solid var(--card-border);
  border-radius: var(--radius-md);
}
```

N’écrivez jamais une couleur ou une taille en dur. Si une valeur dont vous avez
besoin n’a pas de token, c’est une lacune du design system : signalez-la
plutôt que de la coder en dur.

Les tokens dont vous aurez le plus souvent besoin :

| Quoi        | Tokens                                                                              |
| ----------- | ----------------------------------------------------------------------------------- |
| Texte       | `--fg-1` (principal), `--fg-2` (corps), `--fg-3` (atténué)                          |
| Fonds       | `--bg` (page), `--card-bg`, `--bg-deep`                                             |
| Traits      | `--border`, `--card-border`, `--line`                                               |
| États       | `--success`, `--warning`, `--error`, `--info`, et leurs variantes `-ink` et `-tint` |
| Espacement  | `--space-1` … `--space-12` (pas de 4 px)                                            |
| Densité     | `--d-input-h`, `--d-text-base`, `--d-cell-py`, `--d-cell-px`                        |
| Typographie | `--font-sans`, `--font-mono`, `--fs-xs` … `--fs-h1`                                 |

La liste complète se trouve dans `src/tokens/colors_and_type.css`, copié depuis
le design system.

## La police des titres

Les titres (`CTitle`, `--font-display`) utilisent NeueMachina (PP Neue
Machina, de Pangram Pangram), une police payante : le kit la nomme mais ne
fournit pas le fichier. Une application qui dispose d’une licence place le
woff2 parmi ses propres assets et le déclare une fois, sous le nom que le kit
attend :

```css
@font-face {
  font-family: 'NeueMachina';
  font-weight: 400 700;
  font-display: swap;
  src: url('./fonts/NeueMachina.woff2') format('woff2');
}
```

Sans elle, les titres sont en Noto Sans, que le kit fournit.

## Ce que la feuille de style applique à la page

`@clyso/ui-kit/styles` contient la base du design system en plus des
composants, et sa portée va au-delà de ceux-ci :

| Quoi                                                                                           | Sur                                                |                                                                                                                                    |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| La police, sa taille et sa hauteur de ligne, la couleur du texte, le fond                      | `html`, `body`                                     | le texte et la page du design system                                                                                               |
| `box-sizing: border-box` ; pas de marge autour de la page                                      | chaque élément ; `body`                            | la taille d’une boîte inclut sa marge intérieure et sa bordure ; une partie qui a besoin de `content-box` le définit sur elle-même |
| La police de titrage, la graisse et la marge ; la police du texte et la marge                  | `h1`–`h5` ; `p` ; `code`, `kbd`, `pre`             |                                                                                                                                    |
| La couleur des liens, sans soulignement                                                        | `a`                                                |                                                                                                                                    |
| Une barre de défilement fine aux couleurs du thème                                             | tous les éléments                                  | celle du système fait 17 px de large sous Windows                                                                                  |
| Les animations et les transitions réduites à un instant, sous `prefers-reduced-motion: reduce` | tous les éléments, y compris ceux de l’application | le design system l’exige de chaque produit                                                                                         |
| Des variables sans préfixe : `--primary`, `--bg`, `--fg-1`, `--space-4`…                       | `:root`                                            | les noms propres du design system                                                                                                  |

Une règle de l’application plus spécifique l’emporte sur chacune d’elles :
`.article a { … }` sur `a`. Un mouvement qui doit continuer même pour ceux qui
demandent moins d’animations, comme celui d’un spinner, fixe sa durée avec
`!important` dans son propre bloc `prefers-reduced-motion`, comme le fait
`CSpinner`. Sous cette règle, aucune transition ne s’exécute et aucun
`transitionend` n’est donc émis : le code de l’application qui en attend un
doit aussi continuer quand le `transition-duration` de l’élément vaut `0s`,
comme le fait le `<Transition>` de Vue ; un `animationend` arrive toujours.
Une variable de l’application qui porte le nom d’une variable du design system
doit changer de nom.
