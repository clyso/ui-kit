<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CBottomBar,
    CFooter,
    CLayout,
    CLogo,
    CButton,
    CPageHeader,
    CSidebar,
    CHeader,
  } from '../../src';
  import type { BottomBarItem, Key } from '../../src';
  import { FOLDING_MENU, PREVIEW_MENU } from './menu';

  const params = new URLSearchParams(window.location.search);

  // The playground's props, for the component the page is about only.
  const played = JSON.parse(params.get('props') ?? '{}') as Record<
    string,
    unknown
  >;

  function propsFor(name: string): Record<string, unknown> {
    return params.get('preview') === name ? played : {};
  }
  // A desktop frame fills the card, which is narrower than 768 on a laptop
  // (740 at a 1300 window): it lowers the breakpoint so it still shows the
  // desktop layout it describes. The playground's own `breakpoint` wins.
  const frameBreakpoint = Number(params.get('breakpoint')) || undefined;
  const withSidebar = params.get('sidebar') !== 'off';
  const collapsed = ref(params.get('collapsed') === '1');
  // `collapsedWidth=0`: the menu hides whole, the header's menu button
  // brings it back.
  const collapsedWidth =
    params.get('collapsedWidth') === '0' ? (0 as const) : undefined;
  // `groups=collapsible`: the groups fold. `expanded=more` stores only More
  // open, `expanded=` none; left out, every group is open.
  const menu =
    params.get('groups') === 'collapsible' ? FOLDING_MENU : PREVIEW_MENU;
  const expandedKeys = ref<Key[] | undefined>(
    params.get('expanded')?.split(',').filter(Boolean),
  );
  const minimal = params.get('bar') === 'minimal';
  // A short page shows the footer held at the bottom of the screen.
  const paragraphs = params.get('short') === '1' ? 1 : 14;

  const FOOTER_LINKS = [
    { label: 'About Clyso', href: 'https://clyso.com/about-us/' },
    { label: 'Imprint', href: 'https://clyso.com/imprint/' },
    { label: 'Privacy Policy', href: 'https://clyso.com/privacy-policy/' },
    { label: 'Contact Us', href: 'https://clyso.com/contact/' },
  ];
  // The bottom bar belongs to the layout's own page; beside the menu or the
  // header it would read as part of them.
  const withBottombar = ['CLayout', 'CBottomBar'].includes(
    params.get('preview') ?? '',
  );

  // The supercompute console's: the fleet, the cluster in scope (a button
  // when there is none: it opens the cluster picker), the tickets with their
  // unread replies, the AI pane with the approvals that wait.
  const BOTTOM_ITEMS: BottomBarItem[] = [
    { key: 'fleet', label: 'Fleet', icon: 'fleet', to: '/', match: 'exact' },
    {
      key: 'cluster',
      label: 'Cluster',
      icon: 'cluster',
      to: { name: 'cluster', params: { id: 7 } },
    },
    {
      key: 'support',
      label: 'Support',
      icon: 'headset',
      to: '/support',
      count: 2,
      countLabel: '2 new replies',
    },
    {
      key: 'ai',
      label: 'AI',
      icon: 'bot',
      count: 3,
      countColor: 'warning',
      countLabel: '3 approvals waiting',
    },
  ];
</script>

<template>
  <CLayout
    :breakpoint="frameBreakpoint"
    v-bind="propsFor('CLayout')"
  >
    <template #header>
      <CHeader
        :minimal="minimal"
        v-bind="propsFor('CHeader')"
      >
        <template #brand>
          <CLogo
            to="/"
            aria-label="CLYSO, home"
          />
        </template>

        <template #end="{ mobile }">
          <template v-if="minimal">
            <CButton
              variant="ghost"
              size="sm"
              >EN</CButton
            >
          </template>
          <template v-else-if="mobile">
            <CButton
              variant="ghost"
              icon="headset"
              label="Support"
            />
          </template>
          <template v-else>
            <CButton
              variant="ghost"
              size="sm"
              icon="refresh"
              label="Refresh"
            />
            <CButton
              size="sm"
              icon="headset"
              >Support</CButton
            >
            <CButton
              variant="ghost"
              size="sm"
              icon="sun"
              label="Display"
            />
          </template>
        </template>

        <template
          v-if="!minimal"
          #sheet="{ close }"
        >
          <div class="sheet">
            <CButton
              size="sm"
              icon="refresh"
              @click="close"
              >Refresh</CButton
            >
            <CButton
              size="sm"
              icon="sun"
              @click="close"
              >Display</CButton
            >
          </div>
        </template>
      </CHeader>
    </template>

    <template
      v-if="withSidebar"
      #sidebar
    >
      <CSidebar
        v-model:collapsed="collapsed"
        v-model:expanded-keys="expandedKeys"
        :groups="menu"
        :collapsed-width="collapsedWidth"
        v-bind="propsFor('CSidebar')"
      >
        <template #brand>
          <span class="brand">CLYSO</span>
        </template>
      </CSidebar>
    </template>

    <CPageHeader
      title="ceph-prod-1"
      description="Production object store, Frankfurt. Ceph 18.2.4, 214 OSDs."
      :breadcrumbs="[
        { label: 'Fleet', to: { name: 'fleet' } },
        { label: 'Clusters', to: { name: 'clusters' } },
        {
          label: 'ceph-prod-1',
          to: { name: 'cluster', params: { id: 7 } },
          pill: true,
          icon: 'cluster',
        },
        { label: 'Overview' },
      ]"
      v-bind="propsFor('CPageHeader')"
    >
      <template #status>
        <span class="tag">Healthy</span>
      </template>

      <template #actions>
        <CButton
          variant="solid"
          icon="arrow-up"
          >Upgrade</CButton
        >
        <CButton icon="refresh">Re-collect</CButton>
        <CButton
          variant="outline"
          color="error"
          >Remove</CButton
        >
      </template>
    </CPageHeader>
    <p
      v-for="n in paragraphs"
      :key="n"
      class="text"
    >
      The page goes in the default slot. It keeps a 24 px margin from the menu
      and the window edge, 16 px on a phone. Scroll: the header leaves, and the
      menu grows up into the room it frees, its foot always 12 px off the bottom
      of the window.
    </p>

    <template #footer>
      <CFooter
        :items="FOOTER_LINKS"
        :centered="!withSidebar"
        mark-href="https://clyso.com"
        mark-label="Clyso website"
        v-bind="propsFor('CFooter')"
      >
        <template #meta>
          <span>© Copyright 2026 Clyso GmbH</span>
          <span>Hohenzollernstraße 27, 80801 München</span>
          <span>v2.0.0 · abc1234</span>
        </template>
      </CFooter>
    </template>

    <template
      v-if="withBottombar"
      #bottombar
    >
      <CBottomBar
        :items="BOTTOM_ITEMS"
        v-bind="propsFor('CBottomBar')"
      />
    </template>
  </CLayout>
</template>

<style scoped>
  .sheet {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .brand {
    font-family: var(--font-display);
    font-weight: 700;
    letter-spacing: var(--tracking-wordmark);
    color: var(--fg-1);
  }

  .tag {
    padding: 2px 8px;
    font-size: var(--fs-xs);
    color: var(--success-ink);
    background: var(--success-tint);
    border-radius: var(--radius-pill);
  }

  .text {
    max-width: 72ch;
    color: var(--fg-2);
  }
</style>
