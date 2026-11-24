<script setup lang="ts">
  import { computed, nextTick, onMounted, ref, watch } from 'vue';
  import {
    CBadge,
    CButton,
    CCommandPalette,
    CConfigProvider,
    CDensityPicker,
    CKbd,
    CHeader,
    CLayout,
    CLogo,
    CProgress,
    CResult,
    CSidebar,
    CThemePicker,
    VERSION,
    type SelectEntry,
    type SidebarGroup,
  } from '../src';
  import { GUIDES, GUIDE_PREFIX } from './guides';
  import { displayName } from './names';
  import { DEMOS, MENU, REVIEWED } from './registry';
  import { navigate, route } from './router';
  import ComponentPage from './ui/ComponentPage.vue';
  import GuidePage from './ui/GuidePage.vue';
  import OverviewPage from './overview/OverviewPage.vue';
  import HomePage from './home/HomePage.vue';

  // The page of every component as a card, with its own search.
  const OVERVIEW = 'overview';

  const current = computed(() => (route.value in DEMOS ? route.value : ''));
  const guide = computed(() => {
    const slug = route.value.startsWith(GUIDE_PREFIX)
      ? route.value.slice(GUIDE_PREFIX.length)
      : '';

    return GUIDES.some((item) => item.slug === slug) ? slug : '';
  });

  // What has a page, for the search; the menu shows the whole plan.
  const built = computed(() =>
    MENU.map((group) => ({
      ...group,
      items: group.items.filter((item) => item.hasDemo),
    })).filter((group) => group.items.length > 0),
  );

  // Not looked over yet: red for the newest, yellow for the rest.
  const review = new Map(
    MENU.flatMap((group) => group.items)
      .filter((item) => item.toReview)
      .map((item) => [item.name, item.isNew ? 'error' : 'warning'] as const),
  );

  const overview = computed(() => route.value === OVERVIEW);

  const groups = computed<SidebarGroup[]>(() => [
    {
      key: 'start',
      items: [
        {
          key: OVERVIEW,
          label: 'Overview',
          href: `/${OVERVIEW}`,
          active: overview.value,
        },
      ],
    },
    {
      key: 'guides',
      title: 'Guides',
      items: GUIDES.map((item) => ({
        key: GUIDE_PREFIX + item.slug,
        label: item.title,
        href: `/${GUIDE_PREFIX}${item.slug}`,
        active: route.value === GUIDE_PREFIX + item.slug,
      })),
    },
    // Every planned component; one with no page yet is greyed out, so the
    // menu shows how far the kit has come.
    ...MENU.map((group) => ({
      key: group.title,
      title: group.title,
      items: group.items.map((item) => ({
        key: item.name,
        label: displayName(item.name),
        href: item.hasDemo ? `/${item.name}` : undefined,
        active: route.value === item.name,
        disabled: !item.hasDemo,
      })),
    })),
  ]);

  // ⌘K finds a guide or a component, by its name or its code name.
  const search = ref(false);
  const searchOptions = computed<SelectEntry[]>(() => [
    {
      type: 'group',
      key: 'guides',
      label: 'Guides',
      children: [
        {
          value: OVERVIEW,
          label: 'Overview',
          description: 'overview',
        },
        ...GUIDES.map((item) => ({
          value: GUIDE_PREFIX + item.slug,
          label: item.title,
          description: item.slug,
        })),
      ],
    },
    ...built.value.map((group) => ({
      type: 'group' as const,
      key: group.title,
      label: group.title,
      children: group.items.map((item) => ({
        value: item.name,
        label: displayName(item.name),
        description: item.name,
      })),
    })),
  ]);

  function go(value: string | number): void {
    navigate(String(value));
  }

  // A page opened by its link shows its row in the menu, however far down.
  function revealActiveRow(): void {
    void nextTick(() =>
      document
        .querySelector('.c-sidebar-row--active')
        ?.scrollIntoView({ block: 'nearest' }),
    );
  }

  onMounted(revealActiveRow);
  watch(route, revealActiveRow);

  const home = computed(() => route.value === '');
</script>

