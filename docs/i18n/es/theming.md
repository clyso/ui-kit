# Temas y densidad

Hay tres temas, `light`, `dark` y `hc` (contraste alto), y tres densidades,
`compact`, `cozy` y `comfortable`. Ninguno de los dos es una prop de los
componentes: ambos son atributos de un ancestro, así que cada componente lee las
variables CSS resultantes y nunca sabe qué tema está activo.

## Cambiarlos desde cualquier sitio

```ts
import { useDensity, useTheme } from '@clyso/ui-kit';

const { theme, setTheme, resetTheme } = useTheme();
const { density, setDensity } = useDensity();

setTheme('dark'); // remembered for the next visit
resetTheme(); // forget the choice and follow the system again
setDensity('compact');
```

`theme` y `density` son de solo lectura. Escribir en ellos se saltaría la
elección guardada y chocaría con un provider que solo afecta a una parte de la
página, así que usa los setters.

## Sin destello claro al cargar

El tema se aplica cuando arranca la aplicación, así que, si el sistema está en
modo oscuro o hay guardada una elección oscura, primero se ve el tema claro
durante un instante. `themeScript()` devuelve un pequeño script que pone el tema
y la densidad en `<html>` antes de que se ejecute la aplicación, igual que lo
hará después el kit: lee la misma elección guardada y, si no la hay, sigue la
configuración del sistema. Ponlo al principio del `<head>` de la página; con
Vite:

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

Tómalo del paquete en lugar de copiar su texto: así se mantiene al día con las
claves de almacenamiento y los temas del kit. Si tu Content Security Policy
prohíbe los scripts inline, necesitará su hash o un nonce.

## Parte de una página con otro tema

Un panel oscuro en una página clara, o un widget insertado en una página donde
no puedes tocar `<html>`:

```vue
<CConfigProvider theme="dark" target="self">
  <Panel />
</CConfigProvider>
```

## Qué cambia la densidad

Los controles `md` (botones, campos) miden 30, 36 o 44 px de alto en `compact`,
`cozy` y `comfortable`, y los paddings, las filas de las tablas y el texto
cambian con ellos. Los tamaños fijos, como `sm`, `lg` o `touch` de un botón, son
iguales en todas las densidades.

## Dar estilo a tu propio marcado

Usa los mismos tokens que leen los componentes, y tu marcado se adaptará sin
esfuerzo a todos los temas y densidades:

```css
.my-panel {
  padding: var(--space-6);
  color: var(--fg-1);
  background: var(--card-bg);
  border: var(--bw-hair) solid var(--card-border);
  border-radius: var(--radius-md);
}
```

No escribas nunca un color ni un tamaño literal. Si un valor que necesitas no
tiene token, es una carencia del sistema de diseño: avisa de ella en lugar de
escribir el valor a mano.

Los tokens que más vas a usar:

| Qué        | Tokens                                                                        |
| ---------- | ----------------------------------------------------------------------------- |
| Texto      | `--fg-1` (principal), `--fg-2` (cuerpo), `--fg-3` (atenuado)                  |
| Fondos     | `--bg` (página), `--card-bg`, `--bg-deep`                                     |
| Líneas     | `--border`, `--card-border`, `--line`                                         |
| Estados    | `--success`, `--warning`, `--error`, `--info`, y `-ink` y `-tint` de cada uno |
| Espaciado  | `--space-1` … `--space-12` (pasos de 4 px)                                    |
| Densidad   | `--d-input-h`, `--d-text-base`, `--d-cell-py`, `--d-cell-px`                  |
| Tipografía | `--font-sans`, `--font-mono`, `--fs-xs` … `--fs-h1`                           |

La lista completa está en `src/tokens/colors_and_type.css`, que se copia tal
cual del sistema de diseño.

## La fuente de los títulos

Los títulos (`CTitle`, `--font-display`) usan NeueMachina (PP Neue Machina, de
Pangram Pangram), una fuente de pago: el kit la nombra, pero no incluye el
archivo. Una aplicación con licencia pone el woff2 entre sus propios recursos y
lo declara una sola vez, con el nombre que espera el kit:

```css
@font-face {
  font-family: 'NeueMachina';
  font-weight: 400 700;
  font-display: swap;
  src: url('./fonts/NeueMachina.woff2') format('woff2');
}
```

Sin ella, los títulos se muestran en Noto Sans, que sí viene con el kit.

## Lo que la hoja de estilos aplica a la página

`@clyso/ui-kit/styles` trae, además de los componentes, la base del sistema de
diseño, y sus reglas llegan más allá de los componentes:

| Qué                                                                                     | Dónde                                             |                                                                                                                |
| --------------------------------------------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| La fuente, su tamaño e interlineado, el color del texto y el fondo                      | `html`, `body`                                    | el texto y la página del sistema de diseño                                                                     |
| `box-sizing: border-box`; sin margen alrededor de la página                             | cada elemento; `body`                             | el tamaño de una caja incluye su relleno y su borde; la parte que necesite `content-box` lo define en sí misma |
| La fuente de los títulos, el peso y el margen; la fuente de texto y el margen           | `h1`–`h5`; `p`; `code`, `kbd`, `pre`              |                                                                                                                |
| El color de los enlaces, sin subrayado                                                  | `a`                                               |                                                                                                                |
| Una barra de desplazamiento fina con los colores del tema                               | todos los elementos                               | la del sistema mide 17 px de ancho en Windows                                                                  |
| Animaciones y transiciones reducidas a un instante con `prefers-reduced-motion: reduce` | todos los elementos, también los de la aplicación | el sistema de diseño lo exige a todos los productos                                                            |
| Variables sin prefijo: `--primary`, `--bg`, `--fg-1`, `--space-4`…                      | `:root`                                           | los nombres propios del sistema de diseño                                                                      |

Una regla propia de la aplicación con más especificidad se impone a todas ellas:
`.article a { … }` se impone a `a`. Un movimiento que debe seguir aunque el
usuario pida menos movimiento, como el de un spinner, fija su duración con
`!important` en un bloque `prefers-reduced-motion` propio, como hace `CSpinner`.
Con esa regla no se ejecuta ninguna transición, así que nunca se dispara
`transitionend`: el código de la aplicación que espera ese evento también tiene
que continuar cuando el `transition-duration` del elemento es `0s`, como hace
`<Transition>` de Vue; `animationend`, en cambio, sí llega. Si una variable de
la aplicación se llama igual que una del sistema de diseño, ponle otro nombre.
