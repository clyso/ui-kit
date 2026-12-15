**A toolbar.** Put the search and the filters in their own `CSpace`, and the
button for the list after them. `justify="space-between"` pushes the two
parts apart. On a phone, the button wraps under the filters.

```vue
<template>
  <CSpace justify="space-between">
    <CSpace>
      <CInput
        v-model="search"
        type="search"
        size="sm"
        placeholder="Search clusters"
        aria-label="Search clusters"
      />
      <CSelect
        v-model="city"
        size="sm"
        :options="cities"
        placeholder="All cities"
        aria-label="City"
      />
    </CSpace>
    <CButton
      variant="solid"
      size="sm"
      icon="add"
      >Add cluster</CButton
    >
  </CSpace>
</template>
```

**Not inside the kit's own rows.** These slots already lay out their
buttons: `#actions` of `CPageHeader`, `CAlert` and `CForm`, and `#footer` of
`CCard`, `CModal` and `CDrawer`. Put the buttons there directly, without a
`CSpace`.