<template>
  <CConfigProvider>
    <!-- The start page is a landing of its own: no menu, the whole window. -->
    <HomePage
      v-if="home"
      @search="search = true"
    />

    <CLayout v-else>
      <template #header>
        <CHeader>
          <template #brand>
            <span class="shell__brand">
              <CLogo
                product="UI Kit"
                href="/"
                label="CLYSO UI Kit, home"
              />
              <span class="shell__version">{{ VERSION }}</span>
            </span>
          </template>

          <template #end="{ mobile }">
            <CButton
              :class="{ shell__search: !mobile }"
              :variant="mobile ? 'ghost' : 'secondary'"
              size="sm"
              icon="search"
              :label="mobile ? 'Search' : undefined"
              @click="search = true"
            >
              <template v-if="!mobile"
                >Search
                <CKbd
                  class="shell__kbd"
                  keys="mod+k"
              /></template>
            </CButton>
            <template v-if="!mobile">
              <CThemePicker />
              <CDensityPicker />
            </template>
          </template>

          <template #sheet>
            <div class="shell__sheet">
              <span>Theme</span>
              <CThemePicker />
              <span>Density</span>
              <CDensityPicker />
            </div>
          </template>
        </CHeader>
      </template>

      <template #sidebar>
        <CSidebar
          :groups="groups"
          :collapsible="false"
          label="Components"
        >
          <template #brand>
            <CLogo
              product="UI Kit"
              href="/"
              label="CLYSO UI Kit, home"
            />
          </template>

          <template #head>
            <div class="shell__progress">
              <CProgress
                size="xs"
                :percentage="(REVIEWED.done / REVIEWED.total) * 100"
                :aria-label="`${REVIEWED.done} of ${REVIEWED.total} components reviewed`"
              />
              <span
                >{{ REVIEWED.done }} of {{ REVIEWED.total }} components
                reviewed</span
              >
            </div>
          </template>

          <template #item-end="{ item }">
            <CBadge
              v-if="review.has(item.key)"
              class="shell__review"
              :type="review.get(item.key)"
              dot
              title="Not reviewed yet"
            />
          </template>
        </CSidebar>
      </template>

      <main class="shell__main">
        <GuidePage
          v-if="guide"
          :key="guide"
          :slug="guide"
        />

        <OverviewPage v-else-if="overview" />

        <ComponentPage
          v-else-if="current"
          :key="current"
          :name="current"
        />

        <CResult
          v-else
          size="lg"
          :title="`No page called ${route}`"
          description="It may have been renamed. Find it with the search, or go back to the start."
        >
          <template #actions>
            <CButton
              variant="primary"
              href="/"
              >Start page</CButton
            >
            <CButton @click="search = true">Search</CButton>
          </template>
        </CResult>
      </main>
    </CLayout>

    <CCommandPalette
      v-model:show="search"
      :options="searchOptions"
      placeholder="Search the kit"
      @select="go"
    />
  </CConfigProvider>
</template>

<style scoped>
  .shell__brand {
    display: inline-flex;
    gap: var(--space-3);
    align-items: center;
    white-space: nowrap;
  }

  .shell__version {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 400;
    color: var(--fg-3);
  }

  .shell__sheet {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: var(--space-2) var(--space-4);
    align-items: center;
    font-size: var(--fs-base);
    color: var(--fg-1);
  }

  .shell__search {
    min-width: 168px;
    justify-content: flex-start;
  }

  .shell__search .shell__kbd {
    margin-left: auto;
  }

  .shell__progress {
    display: grid;
    gap: 6px;
    padding: var(--space-2) var(--space-3) var(--space-3);
    font-size: var(--fs-xs);
    color: var(--fg-3);
  }

  .shell__main {
    box-sizing: border-box;
    /* The playground's pages run their descriptions across the column. */
    --page-desc-max-w: 120ch;
    /* The whole width beside the menu, as Ant's docs: the page grows with
       the window and its list of sections stands at the right edge. */
    width: 100%;
    /* CLayout already keeps the page off the menu: only top and bottom. */
    padding: var(--space-5) 0 var(--space-12);
  }

  @media (max-width: 767px) {
    .shell__version {
      display: none;
    }

    .shell__main {
      padding: var(--space-4) 0 var(--space-9);
    }
  }
</style>
