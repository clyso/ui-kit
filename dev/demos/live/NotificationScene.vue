<script setup lang="ts">
  import { computed, ref, useAttrs, watch } from 'vue';
  import {
    CButton,
    CHeader,
    CLogo,
    CNotificationCenter,
    useToast,
    type NotificationItem,
  } from '../../../src';
  import { notifications } from '../notification-data';

  // The playground's props go to the center; the scene keeps the events,
  // so a row chosen or Mark all read shows, as an app's store would.
  defineOptions({ inheritAttrs: false });

  const attrs = useAttrs();
  const toast = useToast();

  const items = ref<NotificationItem[]>(notifications());
  const show = ref(Boolean(attrs.show));

  watch(
    () => attrs.show,
    (value) => {
      show.value = Boolean(value);
    },
  );

  // The bell opens it: the playground's `show` follows.
  watch(show, (value) => {
    (attrs['onUpdate:show'] as ((open: boolean) => void) | undefined)?.(value);
  });

  const props = computed(() => {
    const {
      show: _show,
      'onUpdate:show': _update,
      items: _items,
      ...rest
    } = attrs;

    return rest;
  });

  function read(keys: (string | number)[]): void {
    items.value = items.value.map((item) =>
      keys.includes(item.key) ? { ...item, read: true } : item,
    );
  }

  function select(item: NotificationItem): void {
    toast.info({ title: `Opening: ${item.title}`, duration: 3000 });
  }
</script>

<template>
  <!-- As in the app: the bell at the end of the top bar, the panel under it. -->
  <div class="notification-scene">
    <CHeader>
      <template #brand>
        <CLogo aria-label="CLYSO, home" />
      </template>
      <template #end>
        <CButton
          variant="ghost"
          size="sm"
          icon="refresh"
          label="Reset the events"
          @click="items = notifications()"
        />
        <CNotificationCenter
          v-model:show="show"
          v-bind="props"
          :items="items"
          @read="read"
          @select="select"
        >
          <template #actions>
            <CButton
              variant="ghost"
              size="sm"
              icon="more-vertical"
              label="Notification settings"
            />
          </template>
          <template #footer="{ close }">
            <CButton
              variant="link"
              size="sm"
              @click="close"
              >View all</CButton
            >
          </template>
        </CNotificationCenter>
      </template>
    </CHeader>
  </div>
</template>

<style scoped>
  /* The bar as wide as the page it stands for, framed like a card. */
  .notification-scene {
    box-sizing: border-box;
    width: 100%;
    overflow: hidden;
    border: var(--card-frame);
    border-radius: var(--card-radius);
  }
</style>
