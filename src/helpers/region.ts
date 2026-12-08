import {
  createApp,
  h,
  render,
  type AppConfig,
  type AppContext,
  type Component,
} from 'vue';

// The app's context behind each one a region is drawn with: a component
// inside a toast or a dialog that asks for another passes the region's
// context, which stands for the app's (or for none).
const appOf = new WeakMap<AppContext, AppContext | undefined>();

/**
 * Draws a component outside the app's tree, into an element of its own: the
 * toast stack, the dialogs asked from code. It is drawn with an app's
 * context, as Element Plus draws a message, so what it renders (a toast's
 * `description` render function) has that app's router, global components,
 * plugins and `app.provide`.
 *
 * The returned function draws it the first time, and again when it is given
 * another app's context: the newest caller's app wins, so an app mounted
 * again (a test) is not left with the old one. Given none (a call from a
 * store), it keeps the context it was drawn with. What the region shows
 * lives in a store, so drawing it again keeps every toast and dialog.
 */
export function createRegion(
  component: Component,
  idPrefix: string,
): (host: HTMLElement, context: AppContext | undefined) => void {
  // Undefined until drawn; null while drawn with no app's context.
  let drawnWith: AppContext | null | undefined;

  return (host, given) => {
    const context = given && appOf.has(given) ? appOf.get(given) : given;

    if (
      drawnWith !== undefined &&
      (context === undefined || context === drawnWith)
    ) {
      return;
    }

    // The app's context without its hot-reload hook: that redraws the
    // app's root, not this one, so an edit to the region in development
    // reloads the page.
    const { reload: _reload, ...base } = (context ??
      createApp({})._context) as AppContext & { reload?: () => void };
    // Ids of its own: the region's components count from zero, as the
    // app's root does, and the title and description of a dialog are found
    // by id. Everything else is read through to the app's config.
    const config = Object.create(base.config) as AppConfig;

    config.idPrefix = idPrefix;

    const drawn = { ...base, config };
    const vnode = h(component);

    appOf.set(drawn, context);
    vnode.appContext = drawn;

    if (drawnWith !== undefined) {
      render(null, host);
    }

    render(vnode, host);
    drawnWith = context ?? null;
  };
}
