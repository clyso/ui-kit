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
    CLanguagePicker,
    CLayout,
    CLogo,
    CResult,
    CSidebar,
    CText,
    CThemePicker,
    VERSION,
    type SelectEntry,
    type SidebarGroup,
  } from '../src';
  import {
    CHANGELOG,
    GUIDES,
    GUIDE_PREFIX,
    localChangelog,
    localGuides,
  } from './guides';
  import { LANGUAGES, language, locale } from './i18n/language';
  import { ui } from './i18n';
  import { displayName } from './names';
  import { DEMOS, MENU } from './registry';
  import { href, navigate, route } from './router';
  import ComponentPage from './ui/ComponentPage.vue';
  import GuidePage from './ui/GuidePage.vue';
  import OverviewPage from './overview/OverviewPage.vue';
  import HomePage from './home/HomePage.vue';

  // The page of every component as a card, with its own search.
  const OVERVIEW = 'overview';

  const current = computed(() => (route.value in DEMOS ? route.value : ''));
  const guide = computed(() => {
    if (route.value === CHANGELOG) {
      return CHANGELOG;
    }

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
      children: [
        {
          key: OVERVIEW,
          label: ui.value.overview,
          href: href(OVERVIEW),
          active: overview.value,
        },
        {
          key: CHANGELOG,
          label: localChangelog.value.title,
          href: href(CHANGELOG),
          active: route.value === CHANGELOG,
        },
      ],
    },
    {
      key: 'guides',
      label: ui.value.guides,
      children: localGuides.value.map((item) => ({
        key: GUIDE_PREFIX + item.slug,
        label: item.title,
        href: href(`${GUIDE_PREFIX}${item.slug}`),
        active: route.value === GUIDE_PREFIX + item.slug,
      })),
    },
    // Every planned component; one with no page yet is greyed out, so the
    // menu shows how far the kit has come.
    ...MENU.map((group) => ({
      key: group.title,
      label: ui.value.groups[group.title] ?? group.title,
      children: group.items.map((item) => ({
        key: item.name,
        label: displayName(item.name),
        href: item.hasDemo ? href(item.name) : undefined,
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
      label: ui.value.guides,
      children: [
        {
          value: OVERVIEW,
          label: ui.value.overview,
          description: 'overview',
        },
        {
          value: CHANGELOG,
          label: localChangelog.value.title,
          description: 'changelog',
        },
        ...localGuides.value.map((item) => ({
          value: GUIDE_PREFIX + item.slug,
          label: item.title,
          description: item.slug,
        })),
      ],
    },
    ...built.value.map((group) => ({
      type: 'group' as const,
      key: group.title,
      label: ui.value.groups[group.title] ?? group.title,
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
  <CConfigProvider :locale="locale">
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
                :href="href('')"
                :aria-label="ui.home"
              />
              <CText
                class="shell__version"
                size="xs"
                tone="muted"
                mono
                >{{ VERSION }}</CText
              >
            </span>
          </template>

          <template #end="{ mobile }">
            <CButton
              :class="{ shell__search: !mobile }"
              :variant="mobile ? 'ghost' : 'outline'"
              size="sm"
              icon="search"
              :label="mobile ? ui.search : undefined"
              @click="search = true"
            >
              <template v-if="!mobile"
                >{{ ui.search }}
                <CKbd
                  class="shell__kbd"
                  keys="mod+k"
              /></template>
            </CButton>
            <template v-if="!mobile">
              <CThemePicker />
              <CDensityPicker />
              <CLanguagePicker
                v-model="language"
                :languages="LANGUAGES"
              />
            </template>
          </template>

          <template #sheet>
            <div class="shell__sheet">
              <span>{{ ui.theme }}</span>
              <CThemePicker />
              <span>{{ ui.density }}</span>
              <CDensityPicker />
              <span>{{ ui.language }}</span>
              <CLanguagePicker
                v-model="language"
                :languages="LANGUAGES"
              />
            </div>
          </template>
        </CHeader>
      </template>

      <template #sidebar>
        <CSidebar
          :groups="groups"
          :collapsible="false"
          :aria-label="ui.components"
        >
          <template #brand>
            <CLogo
              product="UI Kit"
              :href="href('')"
              :aria-label="ui.home"
            />
          </template>

          <template #item-suffix="{ item }">
            <CBadge
              v-if="review.has(String(item.key))"
              class="shell__review"
              :color="review.get(String(item.key))"
              dot
              :title="ui.notReviewed"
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
          :title="ui.noPage(route)"
          :description="ui.noPageDescription"
        >
          <template #actions>
            <CButton
              variant="solid"
              :href="href('')"
              >{{ ui.startPage }}</CButton
            >
            <CButton @click="search = true">{{ ui.search }}</CButton>
          </template>
        </CResult>
      </main>
    </CLayout>

    <CCommandPalette
      v-model:show="search"
      :options="searchOptions"
      :placeholder="ui.searchKit"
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

  .shell__sheet {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: var(--space-2) var(--space-4);
    align-items: center;
    color: var(--fg-1);
  }

  .shell__search {
    min-width: 168px;
    justify-content: flex-start;
  }

  .shell__search .shell__kbd {
    margin-left: auto;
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
