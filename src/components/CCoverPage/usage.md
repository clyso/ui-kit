**In place of the app's layout.** `CCoverPage` brings its own `CLayout`:
render it instead of the app's `CLayout` on its route, not inside it. Give
it the `breakpoint` the app's `CLayout` has, if that one moved it.

```vue
<script setup lang="ts">
  import { CCoverPage, CLayout } from '@clyso/ui-kit';
  import { computed } from 'vue';
  import { useRoute } from 'vue-router';

  const route = useRoute();
  const cover = computed(() => route.meta.cover === true);
</script>

<template>
  <CCoverPage v-if="cover">
    <RouterView />
  </CCoverPage>

  <CLayout v-else>
    <!-- the app's header, menu, page and footer -->
  </CLayout>
</template>
```

**The content places itself.** The default slot is one block that fills the
room between the header and the footer. A start page stands its words in the
middle of the left half, clear of the waves, as wide as the words; on a phone,
in one column. The page's title is its `h1`. Words in the middle of the page
go on a `CCard`: in high contrast the waves are lines across the right of the
window, and only a card's ground keeps them from behind words.

```vue
<template>
  <CCoverPage>
    <div class="start">
      <CStack
        class="start__copy"
        align="start"
        gap="5"
      >
        <CTitle
          class="start__title"
          :level="1"
          size="display"
          >Clyso Enterprise Storage</CTitle
        >
        <CText
          tag="p"
          size="lg"
          tone="muted"
          >One platform for all your data.</CText
        >
        <CButton
          variant="solid"
          size="lg"
          href="/console"
          >Open the console</CButton
        >
      </CStack>
    </div>
  </CCoverPage>
</template>

<style scoped>
  .start {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: center;
  }

  .start__copy {
    justify-self: center;
  }

  /* The title breaks to a column, so the block is as wide as its words. */
  .start__title {
    max-width: 6em;
  }

  @media (max-width: 767px) {
    .start {
      grid-template-columns: minmax(0, 1fr);
    }

    .start__copy {
      justify-self: start;
    }
  }
</style>
```

**The waves need nothing.** They fill the window behind the content and the
footer, drift, and catch a light that follows the pointer; above the footer
they sink into the page's ground, so its small words stay readable. Under
reduced motion they stand still; in high contrast and forced colours they
are outlines that keep clear of the header and the footer. On a phone they
are a band across the top, and the content starts where they have faded; for
content that fills the top, such as a form, `mobileWaves="bottom"` puts the
band behind the footer instead.

**A sign-in page** is `CSignInPage`, a cover page with its card in the
middle: use it rather than a form in a `CCoverPage`.
