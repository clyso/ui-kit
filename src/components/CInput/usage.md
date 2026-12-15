Any attribute that the input has no prop for goes to the native `<input>`:
`autocomplete`, `name`, `maxlength`, `inputmode`, `autofocus`, `id`, and
listeners such as `@keydown` or `@blur`. A `class` and a `style` go to the box
around the input, because that box is what a layout places and sizes.

```vue
<CInput
  v-model="email"
  type="email"
  name="email"
  autocomplete="email"
  aria-label="Email"
/>
```
