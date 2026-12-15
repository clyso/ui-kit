# Typographie

Chaque titre et chaque texte d’une application tirent leur apparence de
l’échelle typographique du kit, via deux composants : `CTitle` pour les titres
et `CText` pour le texte. Ne définissez pas à la main une taille de police, une
police ou une couleur de texte : prenez le pas de l’échelle le plus proche,
pour que toute l’application garde une même unité.

## Titres

`CTitle` a six niveaux. `level` choisit la taille et correspond aussi à la
balise : le plan de la page suit donc les niveaux.

| Niveau | Taille | Balise | À utiliser pour                             |
| ------ | ------ | ------ | ------------------------------------------- |
| `1`    | 26 px  | `h1`   | L’unique titre d’une page                   |
| `2`    | 22 px  | `h2`   | Une section de page                         |
| `3`    | 20 px  | `h3`   | Un bloc dans une section, un grand résultat |
| `4`    | 18 px  | `h4`   | Un drawer, un petit résultat                |
| `5`    | 16 px  | `h5`   | Une modale, une notification                |
| `6`    | 14 px  | `h6`   | Une carte                                   |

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

`tag` impose une autre balise que celle du niveau quand le plan de la page
l’exige (`h1`–`h6`, ou `span` pour un titre qui n’est pas un intitulé de
section) ; la taille reste celle du niveau.

`font` vaut `accent` (la police de titrage, par défaut) ou `sans` (la police
du texte). `size` accepte n’importe quelle taille en pixels à la place de celle
du niveau ; réservez-la à un titre de bannière, comme les 32 et 36 px de la
bannière d’accueil.

## Texte

`CText` affiche du texte sur l’échelle du kit. Le texte de l’interface fait
13 px, tout comme celui d’une page : le kit applique cette taille à `body` et à
`p`. Les tailles ci-dessous sont celles de la densité moyenne ; en compacte,
chacune perd un pixel, en confortable elle en gagne un, et aucune ne descend
jamais sous 10 px.

| Prop         | Taille | À utiliser pour                                                           |
| ------------ | ------ | ------------------------------------------------------------------------- |
| `size="lg"`  | 15 px  | Un paragraphe à lire : une aide, une description sous le titre d’une page |
| `size="md"`  | 13 px  | Le texte de l’interface : la valeur par défaut, rien à choisir            |
| `size="sm"`  | 12 px  | Un texte secondaire à côté d’un élément : une deuxième ligne, une légende |
| `size="xs"`  | 11 px  | Des métadonnées, pas une phrase : une heure, un nombre, une indication    |
| `size="2xs"` | 10 px  | Dans un tag ou un badge, sur l’axe d’un graphique                         |
| `eyebrow`    | 10 px  | Un label en capitales au-dessus d’un bloc                                 |
| `mono`       | —      | Un identifiant, une version, des nombres dans une colonne                 |

La règle : `md`, sauf s’il y a une raison ; un pas en dessous pour le
secondaire, deux pas pour les métadonnées ; `2xs` uniquement dans une petite
forme ou sur un graphique ; `lg` uniquement pour un paragraphe.

Les petits pas se distinguent par la couleur, pas par le pixel. `tone="muted"`
grise ce qui est secondaire, `tone="strong"` éclaircit ce qui doit ressortir,
`strong` met un mot en gras. Un texte plus petit est en général `muted`.

| Prop            | Couleur            | À utiliser pour                                                  |
| --------------- | ------------------ | ---------------------------------------------------------------- |
| `tone="strong"` | la plus vive       | Un nom, un nombre qui doit se voir                               |
| (par défaut)    | celle de l’endroit | Tout le reste : il prend la couleur de l’endroit où il se trouve |
| `tone="muted"`  | grise              | Des métadonnées, une indication, ce qui est secondaire           |

<!-- live: type-text -->

```vue
<CText tag="p" size="lg">Object lock keeps every version for 30 days.</CText>
<CText tone="strong">ceph-node-04</CText>
<CText size="xs" tone="muted">Updated 4 min ago</CText>
<CText eyebrow>Capacity by tier</CText>
<CText mono>req-7b4e2f9a-3c1d</CText>
```

`CText` est un `span` ; `tag="p"` en fait un paragraphe, `tag="div"` un bloc.
Un paragraphe à lire se limite à environ 70 caractères par ligne : c’est la
mise en page qui fixe la largeur.

## Liens

Un lien est un `CButton` :

- `variant="link" color="primary"` est un lien dans une phrase, de la couleur
  des liens.
- `variant="link"` est une action grise et discrète à côté d’autres contenus :
  « Show details », « View all ».

Les deux prennent la taille du texte dans lequel ils se trouvent.

## Code

Un identifiant ou une version dans le texte : `CText mono`. Une commande ou un
fichier : `CCodeBlock`. Un raccourci clavier : `CKbd`.
