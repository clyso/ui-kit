import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import {
  defineComponent,
  h,
  inject,
  nextTick,
  resolveComponent,
  type AppContext,
} from 'vue';
import { createMemoryHistory, createRouter, RouterLink } from 'vue-router';
import { useDialog } from '../useDialog';
import { useToast } from '../useToast';

// jsdom has the element but not its modal behaviour.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal(
    this: HTMLDialogElement,
  ) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
});

// The toast stack places itself in an animation frame, which jsdom lacks.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame'] });
});

const wrappers: VueWrapper[] = [];

afterEach(() => {
  useToast().closeAll();
  useDialog().closeAll();
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
  vi.useRealTimers();
});

// A global component that shows what the app provides.
const Where = defineComponent({
  setup() {
    const where = inject<string>('where', 'nowhere');

    return () => h('b', where);
  },
});

// What a render function in a toast or a dialog takes from the app: a
// global component, what the app provides, and the router of a link.
const markup = () =>
  h('span', [
    h(resolveComponent('Where')),
    h(RouterLink, { to: { name: 'pools' } }, () => 'Pools'),
  ]);

// An app with a router, a value provided and the global component; its
// one component calls the composables in setup, as a page does.
function mountApp(where: string): {
  context: AppContext;
  toast: ReturnType<typeof useToast>;
  dialog: ReturnType<typeof useDialog>;
} {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { render: () => null } },
      { path: '/pools', name: 'pools', component: { render: () => null } },
    ],
  });
  let toast!: ReturnType<typeof useToast>;
  let dialog!: ReturnType<typeof useDialog>;
  const wrapper = mount(
    defineComponent({
      setup() {
        toast = useToast();
        dialog = useDialog();

        return () => null;
      },
    }),
    {
      global: { plugins: [router], provide: { where }, components: { Where } },
    },
  );

  wrappers.push(wrapper);

  return { context: wrapper.vm.$.appContext, toast, dialog };
}

const descriptions = () => [
  ...document.querySelectorAll('.c-toast-region .c-toast__description'),
];

async function settle(): Promise<void> {
  await flushPromises();
  await nextTick();
  await nextTick();
}

describe('useToast and the app', () => {
  it('draws a render function with the app of the component that asked', async () => {
    const { toast } = mountApp('Frankfurt');

    toast.info({ title: 'Pools moved', description: markup });
    await flushPromises();

    const [description] = descriptions();

    expect(description?.querySelector('b')?.textContent).toBe('Frankfurt');
    expect(description?.querySelector('a')?.getAttribute('href')).toBe(
      '/pools',
    );
  });

  it('keeps that app for a call from outside a component, and takes one given', async () => {
    const frankfurt = mountApp('Frankfurt');

    frankfurt.toast.info('Ready');
    // From a store: no component, so the stack keeps its app.
    useToast().info({ title: 'From a store', description: markup });
    await flushPromises();
    expect(descriptions()[0]?.querySelector('b')?.textContent).toBe(
      'Frankfurt',
    );

    const lisbon = mountApp('Lisbon');

    useToast(lisbon.context).info({ title: 'Given', description: markup });
    await flushPromises();
    expect(descriptions()[0]?.querySelector('b')?.textContent).toBe('Lisbon');
    // Drawn again with that app, the stack lost no toast.
    expect(document.querySelectorAll('.c-toast-region .c-toast')).toHaveLength(
      3,
    );
    expect(document.querySelectorAll('.c-toast-region')).toHaveLength(1);
  });
});

describe('a toast or a dialog asking for another', () => {
  it('keeps the stack as it is, with the app behind it', async () => {
    const { toast } = mountApp('Frankfurt');
    let inner!: ReturnType<typeof useToast>;
    // A component in a toast that shows a toast of its own ("Copied").
    const Asks = defineComponent({
      setup() {
        inner = useToast();

        return () => h('i', 'Copy');
      },
    });

    toast.info({ title: 'Endpoint', description: () => h(Asks) });
    await flushPromises();

    const region = document.querySelector('.c-toast-region');

    inner.success({ title: 'Copied', description: markup });
    await flushPromises();

    // Not drawn again: the same stack, the app's provides still found.
    expect(document.querySelector('.c-toast-region')).toBe(region);
    expect(descriptions()[0]?.querySelector('b')?.textContent).toBe(
      'Frankfurt',
    );
  });
});

describe('useDialog and the app', () => {
  it('draws a render function with the app of the component that asked', async () => {
    const { dialog } = mountApp('Frankfurt');

    void dialog.confirm({ title: 'Move the pools?', description: markup });
    await settle();
    await settle();

    const element = [...document.querySelectorAll('dialog')].at(-1);

    expect(element?.querySelector('b')?.textContent).toBe('Frankfurt');
    expect(element?.querySelector('a')?.getAttribute('href')).toBe('/pools');
    // Ids of its own, apart from the page's: the title is found by one.
    expect(element?.getAttribute('aria-labelledby')).toMatch(/^c-dialog-/);
    expect(
      document.getElementById(element?.getAttribute('aria-labelledby') ?? '')
        ?.textContent,
    ).toContain('Move the pools?');
  });
});
