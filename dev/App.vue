<script setup lang="ts">
  import { computed } from 'vue';
  import { CConfigProvider } from '../src';
  import { GUIDES, GUIDE_PREFIX } from './guides';
  import { DEMOS, MENU } from './registry';
  import { navigate, route } from './router';
  import ComponentPage from './ui/ComponentPage.vue';
  import DevSidebar from './ui/DevSidebar.vue';
  import DevTopbar from './ui/DevTopbar.vue';
  import GuidePage from './ui/GuidePage.vue';

  const current = computed(() => (route.value in DEMOS ? route.value : ''));
  const guide = computed(() => {
    const slug = route.value.startsWith(GUIDE_PREFIX)
      ? route.value.slice(GUIDE_PREFIX.length)
      : '';

    return GUIDES.some((item) => item.slug === slug) ? slug : '';
  });
  const groups = computed(() =>
    MENU.map((group) => ({
      ...group,
      items: group.items.filter((item) => item.hasDemo),
    })).filter((group) => group.items.length > 0),
  );
</script>

<template>
  <CConfigProvider>
    <DevTopbar />

    <div class="shell">
      <DevSidebar />

      <main class="shell__main">
        <GuidePage
          v-if="guide"
          :key="guide"
          :slug="guide"
        />

        <ComponentPage
          v-else-if="current"
          :key="current"
          :name="current"
        />

        <section
          v-else
          class="home"
        >
          <h1 class="home__title">CLYSO UI Kit</h1>
          <p class="home__lead">
            The Vue 3 components of the CLYSO design system. Start with the
            guides; every component is shown below them in all three themes and
            all three densities.
          </p>

          <h2 class="home__group">Guides</h2>
          <div class="home__links">
            <button
              v-for="item in GUIDES"
              :key="item.slug"
              type="button"
              class="home__link"
              @click="navigate(GUIDE_PREFIX + item.slug)"
            >
              {{ item.title }}
            </button>
          </div>

          <template
            v-for="group in groups"
            :key="group.title"
          >
            <h2 class="home__group">{{ group.title }}</h2>
            <div class="home__links">
              <button
                v-for="item in group.items"
                :key="item.name"
                type="button"
                class="home__link"
                @click="navigate(item.name)"
              >
                {{ item.name }}
              </button>
            </div>
          </template>
        </section>
      </main>
    </div>
  </CConfigProvider>
</template>

<style scoped>
  .shell {
    display: flex;
    align-items: flex-start;
  }

  .shell__main {
    flex: 1;
    min-width: 0;
    max-width: 1040px;
    padding: var(--space-7) var(--space-8) var(--space-12);
  }

  .home__title {
    margin: 0 0 var(--space-3);
    font-size: var(--fs-h2);
  }

  .home__lead {
    max-width: 68ch;
    overflow-wrap: anywhere;
    margin: 0 0 var(--space-6);
    font-size: var(--fs-base);
    line-height: 1.6;
    color: var(--fg-2);
  }

  .home__group {
    margin: var(--space-6) 0 var(--space-3);
    font-family: var(--font-sans);
    font-size: var(--fs-tiny);
    font-weight: 600;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    color: var(--fg-3);
  }

  .home__links {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
  }

  .home__link {
    padding: 6px 12px;
    font-family: var(--font-sans);
    font-size: var(--fs-sm);
    color: var(--fg-1);
    cursor: pointer;
    background: var(--card-bg);
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-sm);
  }

  .home__link:hover {
    color: var(--primary);
    border-color: var(--primary);
  }

  /* Phone: the menu goes above the page, and the page keeps a 16px gutter. */
  @media (max-width: 767px) {
    .shell {
      flex-direction: column;
      align-items: stretch;
    }

    .shell__main {
      padding: var(--space-5) var(--space-4) var(--space-9);
    }
  }
</style>
