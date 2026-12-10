**A toolbar.** The search and the filters in a `CSpace` of their own, the
list's action after them, split by `justify="space-between"`. On a phone the
action wraps under the filters.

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

**Not inside the kit's own rows.** `CPageHeader`'s and `CAlert`'s
`#actions`, `CCard`'s, `CModal`'s and `CDrawer`'s `#footer`, `CForm`'s
`#actions` lay their buttons out already: put the buttons straight in.
