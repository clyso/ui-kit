// The overview's drawings: one small scheme per component, 160 × 96, in the
// spirit of Ant Design's overview. Shapes only, no colours: the classes are
// painted from the theme's tokens in OverviewArt.vue, so every drawing works
// in light, dark and high contrast. A component with no drawing yet gets a
// plain ground.
//
// Classes: `b` a box (control or panel), `f` a sunken fill, `t` a text bar,
// `t1` a darker text bar (a label, a title), `p` primary fill, `on` ink on
// primary, `ln` a thin icon stroke, `po` a primary stroke, `hl` a selected
// row, `d` a dashed drop area, `tx` mono text.

/** A text bar: `w` wide, 6 high, round ends. */
function bar(x: number, y: number, w: number, cls = 't'): string {
  return `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="6" rx="3"/>`;
}

function box(x: number, y: number, w: number, h: number, cls = 'b'): string {
  return `<rect class="${cls}" x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="4"/>`;
}

const check = (x: number, y: number): string =>
  `<path class="on-ln" d="M${x - 4} ${y}l3 3 5-6"/>`;

// The sign-in page: the header, the card in two halves, the footer.
const SIGN_IN_PAGE = [
  bar(14, 8, 22, 't1'),
  box(30, 20, 100, 58),
  `<path class="p" d="M34.5 20.5h45.5v57h-45.5a4 4 0 0 1-4-4v-49a4 4 0 0 1 4-4z"/>`,
  bar(40, 46, 30, 'on'),
  bar(92, 28, 26, 't1'),
  box(88, 38, 36, 10),
  box(88, 51, 36, 10),
  `<rect class="p" x="88" y="65" width="36" height="7" rx="2"/>`,
  `<path class="sep" d="M14 85h132"/>`,
  bar(124, 89, 22, 'tsm'),
].join('');

