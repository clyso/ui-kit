// xterm and its addons, loaded when a terminal is first drawn: they reach
// for the browser's window as they are imported, so a page rendered on a
// server could not import the kit at all; and most pages draw no terminal.
export async function loadXterm() {
  const [{ Terminal }, { FitAddon }, { SearchAddon }, { WebLinksAddon }] =
    await Promise.all([
      import('@xterm/xterm'),
      import('@xterm/addon-fit'),
      import('@xterm/addon-search'),
      import('@xterm/addon-web-links'),
    ]);

  return { Terminal, FitAddon, SearchAddon, WebLinksAddon };
}
