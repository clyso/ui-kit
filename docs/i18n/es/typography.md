# Tipografía

Todos los títulos y textos de una aplicación toman su aspecto de la escala
tipográfica del kit a través de dos componentes: `CTitle` para los títulos y
`CText` para el texto. No pongas a mano un tamaño de fuente, una fuente ni un
color de texto: elige el paso de la escala que más se acerque, para que toda la
aplicación se vea coherente.

## Títulos

`CTitle` tiene seis niveles. `level` elige el tamaño y también el tag, así que
el esquema de la página sigue los niveles.

| Nivel | Tamaño | Tag  | Para qué usarlo                                      |
| ----- | ------ | ---- | ---------------------------------------------------- |
| `1`   | 26 px  | `h1` | El único título de una página                        |
| `2`   | 22 px  | `h2` | Una sección de una página                            |
| `3`   | 20 px  | `h3` | Un bloque dentro de una sección, un resultado grande |
| `4`   | 18 px  | `h4` | Un drawer, un resultado pequeño                      |
| `5`   | 16 px  | `h5` | Un modal, una notificación                           |
| `6`   | 14 px  | `h6` | Una tarjeta                                          |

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

`tag` pone un tag distinto del que corresponde al nivel cuando el esquema de la
página lo necesita (`h1`–`h6`, o `span` para un título que no es un encabezado);
el tamaño sigue siendo el del nivel.

`font` puede ser `accent` (la fuente de los títulos, por defecto) o `sans` (la
fuente de texto). `size` acepta cualquier tamaño en píxeles, que sustituye al
del nivel; resérvalo para un título de tipo hero, como los 32 y 36 px del banner
de saludo.

## Texto

`CText` es texto en la escala del kit. El texto de la interfaz mide 13 px, igual
que el de las páginas: el kit aplica ese tamaño a `body` y a `p`. Los tamaños de
la tabla son los de la densidad normal; en la compacta cada uno es un píxel más
pequeño y en la amplia, un píxel más grande, y ninguno baja nunca de 10 px.

| Prop         | Tamaño | Para qué usarlo                                                              |
| ------------ | ------ | ---------------------------------------------------------------------------- |
| `size="lg"`  | 15 px  | Un párrafo para leer: una ayuda, la descripción bajo el título de una página |
| `size="md"`  | 13 px  | El texto de la interfaz: es el valor por defecto, no hay que elegir nada     |
| `size="sm"`  | 12 px  | Texto secundario junto a otra cosa: una segunda línea, una leyenda           |
| `size="xs"`  | 11 px  | Metadatos, no frases: una hora, un recuento, una indicación                  |
| `size="2xs"` | 10 px  | Dentro de un tag o un badge, en el eje de un gráfico                         |
| `eyebrow`    | 10 px  | Una etiqueta en mayúsculas sobre un bloque                                   |
| `mono`       | —      | Un id, una versión, números en una columna                                   |

La regla: `md`, salvo que haya un motivo; un paso menos es texto secundario y
dos pasos, metadatos; `2xs` solo dentro de una forma pequeña o en un gráfico;
`lg` solo para un párrafo.

Los pasos pequeños se distinguen por el color, no por un píxel de diferencia.
`tone="muted"` pone en gris lo secundario, `tone="strong"` resalta lo que tiene
que destacar y `strong` pone una palabra en negrita. El texto más pequeño suele
ir con `muted`.

| Prop            | Color           | Para qué usarlo                                   |
| --------------- | --------------- | ------------------------------------------------- |
| `tone="strong"` | el más intenso  | Un nombre, un número que tiene que verse          |
| (por defecto)   | el del contexto | Todo lo demás: toma el color del lugar donde está |
| `tone="muted"`  | gris            | Metadatos, una indicación, lo secundario          |

<!-- live: type-text -->

```vue
<CText tag="p" size="lg">Object lock keeps every version for 30 days.</CText>
<CText tone="strong">ceph-node-04</CText>
<CText size="xs" tone="muted">Updated 4 min ago</CText>
<CText eyebrow>Capacity by tier</CText>
<CText mono>req-7b4e2f9a-3c1d</CText>
```

`CText` es un `span`; con `tag="p"` pasa a ser un párrafo y con `tag="div"`, un
bloque. Un párrafo pensado para leerse no pasa de unos 70 caracteres por línea:
el ancho lo fija el layout.

## Enlaces

Un enlace es un `CButton`:

- `variant="link" color="primary"` es un enlace dentro de una frase, con el
  color de los enlaces.
- `variant="link"` es una acción discreta, en gris, junto a otro contenido:
  “Mostrar detalles”, “Ver todo”.

Los dos toman el tamaño del texto en el que están.

## Código

Para un id o una versión dentro del texto, `CText mono`; para un comando o un
archivo, `CCodeBlock`; para un atajo de teclado, `CKbd`.
