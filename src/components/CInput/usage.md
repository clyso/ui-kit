An attribute the input has no prop for goes to the native `<input>`:
`autocomplete`, `name`, `maxlength`, `inputmode`, `autofocus`, `id`, and a
listener such as `@keydown` or `@blur`. A `class` and a `style` go to the box
around it, which is what a layout places and sizes.

```vue
<CInput
  v-model="email"
  type="email"
  name="email"
  autocomplete="email"
  aria-label="Email"
/>
```
