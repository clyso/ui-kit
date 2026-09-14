<script setup lang="ts">
  import { computed } from 'vue';
  import { CConfigProvider } from '../src';
  import { DEMOS, MENU } from './registry';
  import { navigate, route } from './router';
  import ComponentPage from './ui/ComponentPage.vue';
  import DevSidebar from './ui/DevSidebar.vue';
  import DevTopbar from './ui/DevTopbar.vue';

  const current = computed(() => (route.value in DEMOS ? route.value : ''));
  const ready = computed(() => MENU.filter((item) => item.hasDemo));
</script>

<template>
  <CConfigProvider>
    <DevTopbar />

    <div class="shell">
      <DevSidebar />

      <main class="shell__main">
        <ComponentPage
          v-if="current"
          :key="current"
          :name="current"
        />

        <section
          v-else
          class="home"
        >
          <h1 class="home__title">Component playground</h1>
          <p class="home__lead">
            Every component in the library, in all three themes and all three
            densities, with its props editable on the page. Built from
            <code>dev/api.json</code>, which is generated from the same JSDoc as
            <code>COMPONENTS.md</code>.
          </p>

          <div class="home__links">
            <button
              v-for="item in ready"
              :key="item.name"
              type="button"
              class="home__link"
              @click="navigate(item.name)"
            >
              {{ item.name }}
            </button>
          </div>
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
    margin: 0 0 var(--space-6);
    font-size: var(--fs-base);
    line-height: 1.6;
    color: var(--fg-2);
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
</style>
