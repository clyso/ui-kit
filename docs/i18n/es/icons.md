# Iconos

Un único conjunto de iconos de línea, dibujados sobre una cuadrícula de 24
unidades con un trazo de 1,5 de extremos redondeados y en el color del texto que
los rodea. El conjunto pertenece al sistema de diseño: la página de CIcon en el
playground muestra cada icono con su nombre, y `COMPONENTS.md` lista los
nombres.

## Usar un icono

```vue
<CIcon name="refresh" />

<CButton icon="refresh">Refresh</CButton>
```

Solo se aceptan nombres del conjunto. TypeScript detecta una errata como
`refesh`: el editor la marca y la compilación falla, así que la página nunca
muestra un hueco vacío donde debería ir el icono.

**Tamaños.** `sm` (14) en botones y filas densas; `md` (16) dentro del texto,
que es el tamaño por defecto; `lg` (20) en filas de tabla y listas; `xl` (24)
para un icono suelto, y `2xl`, `3xl` y `4xl` (32, 40 y 48) para el icono de
resultado de una tarjeta, una sección o una página. Con `inherit`, el icono es
tan grande como el texto en el que está. Dentro de un botón, el tamaño lo elige
el botón.

**Color.** Un icono no tiene color propio: pon `color` en el texto que lo rodea.

**Significado.** Junto a un texto que dice lo mismo, el icono es decorativo y
queda oculto para los lectores de pantalla. Si va solo, dale un `aria-label`:

```vue
<CIcon name="warning" aria-label="Warning" />
```

En un botón o en un elemento del menú, el icono va antes del texto: la prop
`icon` lo coloca ahí y no hay ninguna prop que lo ponga detrás.

## Cuando el icono que necesitas no está en el conjunto

No tienes que esperar a nadie. Agrega el icono a tu aplicación, úsalo y sigue
con tu trabajo.

**1. Dibújalo o tómalo de [Lucide](https://lucide.dev).** Lucide usa la misma
cuadrícula y los mismos extremos redondeados, así que sus iconos quedan bien
junto a los nuestros. Su licencia (ISC) solo pide que conserves el aviso, así
que deja un comentario que indique de dónde viene.

Lo que hace que un icono encaje en el conjunto:

- una cuadrícula de 24 × 24;
- líneas, no rellenos; una parte sólida pequeña se dibuja con
  `fill="currentColor"`;
- sin atributos `stroke`, `stroke-width` ni de color: los pone `CIcon`;
- solo `<path>`, `<circle>`, `<rect>`, `<ellipse>`, `<line>` y `<polyline>`.

**2. Regístralo una vez, al arrancar.** Guarda todos los iconos propios de la
aplicación en un mismo archivo:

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

A partir de ahí, `<CIcon name="gauge">` y `<CButton icon="gauge">` funcionan, y
TypeScript los comprueba como a cualquier icono del conjunto.

**3. Cuando una segunda aplicación necesite el mismo icono**, su sitio es el
sistema de diseño. Pide al diseñador que lo agregue al conjunto y, en cuanto
esté en el kit, elimínalo de las aplicaciones. Si conserva el nombre, no hay que
cambiar nada más.

Los iconos que solo tienen sentido en un producto, como `crush-osd` o
`crush-rack` del árbol CRUSH, se quedan en ese producto para siempre.

## Reemplazar un icono del conjunto

`registerIcons` también sirve para reemplazar un icono del conjunto en tu
aplicación. Úsalo como arreglo rápido mientras el sistema de diseño se pone al
día, no para cambiar el estilo del conjunto.

## Para mantenedores: actualizar el conjunto

El conjunto está en `src/icons/icons.svg`, copiado de `assets/icons.svg` del
sistema de diseño. Para traer iconos nuevos:

1. Reemplaza los elementos `<symbol>` por los del sistema de diseño.
2. Ejecuta `yarn icons:generate`. Este comando reescribe `src/icons/icons.ts`,
   que es lo que lee `CIcon`, y `yarn lint` falla hasta que lo ejecutes.
3. Ejecuta `yarn docs:components` para que `COMPONENTS.md` incluya los nombres
   nuevos.

Si un icono está mal, se corrige en el sistema de diseño, no aquí.
