// xterm, its stylesheet and its addons, loaded when a terminal is first
// drawn: they reach for the browser's window as they are imported, so a
// page rendered on a server could not import the kit at all; and most pages
// draw no terminal. The stylesheet comes here rather than with the
// component, so the kit's declarations import no CSS an app's type check
// would have to resolve.
export async function loadXterm() {
  const [{ Terminal }, { FitAddon }, { SearchAddon }, { WebLinksAddon }] =
    await Promise.all([
      import('@xterm/xterm'),
      import('@xterm/addon-fit'),
      import('@xterm/addon-search'),
      import('@xterm/addon-web-links'),
      import('@xterm/xterm/css/xterm.css'),
    ]);

  return { Terminal, FitAddon, SearchAddon, WebLinksAddon };
}