export const ART: Record<string, string> = {
  CButton: [
    `<rect class="p" x="22" y="34" width="62" height="28" rx="4"/>`,
    bar(36, 45, 34, 'on'),
    box(92, 34, 46, 28),
    bar(103, 45, 24),
  ].join(''),

  CCopyButton: [
    box(20, 34, 56, 28),
    `<rect class="ln-sm" x="29" y="43" width="7" height="8" rx="1.5"/><path class="ln-sm" d="M32 43v-2.5h7v8h-3"/>`,
    bar(44, 45, 24),
    box(84, 34, 56, 28),
    `<path class="po" d="M92 48l3 3 5-6"/>`,
    bar(106, 45, 26, 't1'),
  ].join(''),

  CIcon: [
    `<circle class="ln" cx="30" cy="46" r="8"/><path class="ln" d="M36 52l6 6"/>`,
    `<path class="ln" d="M58 50l12-10 12 10v12H58z"/><path class="ln" d="M67 62v-7h6v7"/>`,
    `<path class="ln" d="M94 58h20M97 58v-9a7 7 0 0114 0v9M102 62h4"/>`,
    `<circle class="po" cx="132" cy="50" r="9"/><path class="po" d="M127.5 50l3 3 5.5-6.5"/>`,
  ].join(''),

  CKbd: [
    box(38, 26, 38, 40),
    `<rect class="f" x="38.5" y="60" width="37" height="5.5" rx="2.5"/>`,
    `<text class="tx" x="57" y="50" text-anchor="middle">⌘</text>`,
    box(84, 26, 38, 40),
    `<rect class="f" x="84.5" y="60" width="37" height="5.5" rx="2.5"/>`,
    `<text class="tx" x="103" y="50" text-anchor="middle">K</text>`,
  ].join(''),

  CTitle: [
    `<text class="tx" x="24" y="44" style="font-size:22px;font-weight:700">Aa</text>`,
    bar(24, 58, 96, 't1'),
    bar(24, 70, 64),
  ].join(''),

  CText: [
    bar(24, 30, 40, 'tsm'),
    bar(24, 44, 112),
    bar(24, 56, 104),
    bar(24, 68, 80),
  ].join(''),

  CConfigProvider: [
    box(26, 22, 64, 50),
    bar(34, 32, 30, 't1'),
    bar(34, 44, 44),
    bar(34, 54, 36),
    `<rect class="p" x="70" y="28" width="64" height="50" rx="4"/>`,
    bar(78, 38, 30, 'on'),
    bar(78, 50, 44, 'on-soft'),
    bar(78, 60, 36, 'on-soft'),
  ].join(''),

  CField: [
    bar(28, 20, 38, 't1'),
    box(28, 32, 104, 26),
    bar(37, 42, 52),
    bar(28, 66, 74, 'tsm'),
  ].join(''),

  CForm: [
    bar(28, 10, 34, 't1'),
    box(28, 20, 104, 18),
    bar(36, 26, 44),
    bar(28, 46, 26, 't1'),
    box(28, 56, 104, 18),
    bar(36, 62, 30),
    box(66, 80, 30, 14),
    `<rect class="p" x="100" y="80" width="32" height="14" rx="3"/>`,
  ].join(''),

  CInput: [
    box(22, 34, 116, 28),
    `<circle class="ln" cx="36" cy="47" r="5"/><path class="ln" d="M40 51l3 3"/>`,
    bar(50, 45, 46),
    `<path class="po" d="M102 41v14"/>`,
  ].join(''),

  CInputNumber: [
    box(36, 34, 88, 28),
    bar(46, 45, 30),
    `<path class="sep" d="M104 35v26"/>`,
    `<path class="ln" d="M110 44l4-4 4 4M110 52l4 4 4-4"/>`,
  ].join(''),

  CTextarea: [
    box(26, 20, 108, 56),
    bar(36, 30, 78),
    bar(36, 41, 86),
    bar(36, 52, 52),
    `<path class="ln" d="M124 70l6-6M127 71l3-3"/>`,
  ].join(''),

  CSelect: [
    box(28, 12, 104, 24),
    bar(37, 21, 46),
    `<path class="ln" d="M116 22l4 4 4-4"/>`,
    `<rect class="shadow" x="28" y="42" width="104" height="44" rx="4"/>`,
    box(28, 40, 104, 44),
    `<rect class="hl" x="32" y="44" width="96" height="16" rx="3"/>`,
    bar(38, 49, 40, 't1'),
    bar(38, 69, 54),
  ].join(''),

  CCheckbox: [
    `<rect class="p" x="46" y="38" width="20" height="20" rx="4"/>`,
    check(56, 48),
    bar(74, 45, 42),
  ].join(''),

  CCheckboxGroup: [
    `<rect class="p" x="44" y="20" width="16" height="16" rx="3"/>`,
    check(52, 28),
    bar(68, 25, 46),
    box(44, 40, 16, 16),
    bar(68, 45, 36),
    `<rect class="p" x="44" y="60" width="16" height="16" rx="3"/>`,
    check(52, 68),
    bar(68, 65, 52),
  ].join(''),

  CRadio: [
    `<circle class="b po-ring" cx="58" cy="48" r="10"/>`,
    `<circle class="p" cx="58" cy="48" r="5"/>`,
    bar(76, 45, 42),
  ].join(''),

  CRadioGroup: [
    `<circle class="b" cx="52" cy="28" r="8"/>`,
    bar(68, 25, 46),
    `<circle class="b po-ring" cx="52" cy="48" r="8"/>`,
    `<circle class="p" cx="52" cy="48" r="4"/>`,
    bar(68, 45, 36, 't1'),
    `<circle class="b" cx="52" cy="68" r="8"/>`,
    bar(68, 65, 52),
  ].join(''),

  CSwitch: [
    `<rect class="p" x="40" y="22" width="40" height="22" rx="11"/>`,
    `<circle class="on" cx="69" cy="33" r="8"/>`,
    bar(88, 30, 34),
    `<rect class="f" x="40" y="54" width="40" height="22" rx="11"/>`,
    `<circle class="knob" cx="51" cy="65" r="8"/>`,
    bar(88, 62, 26),
  ].join(''),

  CSegmented: [
    `<rect class="f" x="18" y="34" width="124" height="28" rx="5"/>`,
    box(21, 37, 40, 22),
    bar(30, 45, 22, 't1'),
    bar(69, 45, 26),
    bar(106, 45, 28),
  ].join(''),

  CSlider: [
    `<rect class="f" x="22" y="46" width="116" height="4" rx="2"/>`,
    `<rect class="p" x="22" y="46" width="72" height="4" rx="2"/>`,
    `<circle class="b po-ring" cx="94" cy="48" r="8"/>`,
    bar(22, 64, 14, 'tsm'),
    bar(124, 64, 14, 'tsm'),
  ].join(''),

  CTagInput: [
    box(18, 34, 124, 28),
    `<rect class="f" x="24" y="40" width="38" height="16" rx="3"/>`,
    bar(29, 45, 20, 't1'),
    `<path class="ln-sm" d="M54 45.5l5 5M59 45.5l-5 5"/>`,
    `<rect class="f" x="66" y="40" width="34" height="16" rx="3"/>`,
    bar(71, 45, 16, 't1'),
    `<path class="ln-sm" d="M92 45.5l5 5M97 45.5l-5 5"/>`,
    `<path class="po" d="M106 41v14"/>`,
  ].join(''),

  CKeyValueInput: [
    bar(22, 14, 22, 't1'),
    bar(72, 14, 26, 't1'),
    ...[24, 50].flatMap((y) => [
      box(20, y, 46, 22),
      bar(27, y + 8, 26),
      box(70, y, 52, 22),
      bar(77, y + 8, 32),
      `<path class="ln-sm" d="M129 ${y + 8}l6 6M135 ${y + 8}l-6 6"/>`,
    ]),
    `<path class="po" d="M22 84h6M25 81v6"/>`,
    bar(32, 81, 18, 't1'),
  ].join(''),

  CTreeSelect: [
    box(28, 8, 104, 22),
    bar(37, 16, 46),
    `<path class="ln" d="M116 17l4 4 4-4"/>`,
    `<rect class="shadow" x="28" y="36" width="104" height="54" rx="4"/>`,
    box(28, 34, 104, 54),
    `<path class="ln-sm" d="M36 44l3 3 3-3"/>`,
    bar(46, 43, 40, 't1'),
    `<path class="ln-sm" d="M47 57l3 3-3 3"/>`,
    bar(56, 57, 34),
    `<rect class="hl" x="32" y="68" width="96" height="14" rx="3"/>`,
    bar(56, 72, 30, 't1'),
  ].join(''),

  CDateTimePicker: [
    box(28, 8, 104, 22),
    bar(36, 16, 44),
    `<rect class="ln" x="114" y="13" width="11" height="11" rx="2"/><path class="ln" d="M114 17h11"/>`,
    `<rect class="shadow" x="28" y="36" width="104" height="54" rx="4"/>`,
    box(28, 34, 104, 54),
    ...[0, 1, 2, 3].flatMap((row) =>
      [0, 1, 2, 3, 4, 5].map((col) => {
        const x = 37 + col * 15;
        const y = 42 + row * 11;
        const picked = row === 1 && col === 3;

        return `<rect class="${picked ? 'p' : 'f'}" x="${x}" y="${y}" width="10" height="7" rx="2"/>`;
      }),
    ),
  ].join(''),

  CUploadDrop: [
    `<rect class="d" x="22.5" y="14.5" width="115" height="67" rx="6"/>`,
    `<path class="ln" d="M80 52V36M73 43l7-7 7 7M70 58h20"/>`,
    bar(54, 66, 52, 'tsm'),
  ].join(''),

  // ── Layout ──

  CLayout: [
    box(16, 10, 128, 76),
    `<path class="sep" d="M17 24h126M48 24v61"/>`,
    bar(22, 14, 18, 't1'),
    bar(22, 32, 20),
    bar(22, 42, 16),
    bar(22, 52, 20),
    bar(56, 32, 40, 't1'),
    bar(56, 44, 76),
    bar(56, 54, 60),
    bar(56, 64, 68),
  ].join(''),

  CHeader: [
    `<rect class="shadow" x="12" y="32" width="136" height="30" rx="4"/>`,
    box(12, 30, 136, 30),
    `<rect class="p" x="20" y="38" width="14" height="14" rx="3"/>`,
    bar(38, 42, 22, 't1'),
    bar(70, 42, 18),
    bar(94, 42, 18),
    `<circle class="ln" cx="132" cy="45" r="4.5"/><path class="ln" d="M135.5 48.5l2.5 2.5"/>`,
  ].join(''),

  CLogo: [
    `<rect class="p" x="38" y="32" width="32" height="32" rx="6"/>`,
    `<circle class="on" cx="48" cy="44" r="3"/><circle class="on" cx="60" cy="44" r="3"/><circle class="on" cx="54" cy="54" r="3"/>`,
    `<rect class="t1" x="78" y="38" width="46" height="9" rx="3"/>`,
    bar(78, 52, 28, 'tsm'),
  ].join(''),

  CSidebar: [
    box(44, 6, 72, 84),
    bar(52, 14, 30, 't1'),
    `<rect class="hl" x="48" y="28" width="64" height="14" rx="3"/>`,
    `<rect class="p" x="48" y="28" width="3" height="14" rx="1.5"/>`,
    `<circle class="ln-sm" cx="58" cy="35" r="3"/>`,
    bar(66, 32, 34, 't1'),
    ...[48, 60, 72].map(
      (y, i) =>
        `<circle class="ln-sm" cx="58" cy="${y + 3}" r="3"/>` +
        bar(66, y, [30, 38, 26][i]),
    ),
  ].join(''),

  CBottomBar: [
    box(54, 4, 52, 88),
    bar(62, 14, 26, 't1'),
    bar(62, 26, 36),
    bar(62, 36, 30),
    bar(62, 46, 34),
    `<path class="sep" d="M55 72h50"/>`,
    `<rect class="p" x="61" y="78" width="8" height="8" rx="2"/>`,
    `<rect class="f" x="72" y="78" width="8" height="8" rx="2"/>`,
    `<rect class="f" x="83" y="78" width="8" height="8" rx="2"/>`,
    `<rect class="f" x="94" y="78" width="8" height="8" rx="2"/>`,
  ].join(''),

  CPageHeader: [
    bar(24, 14, 54, 'tsm'),
    `<rect class="t1" x="24" y="26" width="72" height="10" rx="3"/>`,
    `<rect class="st-warn" x="102" y="27" width="28" height="9" rx="3"/>`,
    bar(24, 44, 108),
    bar(24, 54, 80),
    `<rect class="p" x="24" y="66" width="40" height="18" rx="4"/>`,
    bar(32, 72, 24, 'on'),
    box(68, 66, 36, 18),
    bar(76, 72, 20),
  ].join(''),

  CFooter: [
    bar(20, 16, 90, 'tsm'),
    bar(20, 26, 110, 'tsm'),
    bar(20, 36, 70, 'tsm'),
    `<path class="sep" d="M14 56h132"/>`,
    `<rect class="p" x="20" y="68" width="10" height="10" rx="2"/>`,
    bar(36, 70, 28, 't1'),
    bar(72, 70, 20),
    bar(98, 70, 20),
    bar(124, 70, 16),
  ].join(''),

  CCoverPage: [
    `<path class="f" d="M66 96C78 62 100 72 116 52S146 26 160 30V96Z"/>`,
    `<path class="p" d="M108 96C118 78 132 84 142 68S154 56 160 58V96Z"/>`,
    bar(14, 8, 22, 't1'),
    `<rect class="t1" x="24" y="34" width="60" height="9" rx="3"/>`,
    bar(24, 49, 44),
    `<rect class="p" x="24" y="60" width="26" height="9" rx="2"/>`,
    box(54, 60, 26, 9),
    `<path class="sep" d="M14 85h132"/>`,
    bar(124, 89, 22, 'tsm'),
  ].join(''),

  CSignInPage: [
    `<path class="f" d="M66 96C78 62 100 72 116 52S146 26 160 30V96Z"/>`,
    `<path class="p" d="M108 96C118 78 132 84 142 68S154 56 160 58V96Z"/>`,
    SIGN_IN_PAGE,
  ].join(''),

  CThemePicker: [
    `<rect class="f" x="26" y="30" width="108" height="36" rx="6"/>`,
    box(29, 33, 34, 30),
    `<circle class="ln" cx="46" cy="48" r="5"/>`,
    `<path class="ln" d="M46 37.5v2M46 56.5v2M35.5 48h2M54.5 48h2M38.6 40.6l1.4 1.4M52 54l1.4 1.4M38.6 55.4l1.4-1.4M52 42l1.4-1.4"/>`,
    `<path class="ln" d="M85 41a8 8 0 108 10 6.5 6.5 0 01-8-10z"/>`,
    `<circle class="ln" cx="116" cy="48" r="8"/><path class="p" d="M116 40a8 8 0 010 16z"/>`,
  ].join(''),

  CLanguagePicker: [
    `<rect class="f" x="62" y="20" width="58" height="22" rx="4"/>`,
    `<circle class="ln" cx="83" cy="31" r="6"/>`,
    `<path class="ln" d="M77.5 28.5h11M77.5 33.5h11M83 25c-1.6 1.7-2.3 3.7-2.3 6s.7 4.3 2.3 6M83 25c1.6 1.7 2.3 3.7 2.3 6s-.7 4.3-2.3 6"/>`,
    `<path class="p" d="M95 27h16v8H95z"/>`,
    `<rect class="f" x="40" y="48" width="80" height="40" rx="6"/>`,
    box(43, 51, 74, 16),
    `<circle class="ln" cx="52" cy="59" r="5"/>`,
    `<path class="ln" d="M62 59h28"/>`,
    `<circle class="ln" cx="52" cy="76" r="5"/>`,
    `<path class="ln" d="M62 76h36"/>`,
  ].join(''),

  CDensityPicker: [
    `<rect class="f" x="18" y="24" width="124" height="48" rx="6"/>`,
    box(62, 27, 36, 42),
    ...[
      [28, 4],
      [68, 7],
      [108, 10],
    ].flatMap(([x, gap]) =>
      [-1, 0, 1].map(
        (i) =>
          `<rect class="${x === 68 ? 't1' : 't-on-f'}" x="${x}" y="${46 + i * gap}" width="24" height="3" rx="1.5"/>`,
      ),
    ),
  ].join(''),

  CStack: [
    box(34, 14, 92, 20),
    bar(42, 21, 40, 't1'),
    box(34, 38, 92, 20),
    bar(42, 45, 60),
    box(34, 62, 92, 20),
    bar(42, 69, 48),
  ].join(''),

  CSpace: [
    `<rect class="p" x="20" y="28" width="40" height="18" rx="4"/>`,
    bar(27, 34, 26, 'on'),
    box(66, 28, 38, 18),
    bar(73, 34, 24),
    box(110, 28, 30, 18),
    bar(117, 34, 16),
    `<rect class="f" x="20" y="52" width="30" height="16" rx="3"/>`,
    bar(26, 57, 18, 't1'),
    `<rect class="f" x="56" y="52" width="38" height="16" rx="3"/>`,
    bar(62, 57, 26, 't1'),
  ].join(''),

  // Blocks on a grid: three small numbers, a chart, and one block lifted
  // off its place, the dashed frame where it lands.
  CDashboard: [
    box(14, 10, 40, 22),
    bar(19, 15, 18, 'tsm'),
    bar(19, 22, 24, 't1'),
    box(60, 10, 40, 22),
    bar(65, 15, 18, 'tsm'),
    bar(65, 22, 20, 't1'),
    box(14, 38, 86, 48),
    bar(19, 43, 26, 'tsm'),
    `<path class="po" d="M20 78l12-9 10 4 13-12 12 6 12-10 14 5"/>`,
    `<rect class="d" x="106.5" y="10.5" width="39" height="75" rx="4"/>`,
    box(112, 30, 40, 22),
    bar(117, 35, 18, 'tsm'),
    bar(117, 42, 22, 't1'),
    `<path class="ln-sm" d="M147 45v3.5h-3.5"/>`,
  ].join(''),

  // Three panels in a frame: a tree on the left, its bar lit as it is
  // dragged; on the right two panels one above the other.
  CSplitter: [
    box(14, 12, 132, 72),
    bar(22, 22, 26, 't1'),
    bar(26, 34, 22),
    bar(26, 44, 18),
    bar(26, 54, 24),
    `<path class="po" d="M58 13v70"/>`,
    `<rect class="f" x="68" y="22" width="34" height="22" rx="3"/>`,
    `<path class="sep" d="M110 13v70M110 50h35"/>`,
    bar(118, 22, 20, 't1'),
    bar(118, 32, 16),
    bar(118, 60, 20, 'tsm'),
    bar(118, 70, 14, 'tsm'),
  ].join(''),

  // ── Navigation ──

  CAnchor: [
    `<path class="sep" d="M44 16v66"/>`,
    `<rect class="p" x="42.5" y="32" width="3" height="14" rx="1.5"/>`,
    bar(54, 20, 52),
    bar(54, 36, 62, 't1'),
    bar(54, 52, 44),
    bar(66, 64, 40),
    bar(66, 76, 34),
  ].join(''),

  CBreadcrumbs: [
    bar(16, 45, 26),
    `<path class="ln" d="M49 44l3 4-3 4"/>`,
    bar(59, 45, 30),
    `<path class="ln" d="M96 44l3 4-3 4"/>`,
    bar(106, 45, 38, 't1'),
  ].join(''),

  CDropdown: [
    box(28, 8, 62, 22),
    bar(36, 16, 30),
    `<path class="ln" d="M76 17l4 4 4-4"/>`,
    `<rect class="shadow" x="28" y="36" width="88" height="54" rx="4"/>`,
    box(28, 34, 88, 54),
    `<rect class="hl" x="32" y="38" width="80" height="14" rx="3"/>`,
    bar(38, 42, 42, 't1'),
    bar(38, 57, 50),
    `<path class="sep" d="M32 70h80"/>`,
    bar(38, 76, 34, 'sk-err'),
  ].join(''),

  CTabs: [
    bar(22, 28, 32, 't1'),
    bar(66, 28, 30),
    bar(108, 28, 28),
    `<path class="sep" d="M14 42.5h132"/>`,
    `<rect class="p" x="20" y="40" width="36" height="3" rx="1.5"/>`,
    bar(22, 56, 108),
    bar(22, 68, 80),
  ].join(''),

  CPagination: [
    box(18, 38, 20, 20),
    `<path class="ln-sm" d="M30 44l-4 4 4 4"/>`,
    box(42, 38, 20, 20),
    `<text class="txs" x="52" y="52" text-anchor="middle">1</text>`,
    `<rect class="p" x="66" y="38" width="20" height="20" rx="4"/>`,
    `<text class="txs txs-on" x="76" y="52" text-anchor="middle">2</text>`,
    box(90, 38, 20, 20),
    `<text class="txs" x="100" y="52" text-anchor="middle">3</text>`,
    box(114, 38, 20, 20),
    `<path class="ln-sm" d="M122 44l4 4-4 4"/>`,
  ].join(''),

  CSteps: [
    `<path class="po" d="M43 38h28"/>`,
    `<path class="sep-2" d="M89 38h28"/>`,
    `<circle class="p" cx="34" cy="38" r="9"/>`,
    check(34, 38),
    `<circle class="b po-ring" cx="80" cy="38" r="9"/>`,
    `<text class="txs" x="80" y="42" text-anchor="middle">2</text>`,
    `<circle class="b" cx="126" cy="38" r="9"/>`,
    `<text class="txs txs-mute" x="126" y="42" text-anchor="middle">3</text>`,
    bar(20, 56, 28),
    bar(64, 56, 32, 't1'),
    bar(112, 56, 28),
  ].join(''),

  CCommandPalette: [
    `<rect class="scrim" x="0" y="0" width="160" height="96"/>`,
    `<rect class="shadow" x="26" y="14" width="108" height="72" rx="6"/>`,
    box(26, 12, 108, 72),
    `<circle class="ln-sm" cx="37" cy="23" r="4"/><path class="ln-sm" d="M40 26l2.5 2.5"/>`,
    bar(48, 20, 44),
    `<path class="sep" d="M27 34h106"/>`,
    `<rect class="hl" x="30" y="38" width="100" height="14" rx="3"/>`,
    bar(36, 42, 44, 't1'),
    bar(36, 58, 52),
    bar(36, 72, 38),
    box(112, 40, 12, 10),
    box(112, 70, 12, 10),
  ].join(''),

  // ── Data display ──

  CTag: [
    `<rect class="f" x="22" y="40" width="34" height="16" rx="3"/>`,
    bar(28, 45, 22, 't1'),
    `<rect class="st-ok" x="62" y="40" width="36" height="16" rx="3"/>`,
    `<circle class="ok" cx="69" cy="48" r="2.5"/>`,
    bar(74, 45, 18, 'sk-ok'),
    `<rect class="st-err" x="104" y="40" width="34" height="16" rx="3"/>`,
    bar(110, 45, 22, 'sk-err'),
  ].join(''),

  CBadge: [
    `<path class="ln" d="M42 58h24M46 58v-11a8 8 0 0116 0v11M51 63h6"/>`,
    `<circle class="err" cx="64" cy="38" r="5"/>`,
    `<rect class="err" x="90" y="40" width="30" height="16" rx="8"/>`,
    `<text class="txs txs-on" x="105" y="52" text-anchor="middle">12</text>`,
  ].join(''),

  CAvatar: [
    `<circle class="p" cx="46" cy="48" r="18"/>`,
    `<text class="txs txs-on" x="46" y="52" text-anchor="middle">CO</text>`,
    `<circle class="f" cx="90" cy="48" r="14"/>`,
    `<text class="txs" x="90" y="52" text-anchor="middle">TW</text>`,
    `<circle class="b" cx="124" cy="48" r="9"/>`,
    bar(119, 45, 10, 'tsm'),
  ].join(''),

  CBooleanIndicator: [
    `<circle class="po" cx="44" cy="28" r="7"/><path class="po" d="M40.5 28l2.5 2.5 4.5-5"/>`,
    bar(58, 25, 30, 't1'),
    `<circle class="ln" cx="44" cy="48" r="7"/><path class="ln" d="M41 45l6 6M47 45l-6 6"/>`,
    bar(58, 45, 22, 't1'),
    `<circle class="ln" cx="44" cy="68" r="7"/><path class="ln" d="M40.5 68h7"/>`,
    bar(58, 65, 46, 'tsm'),
  ].join(''),

  CTime: [
    `<rect class="p" x="30" y="12" width="100" height="24" rx="4"/>`,
    `<path class="p" d="M74 35.5l6 6 6-6z"/>`,
    bar(40, 21, 80, 'on'),
    `<circle class="ln" cx="56" cy="62" r="8"/><path class="ln" d="M56 57.5v4.5l3 2"/>`,
    bar(70, 59, 44, 't1'),
  ].join(''),

  CEllipsis: [
    `<rect class="p" x="22" y="12" width="116" height="24" rx="4"/>`,
    `<path class="p" d="M74 35.5l6 6 6-6z"/>`,
    bar(32, 21, 96, 'on'),
    box(40, 50, 80, 28),
    bar(48, 61, 50, 't1'),
    `<circle class="t1" cx="103" cy="64" r="1.5"/><circle class="t1" cx="108" cy="64" r="1.5"/><circle class="t1" cx="113" cy="64" r="1.5"/>`,
  ].join(''),

  CCard: [
    box(30, 14, 100, 68),
    bar(40, 24, 42, 't1'),
    `<rect class="f" x="104" y="23" width="18" height="8" rx="3"/>`,
    bar(40, 40, 80),
    bar(40, 51, 64),
    bar(40, 62, 72),
  ].join(''),

  CStatCard: [
    box(30, 14, 100, 68),
    bar(40, 24, 44, 'tsm'),
    `<rect class="t1" x="40" y="36" width="46" height="13" rx="3"/>`,
    `<rect class="st-ok" x="92" y="38" width="28" height="9" rx="3"/>`,
    `<path class="g1l" d="M40 72l12-6 10 3 12-9 12 4 10-8 12 2 12-6"/>`,
  ].join(''),

  CDescriptionList: [
    ...[18, 38, 58].map(
      (y, i) => bar(24, y, 30, 'tsm') + bar(66, y, [52, 66, 40][i], 't1'),
    ),
    `<path class="sep" d="M24 30.5h112M24 50.5h112M24 70.5h112"/>`,
    bar(24, 78, 30, 'tsm'),
    bar(66, 78, 58, 't1'),
  ].join(''),

  CDataTable: [
    box(14, 10, 132, 76),
    `<rect class="f" x="15" y="11" width="130" height="14" rx="3"/>`,
    bar(22, 15, 26, 't1'),
    bar(64, 15, 26, 't1'),
    bar(108, 15, 22, 't1'),
    `<rect class="hl" x="15" y="40" width="130" height="15"/>`,
    `<path class="sep" d="M15 40.5h130M15 55.5h130M15 70.5h130"/>`,
    ...[29, 45, 60, 75].map(
      (y, i) =>
        bar(22, y, [32, 26, 30, 22][i]) +
        bar(64, y, [22, 30, 18, 26][i]) +
        `<circle class="${i === 2 ? 'warnf' : 'ok'}" cx="111" cy="${y + 3}" r="3"/>` +
        bar(118, y, 16),
    ),
  ].join(''),

  CColumnPicker: [
    `<rect class="shadow" x="42" y="10" width="76" height="78" rx="4"/>`,
    box(42, 8, 76, 78),
    ...[18, 34, 50, 66].map((y, i) =>
      i === 2
        ? box(50, y, 12, 12) + bar(70, y + 3, 24)
        : `<rect class="p" x="50" y="${y}" width="12" height="12" rx="3"/>` +
          `<path class="on-ln" d="M53 ${y + 6}l2.5 2.5 4-4.5"/>` +
          bar(70, y + 3, [26, 20, 0, 30][i], 't1'),
    ),
    `<path class="ln-sm" d="M108 22h2M108 25h2M108 38h2M108 41h2M108 54h2M108 57h2M108 70h2M108 73h2"/>`,
  ].join(''),

  CTooltip: [
    `<rect class="p" x="40" y="14" width="80" height="26" rx="4"/>`,
    `<path class="p" d="M74 39.5l6 6 6-6z"/>`,
    bar(50, 24, 60, 'on'),
    box(56, 54, 48, 24),
    bar(66, 63, 28),
  ].join(''),

  CHelpTip: [
    bar(36, 44, 44),
    `<circle class="b" cx="94" cy="45" r="7"/>`,
    `<path class="b" d="M91.5 43a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5M94 49.5v.01"/>`,
    box(64, 12, 60, 22),
    bar(70, 20, 44),
  ].join(''),

  CPopover: [
    `<rect class="shadow" x="28" y="10" width="104" height="54" rx="4"/>`,
    box(28, 8, 104, 54),
    `<path class="b" d="M44 61.5l6 6 6-6"/>`,
    `<path class="cover" d="M44.5 61h11"/>`,
    bar(38, 17, 44, 't1'),
    bar(38, 29, 80),
    bar(38, 39, 60),
    `<rect class="p" x="98" y="47" width="26" height="10" rx="3"/>`,
    box(30, 72, 40, 20),
    bar(38, 79, 24),
  ].join(''),

  CAccordion: [
    box(24, 6, 112, 20),
    bar(32, 13, 46, 't1'),
    `<path class="ln-sm" d="M124 13l3 3-3 3"/>`,
    box(24, 30, 112, 40),
    bar(32, 37, 52, 't1'),
    `<path class="ln-sm" d="M123 37l3 3 3-3"/>`,
    bar(32, 50, 86),
    bar(32, 59, 64),
    box(24, 74, 112, 20),
    bar(32, 81, 40, 't1'),
    `<path class="ln-sm" d="M124 81l3 3-3 3"/>`,
  ].join(''),

  CTree: [
    `<path class="sep" d="M33 26v46M47 42v14"/>`,
    ...[
      [0, 14, 'open'],
      [14, 30, 'open'],
      [28, 46, ''],
      [28, 60, ''],
      [14, 76, 'closed'],
    ].map(([indent, y, state]) => {
      const x = 26 + (indent as number);
      const chevron =
        state === 'open'
          ? `<path class="ln-sm" d="M${x - 3} ${(y as number) + 1}l3 3 3-3"/>`
          : state === 'closed'
            ? `<path class="ln-sm" d="M${x - 1} ${(y as number) - 1}l3 3-3 3"/>`
            : '';
      const icon = state
        ? `<path class="ln-sm" d="M${x + 8} ${(y as number) - 2}h5l2 2h7v8h-14z"/>`
        : `<path class="ln-sm" d="M${x + 9} ${(y as number) - 3}h7l3 3v8h-10z"/>`;

      return chevron + icon + bar(x + 28, y as number, 36, state ? 't1' : 't');
    }),
  ].join(''),

  CGreetingBanner: [
    box(14, 26, 132, 44, 'f'),
    `<path class="g1a" d="M96 70c10-22 22-30 36-30 6 0 10 2 14 4v26z"/>`,
    `<path class="g1l" d="M96 70c10-22 22-30 36-30 6 0 10 2 14 4"/>`,
    bar(24, 36, 30, 'tsm'),
    bar(24, 46, 56, 't1'),
    bar(24, 56, 44),
  ].join(''),

  CCopyAs: [
    box(22, 36, 88, 26),
    `<rect class="ln-sm" x="31" y="44" width="8" height="9" rx="1.5"/>`,
    bar(45, 46, 50),
    box(108, 36, 28, 26),
    `<path class="ln-sm" d="M118 47l4 4 4-4"/>`,
    box(64, 66, 72, 22, 'f'),
    bar(72, 74, 40, 'tsm'),
  ].join(''),

  CLedger: [
    box(12, 8, 136, 80),
    bar(20, 14, 50, 'tsm'),
    `<path class="sep" d="M13 24h134"/>`,
    ...[
      ['st-err', 'err'],
      ['st-warn', 'warnf'],
      ['', ''],
    ].map(([tint, rail], i) => {
      const y = 25 + i * 21;

      return (
        (tint
          ? `<rect class="${tint}" x="13" y="${y}" width="134" height="20"/>` +
            `<rect class="${rail}" x="13" y="${y}" width="2.5" height="20"/>`
          : '') +
        bar(20, y + 5, 18, 't1') +
        bar(46, y + 4, 30, 't1') +
        bar(46, y + 12, 58, 'tsm') +
        `<circle class="b" cx="122" cy="${y + 10}" r="4.5"/>` +
        bar(130, y + 8, 12, 'tsm')
      );
    }),
  ].join(''),

  CLedgerEntry: [
    `<rect class="st-err" x="12" y="22" width="136" height="52"/>`,
    `<rect class="err" x="12" y="22" width="3" height="52"/>`,
    bar(22, 32, 22, 't1'),
    bar(22, 42, 18, 'tsm'),
    `<rect class="err" x="52" y="30" width="36" height="8" rx="2"/>`,
    bar(52, 44, 50, 't1'),
    bar(52, 54, 56, 'tsm'),
    bar(52, 62, 40, 'tsm'),
    `<circle class="b" cx="120" cy="36" r="6"/>`,
    bar(112, 48, 26, 'tsm'),
  ].join(''),

  CPersona: [
    bar(16, 30, 30),
    `<rect class="f" x="50" y="25" width="56" height="16" rx="8"/>`,
    `<circle class="t1" cx="58" cy="33" r="5"/>`,
    bar(67, 30, 32, 't1'),
    bar(110, 30, 34),
    bar(16, 54, 60),
    `<rect class="f" x="80" y="49" width="48" height="16" rx="8"/>`,
    `<circle class="warnf" cx="88" cy="57" r="5"/>`,
    bar(97, 54, 24, 't1'),
  ].join(''),

  CCodeBlock: [
    `<rect class="code" x="16.5" y="12.5" width="127" height="71" rx="4"/>`,
    `<rect class="ln-code" x="124" y="19" width="9" height="10" rx="2"/>`,
    bar(26, 22, 18, 'ck'),
    bar(48, 22, 40, 'ct'),
    bar(36, 34, 26, 'cs'),
    bar(66, 34, 34, 'ct'),
    bar(36, 46, 20, 'ck'),
    bar(60, 46, 44, 'ct'),
    bar(36, 58, 50, 'cc'),
    bar(26, 70, 12, 'ct'),
  ].join(''),

  CCodeEditor: [
    `<rect class="code" x="16.5" y="12.5" width="127" height="71" rx="4"/>`,
    bar(24, 22, 6, 'cc'),
    bar(38, 22, 22, 'ck'),
    bar(64, 22, 40, 'cs'),
    bar(24, 34, 6, 'cc'),
    bar(46, 34, 24, 'ck'),
    bar(74, 34, 30, 'ct'),
    bar(24, 46, 6, 'cc'),
    bar(46, 46, 18, 'ck'),
    `<path class="ln-code" d="M68.5 44v10"/>`,
    bar(24, 58, 6, 'cc'),
    bar(38, 58, 52, 'cc'),
    bar(24, 70, 6, 'cc'),
    bar(38, 70, 30, 'ck'),
  ].join(''),

  CDiffView: [
    `<rect class="code" x="16.5" y="12.5" width="127" height="71" rx="4"/>`,
    bar(30, 20, 60, 'ct'),
    `<rect class="del" x="17" y="30" width="126" height="13"/>`,
    `<path class="ln-code" d="M22 36.5h4"/>`,
    bar(30, 34, 70, 'ct'),
    `<rect class="add" x="17" y="44" width="126" height="13"/>`,
    `<path class="ln-code" d="M22 50.5h4M24 48.5v4"/>`,
    bar(30, 48, 80, 'ct'),
    `<rect class="add" x="17" y="58" width="126" height="13"/>`,
    `<path class="ln-code" d="M22 64.5h4M24 62.5v4"/>`,
    bar(30, 62, 54, 'ct'),
    bar(30, 75, 46, 'ct'),
  ].join(''),

  CTerminal: [
    `<rect class="code" x="16.5" y="12.5" width="127" height="71" rx="4"/>`,
    `<circle class="f" cx="25" cy="21" r="2.5"/><circle class="f" cx="33" cy="21" r="2.5"/><circle class="f" cx="41" cy="21" r="2.5"/>`,
    `<path class="ln-code" d="M25 35l4 3-4 3"/>`,
    bar(34, 35, 54, 'cs'),
    bar(25, 47, 90, 'ct'),
    bar(25, 57, 70, 'ct'),
    `<path class="ln-code" d="M25 68l4 3-4 3"/>`,
    `<rect class="ck" x="34" y="67" width="6" height="9" rx="1"/>`,
  ].join(''),

  CLogViewer: [
    `<rect class="code" x="12.5" y="10.5" width="135" height="75" rx="4"/>`,
    ...[
      ['inf', 70],
      ['inf', 56],
      ['warnf', 80],
      ['err', 64],
      ['inf', 48],
    ].map(
      ([level, w], i) =>
        bar(20, 18 + i * 13, 22, 'cc') +
        `<rect class="${level}" x="48" y="${18 + i * 13}" width="12" height="6" rx="3"/>` +
        bar(66, 18 + i * 13, w as number, 'ct'),
    ),
  ].join(''),

  // The row of controls: Play, the timeline, the time, the speed.
  CPlayer: [
    box(10, 34, 140, 28),
    `<rect class="p" x="16" y="40" width="16" height="16" rx="2"/>`,
    `<path class="on" d="M21.5 43.5v9l7-4.5z"/>`,
    `<rect class="f" x="40" y="47" width="54" height="2" rx="1"/>`,
    `<rect class="p" x="40" y="47" width="22" height="2" rx="1"/>`,
    `<circle class="p" cx="62" cy="48" r="4"/>`,
    bar(100, 45, 20, 'tsm'),
    box(124, 40, 20, 16),
  ].join(''),

  // ── Charts ──

  CSparkline: [
    `<path class="g1a" d="M18 66l14-8 14 4 14-14 14 6 14-12 14 4 14-16 14 6 14-10V78H18z"/>`,
    `<path class="g1l" d="M18 66l14-8 14 4 14-14 14 6 14-12 14 4 14-16 14 6 14-10"/>`,
    `<circle class="g1 ring" cx="142" cy="26" r="4"/>`,
  ].join(''),

  CLineChart: [
    `<path class="grid" d="M24 22h120M24 40h120M24 58h120"/>`,
    `<path class="sep" d="M24 76.5h120"/>`,
    `<path class="s1l" d="M24 62l20-10 20 4 20-18 20 6 20-14 20 4"/>`,
    `<path class="s2l" d="M24 70l20-4 20-8 20 4 20-10 20 2 20-8"/>`,
    bar(24, 82, 14, 'tsm'),
    bar(130, 82, 14, 'tsm'),
  ].join(''),

  CBarChart: [86, 66, 48, 30]
    .map(
      (w, i) =>
        bar(16, 21 + i * 16, 22, 'tsm') +
        `<rect class="s1" x="44" y="${18 + i * 16}" width="${w}" height="11" rx="2"/>` +
        bar(48 + w, 21 + i * 16, 10, 't1'),
    )
    .join(''),

  CStackedBar: [
    `<rect class="s1" x="20" y="28" width="58" height="14" rx="3"/>`,
    `<rect class="s2" x="80" y="28" width="34" height="14"/>`,
    `<rect class="s3" x="116" y="28" width="24" height="14" rx="3"/>`,
    `<rect class="s1" x="20" y="56" width="40" height="14" rx="3"/>`,
    `<rect class="s2" x="62" y="56" width="50" height="14"/>`,
    `<rect class="s3" x="114" y="56" width="26" height="14" rx="3"/>`,
    bar(20, 78, 24, 'tsm'),
    bar(50, 78, 24, 'tsm'),
  ].join(''),

  CGauge: [
    `<path class="trk" d="M44 66a36 36 0 0172 0"/>`,
    `<path class="arcp" d="M44 66a36 36 0 0154.7-30.8"/>`,
    `<path class="tick" d="M108.6 34.2l3.6-4.6"/>`,
    `<rect class="t1" x="66" y="54" width="28" height="10" rx="3"/>`,
    bar(70, 70, 20, 'tsm'),
  ].join(''),

  CHeatmap: Array.from({ length: 7 * 14 }, (_, i) => {
    const row = Math.floor(i / 14);
    const col = i % 14;
    const level = (row * 7 + col * 3 + ((row * col) % 5)) % 5;

    return `<rect class="hm hm${level}" x="${17 + col * 9.4}" y="${16 + row * 9.4}" width="7.4" height="7.4" rx="1.5"/>`;
  }).join(''),

  // ── Feedback ──

  CSpinner: [
    `<circle class="trk thin" cx="80" cy="48" r="16"/>`,
    `<path class="arcp thin" d="M80 32a16 16 0 0116 16"/>`,
  ].join(''),

  CLoading: [
    box(22, 14, 116, 68),
    `<g class="faded">`,
    bar(34, 24, 44, 't1'),
    bar(34, 36, 92),
    bar(34, 70, 84),
    `</g>`,
    `<circle class="trk thin" cx="80" cy="47" r="8"/>`,
    `<path class="arcp thin" d="M80 39a8 8 0 018 8"/>`,
    bar(66, 60, 28, 't1'),
  ].join(''),

  CSkeleton: [
    `<circle class="sk" cx="38" cy="32" r="12"/>`,
    `<rect class="sk" x="58" y="24" width="64" height="7" rx="3.5"/>`,
    `<rect class="sk" x="58" y="36" width="44" height="7" rx="3.5"/>`,
    `<rect class="sk" x="26" y="56" width="108" height="7" rx="3.5"/>`,
    `<rect class="sk" x="26" y="68" width="84" height="7" rx="3.5"/>`,
  ].join(''),

  CAlert: [
    `<rect class="st-info" x="18" y="26" width="124" height="44" rx="4"/>`,
    `<rect class="inf" x="18" y="26" width="3" height="44" rx="1.5"/>`,
    `<circle class="ln-info" cx="34" cy="38" r="6"/><path class="ln-info" d="M34 37v4M34 35v.1"/>`,
    bar(46, 35, 50, 't1'),
    bar(46, 47, 82),
    bar(46, 57, 58),
  ].join(''),

  CToast: [
    `<rect class="b faded" x="40" y="22" width="80" height="24" rx="4"/>`,
    `<rect class="shadow" x="30" y="40" width="100" height="32" rx="4"/>`,
    box(30, 38, 100, 32),
    `<circle class="ok" cx="44" cy="54" r="6"/>`,
    `<path class="on-ln" d="M41 54l2.2 2.2 4-4.4"/>`,
    bar(56, 47, 46, 't1'),
    bar(56, 57, 60),
    `<path class="ln-sm" d="M119 47l5 5M124 47l-5 5"/>`,
  ].join(''),

  CProgress: [
    bar(24, 24, 40, 't1'),
    `<rect class="f" x="24" y="36" width="112" height="6" rx="3"/>`,
    `<rect class="p" x="24" y="36" width="74" height="6" rx="3"/>`,
    bar(24, 56, 34, 't1'),
    `<rect class="f" x="24" y="68" width="112" height="6" rx="3"/>`,
    `<rect class="ok" x="24" y="68" width="112" height="6" rx="3"/>`,
    bar(116, 56, 20, 'tsm'),
  ].join(''),

  CResult: [
    `<circle class="st-ok" cx="80" cy="32" r="16"/>`,
    `<path class="sk-ok-ln" d="M73 32l5 5 9-10"/>`,
    `<rect class="t1" x="52" y="56" width="56" height="8" rx="3"/>`,
    bar(42, 70, 76),
    bar(56, 80, 48),
  ].join(''),

  CModal: [
    `<rect class="scrim" x="0" y="0" width="160" height="96"/>`,
    `<rect class="shadow" x="28" y="14" width="104" height="68" rx="6"/>`,
    box(28, 12, 104, 68),
    bar(38, 22, 48, 't1'),
    `<path class="ln-sm" d="M118 22l6 6M124 22l-6 6"/>`,
    bar(38, 38, 84),
    bar(38, 48, 66),
    box(70, 62, 26, 12),
    `<rect class="p" x="100" y="62" width="24" height="12" rx="3"/>`,
  ].join(''),

  CDialog: [
    `<rect class="scrim" x="0" y="0" width="160" height="96"/>`,
    `<rect class="shadow" x="32" y="22" width="96" height="54" rx="6"/>`,
    box(32, 20, 96, 54),
    `<circle class="po" cx="46" cy="34" r="6"/>`,
    bar(58, 31, 50, 't1'),
    bar(58, 43, 56),
    box(68, 56, 26, 12),
    `<rect class="p" x="98" y="56" width="24" height="12" rx="3"/>`,
  ].join(''),

  CPopconfirm: [
    `<rect class="shadow" x="26" y="10" width="108" height="50" rx="4"/>`,
    box(26, 8, 108, 50),
    `<path class="b" d="M74 57.5l6 6 6-6"/>`,
    `<path class="cover" d="M74.5 57h11"/>`,
    bar(36, 17, 70, 't1'),
    bar(36, 28, 52),
    box(80, 40, 22, 12),
    `<rect class="err" x="106" y="40" width="22" height="12" rx="3"/>`,
    `<rect class="b danger-o" x="54.5" y="70.5" width="51" height="19" rx="4"/>`,
    bar(64, 77, 32, 'sk-err'),
  ].join(''),

  CDrawer: [
    bar(16, 16, 50, 'tsm'),
    bar(16, 28, 60, 'tsm'),
    bar(16, 40, 40, 'tsm'),
    `<rect class="scrim" x="0" y="0" width="160" height="96"/>`,
    `<rect class="shadow" x="84" y="0" width="76" height="96"/>`,
    `<rect class="b" x="84.5" y="-1" width="80" height="98"/>`,
    bar(94, 12, 40, 't1'),
    `<path class="ln-sm" d="M144 12l5 5M149 12l-5 5"/>`,
    bar(94, 30, 54),
    bar(94, 42, 44),
    bar(94, 54, 50),
    `<path class="sep" d="M85 72h75"/>`,
    `<rect class="p" x="124" y="78" width="28" height="12" rx="3"/>`,
  ].join(''),

  CNotificationCenter: [
    `<rect class="shadow" x="36" y="6" width="88" height="86" rx="4"/>`,
    box(36, 4, 88, 86),
    bar(44, 12, 40, 't1'),
    `<rect class="err" x="90" y="11" width="18" height="9" rx="4.5"/>`,
    `<path class="sep" d="M37 26h86"/>`,
    bar(44, 32, 20, 'tsm'),
    ...[44, 60, 76].map(
      (y, i) =>
        (i < 2 ? `<circle class="inf" cx="48" cy="${y + 3}" r="2.5"/>` : '') +
        bar(56, y, [52, 44, 56][i], i < 2 ? 't1' : 't') +
        bar(56, y + 8, [36, 40, 30][i], 'tsm'),
    ),
  ].join(''),

  // ── Other ──

  CCollapseTransition: [
    box(30, 8, 100, 20),
    bar(38, 15, 44, 't1'),
    `<path class="ln-sm" d="M117 15l3 3 3-3"/>`,
    `<rect class="d" x="30.5" y="32.5" width="99" height="51" rx="4"/>`,
    bar(38, 42, 76),
    bar(38, 54, 60),
    `<path class="ln" d="M80 66v12M75 73l5 5 5-5"/>`,
  ].join(''),

  CShortcutOverlay: [
    `<rect class="scrim" x="0" y="0" width="160" height="96"/>`,
    `<rect class="shadow" x="24" y="10" width="112" height="76" rx="6"/>`,
    box(24, 8, 112, 76),
    bar(34, 17, 44, 't1'),
    ...[32, 46, 60, 74].map(
      (y, i) =>
        bar(34, y, [46, 38, 52, 30][i]) +
        box(98, y - 4, 13, 12) +
        box(114, y - 4, 13, 12),
    ),
  ].join(''),
};
