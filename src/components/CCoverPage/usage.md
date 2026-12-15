**Use it instead of the app's layout.** `CCoverPage` brings its own
`CLayout`, so render it instead of the app's `CLayout` on its route, not
inside it. If your app's `CLayout` has a different `breakpoint` from the
default, give the cover page the same value.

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

**You place the content.** The default slot is one block that fills the
space between the header and the footer, and your content decides where its
parts go. On a start page, put the text in the middle of the left half, away
from the waves, and make the block only as wide as its text; on a phone, it
fills one column. The page's title is its `h1`. Text in the middle of the
page goes on a `CCard`: in the high-contrast theme the waves are lines across
the right of the window, and only the background of a card keeps them out
from behind the text.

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

**The waves need no setup.** They fill the window behind the content and the
footer, drift slowly, and catch a light that follows the pointer. Above the
footer they fade into the page's background, so the footer's small text stays
readable. When the user has turned motion off (reduced motion), they stand
still. In the high-contrast theme and in forced-colours mode, they are
outlines that stay clear of the header and the footer. On a phone they are a
band across the top, and the content starts where they fade out. For content
that fills the top, such as a form, `mobileWaves="bottom"` moves the band
behind the footer instead.

**For a sign-in page,** use `CSignInPage`, a cover page with a card in the
middle, rather than putting a form in a `CCoverPage` yourself.
