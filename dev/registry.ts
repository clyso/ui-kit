import type { Component } from 'vue';
import { API } from './api';
import { cCollapseTransitionDemo } from './demos/c-collapse-transition';
import { cConfigProviderDemo } from './demos/c-config-provider';
import { cFieldDemo } from './demos/c-field';
import { cFormDemo } from './demos/c-form';
import { cFooterDemo } from './demos/c-footer';
import { cHelpTipDemo } from './demos/c-help-tip';
import { cLayoutDemo } from './demos/c-layout';
import { cBadgeDemo } from './demos/c-badge';
import { cBottomBarDemo } from './demos/c-bottom-bar';
import { cLogoDemo } from './demos/c-logo';
import { cModalDemo } from './demos/c-modal';
import { cDialogDemo } from './demos/c-dialog';
import { cPopoverDemo } from './demos/c-popover';
import { cResultDemo } from './demos/c-result';
import { cBreadcrumbsDemo } from './demos/c-breadcrumbs';
import { cButtonDemo } from './demos/c-button';
import { cAlertDemo } from './demos/c-alert';
import { cCardDemo } from './demos/c-card';
import { cCodeBlockDemo } from './demos/c-code-block';
import { cCodeEditorDemo } from './demos/c-code-editor';
import { cCommandPaletteDemo } from './demos/c-command-palette';
import { cDataTableDemo } from './demos/c-data-table';
import { cDashboardDemo } from './demos/c-dashboard';
import { cColumnPickerDemo } from './demos/c-column-picker';
import { cPaginationDemo } from './demos/c-pagination';
import { cTabsDemo } from './demos/c-tabs';
import { cDrawerDemo } from './demos/c-drawer';
import { cDescriptionListDemo } from './demos/c-description-list';
import { cToastDemo } from './demos/c-toast';
import { cStatCardDemo } from './demos/c-stat-card';
import { cProgressDemo } from './demos/c-progress';
import { cSparklineDemo } from './demos/c-sparkline';
import { cAccordionDemo } from './demos/c-accordion';
import { cStepsDemo } from './demos/c-steps';
import { cThemePickerDemo } from './demos/c-theme-picker';
import { cDensityPickerDemo } from './demos/c-density-picker';
import { cAnchorDemo } from './demos/c-anchor';
import { cCheckboxDemo } from './demos/c-checkbox';
import { cCheckboxGroupDemo } from './demos/c-checkbox-group';
import { cRadioDemo } from './demos/c-radio';
import { cRadioGroupDemo } from './demos/c-radio-group';
import { cSegmentedDemo } from './demos/c-segmented';
import { cKbdDemo } from './demos/c-kbd';
import { cLanguagePickerDemo } from './demos/c-language-picker';
import { cTextDemo } from './demos/c-text';
import { cTitleDemo } from './demos/c-title';
import { cLogViewerDemo } from './demos/c-log-viewer';
import { cPopconfirmDemo } from './demos/c-popconfirm';
import { cSliderDemo } from './demos/c-slider';
import { cUploadDropDemo } from './demos/c-upload-drop';
import { cSelectDemo } from './demos/c-select';
import { cDateTimePickerDemo } from './demos/c-date-time-picker';
import { cTagInputDemo } from './demos/c-tag-input';
import { cKeyValueInputDemo } from './demos/c-key-value-input';
import { cSwitchDemo } from './demos/c-switch';
import { cDropdownDemo } from './demos/c-dropdown';
import LayoutPreview from './previews/LayoutPreview.vue';
import CoverPreview from './previews/CoverPreview.vue';
import SignInPreview from './previews/SignInPreview.vue';
import { cIconDemo } from './demos/c-icon';
import { cInputDemo } from './demos/c-input';
import { cInputNumberDemo } from './demos/c-input-number';
import { cPageHeaderDemo } from './demos/c-page-header';
import { cSidebarDemo } from './demos/c-sidebar';
import { cCoverPageDemo } from './demos/c-cover-page';
import { cSignInPageDemo } from './demos/c-sign-in-page';
import { cSkeletonDemo } from './demos/c-skeleton';
import { cHeaderDemo } from './demos/c-header';
import { cSpinnerDemo } from './demos/c-spinner';
import { cLoadingDemo } from './demos/c-loading';
import { cTagDemo } from './demos/c-tag';
import { cTreeDemo } from './demos/c-tree';
import { cTreeSelectDemo } from './demos/c-tree-select';
import { cGreetingBannerDemo } from './demos/c-greeting-banner';
import { cCopyAsDemo } from './demos/c-copy-as';
import { cLedgerDemo } from './demos/c-ledger';
import { cLedgerEntryDemo } from './demos/c-ledger-entry';
import { cPersonaDemo } from './demos/c-persona';
import { cDiffViewDemo } from './demos/c-diff-view';
import { cPlayerDemo } from './demos/c-player';
import { cTerminalDemo } from './demos/c-terminal';
import { cNotificationCenterDemo } from './demos/c-notification-center';
import { cShortcutOverlayDemo } from './demos/c-shortcut-overlay';
import { cLineChartDemo } from './demos/c-line-chart';
import { cBarChartDemo } from './demos/c-bar-chart';
import { cStackedBarDemo } from './demos/c-stacked-bar';
import { cGaugeDemo } from './demos/c-gauge';
import { cHeatmapDemo } from './demos/c-heatmap';
import { cTooltipDemo } from './demos/c-tooltip';
import { cTextareaDemo } from './demos/c-textarea';
import { cTimeDemo } from './demos/c-time';
import { cEllipsisDemo } from './demos/c-ellipsis';
import { cCopyButtonDemo } from './demos/c-copy-button';
import { cBooleanIndicatorDemo } from './demos/c-boolean-indicator';
import { cAvatarDemo } from './demos/c-avatar';
import { cStackDemo } from './demos/c-stack';
import { cSpaceDemo } from './demos/c-space';
import { cSplitterDemo } from './demos/c-splitter';
import type { ComponentDemo } from './types';

/**
 * Components with a playground page. Everything else in the library still
 * appears in the menu, greyed out — the gap between "exists" and "can be
 * looked at" is the point of this app.
 */
export const DEMOS: Record<string, ComponentDemo> = {
  CLayout: cLayoutDemo,
  CBottomBar: cBottomBarDemo,
  CLogo: cLogoDemo,
  CBreadcrumbs: cBreadcrumbsDemo,
  CButton: cButtonDemo,
  CCheckbox: cCheckboxDemo,
  CCheckboxGroup: cCheckboxGroupDemo,
  CRadio: cRadioDemo,
  CRadioGroup: cRadioGroupDemo,
  CSegmented: cSegmentedDemo,
  CKbd: cKbdDemo,
  CLanguagePicker: cLanguagePickerDemo,
  CTitle: cTitleDemo,
  CText: cTextDemo,
  CLogViewer: cLogViewerDemo,
  CTree: cTreeDemo,
  CGreetingBanner: cGreetingBannerDemo,
  CCopyAs: cCopyAsDemo,
  CLedger: cLedgerDemo,
  CLedgerEntry: cLedgerEntryDemo,
  CPersona: cPersonaDemo,
  CDiffView: cDiffViewDemo,
  CPlayer: cPlayerDemo,
  CTerminal: cTerminalDemo,
  CNotificationCenter: cNotificationCenterDemo,
  CShortcutOverlay: cShortcutOverlayDemo,
  CLineChart: cLineChartDemo,
  CBarChart: cBarChartDemo,
  CStackedBar: cStackedBarDemo,
  CGauge: cGaugeDemo,
  CHeatmap: cHeatmapDemo,
  CPopconfirm: cPopconfirmDemo,
  CSlider: cSliderDemo,
  CUploadDrop: cUploadDropDemo,
  CSelect: cSelectDemo,
  CTagInput: cTagInputDemo,
  CKeyValueInput: cKeyValueInputDemo,
  CTreeSelect: cTreeSelectDemo,
  CDateTimePicker: cDateTimePickerDemo,
  CSwitch: cSwitchDemo,
  CTag: cTagDemo,
  CCard: cCardDemo,
  CAlert: cAlertDemo,
  CTooltip: cTooltipDemo,
  CHelpTip: cHelpTipDemo,
  CModal: cModalDemo,
  CDialog: cDialogDemo,
  CPopover: cPopoverDemo,
  CCommandPalette: cCommandPaletteDemo,
  CCodeBlock: cCodeBlockDemo,
  CCodeEditor: cCodeEditorDemo,
  CResult: cResultDemo,
  CDataTable: cDataTableDemo,
  CDashboard: cDashboardDemo,
  CColumnPicker: cColumnPickerDemo,
  CPagination: cPaginationDemo,
  CTabs: cTabsDemo,
  CDrawer: cDrawerDemo,
  CDescriptionList: cDescriptionListDemo,
  CToast: cToastDemo,
  CStatCard: cStatCardDemo,
  CProgress: cProgressDemo,
  CSparkline: cSparklineDemo,
  CAccordion: cAccordionDemo,
  CSteps: cStepsDemo,
  CThemePicker: cThemePickerDemo,
  CDensityPicker: cDensityPickerDemo,
  CAnchor: cAnchorDemo,
  CBadge: cBadgeDemo,
  CDropdown: cDropdownDemo,
  CCollapseTransition: cCollapseTransitionDemo,
  CConfigProvider: cConfigProviderDemo,
  CField: cFieldDemo,
  CForm: cFormDemo,
  CFooter: cFooterDemo,
  CIcon: cIconDemo,
  CInput: cInputDemo,
  CInputNumber: cInputNumberDemo,
  CPageHeader: cPageHeaderDemo,
  CSidebar: cSidebarDemo,
  CCoverPage: cCoverPageDemo,
  CSignInPage: cSignInPageDemo,
  CSkeleton: cSkeletonDemo,
  CSpinner: cSpinnerDemo,
  CLoading: cLoadingDemo,
  CTextarea: cTextareaDemo,
  CHeader: cHeaderDemo,
  CTime: cTimeDemo,
  CEllipsis: cEllipsisDemo,
  CCopyButton: cCopyButtonDemo,
  CBooleanIndicator: cBooleanIndicatorDemo,
  CAvatar: cAvatarDemo,
  CStack: cStackDemo,
  CSpace: cSpaceDemo,
  CSplitter: cSplitterDemo,
};

/** Whole-screen previews, opened with `?preview=<name>`. */
export const PREVIEWS: Record<string, Component> = {
  CLayout: LayoutPreview,
  CBottomBar: LayoutPreview,
  CFooter: LayoutPreview,
  CPageHeader: LayoutPreview,
  CSidebar: LayoutPreview,
  CHeader: LayoutPreview,
  CCoverPage: CoverPreview,
  CSignInPage: SignInPreview,
};

export interface MenuItem {
  name: string;
  hasDemo: boolean;
  /** Built, but the owner has not looked it over yet. */
  toReview: boolean;
  /** Built lately and not looked over: a red dot, not a yellow one. */
  isNew: boolean;
}

export interface MenuGroup {
  title: string;
  items: MenuItem[];
}

/**
 * Every component the library will have, grouped by what it is for, as Ant
 * Design groups them (MUI, naive-ui and Element Plus group much the same
 * way). Those with a page are done; the rest show greyed out, so the menu
 * tells how far the library is. Names follow the kit, not the design system (`CSwitch`, not Toggle). A component in the
 * code but not listed here lands in "Other".
 */
const GROUPS: { title: string; names: string[] }[] = [
  { title: 'Config', names: ['CConfigProvider'] },
  {
    title: 'General',
    names: ['CButton', 'CCopyButton', 'CIcon', 'CKbd', 'CTitle', 'CText'],
  },
  // The app's frame and every part of it, as Ant Design's Layout holds its
  // Header, Sider, Content and Footer: they only work together. Then the
  // stacks that lay out a page's own blocks, as its Layout holds Flex and
  // Space.
  {
    title: 'Layout',
    names: [
      'CLayout',
      'CHeader',
      'CLogo',
      'CSidebar',
      'CBottomBar',
      'CPageHeader',
      'CFooter',
      'CCoverPage',
      'CSignInPage',
      'CThemePicker',
      'CLanguagePicker',
      'CDensityPicker',
      'CStack',
      'CSpace',
      'CSplitter',
      'CDashboard',
    ],
  },
  {
    title: 'Navigation',
    names: [
      'CAnchor',
      'CBreadcrumbs',
      'CDropdown',
      'CTabs',
      'CPagination',
      'CSteps',
      'CCommandPalette',
    ],
  },
  {
    title: 'Data Entry',
    names: [
      'CForm',
      'CField',
      'CInput',
      'CInputNumber',
      'CTextarea',
      'CCodeEditor',
      'CSelect',
      'CTreeSelect',
      'CCheckbox',
      'CCheckboxGroup',
      'CRadio',
      'CRadioGroup',
      'CSwitch',
      'CSegmented',
      'CSlider',
      'CTagInput',
      'CKeyValueInput',
      'CDateTimePicker',
      'CUploadDrop',
    ],
  },
  {
    title: 'Data Display',
    names: [
      'CTag',
      'CBadge',
      'CAvatar',
      'CPersona',
      'CBooleanIndicator',
      'CTime',
      'CEllipsis',
      'CCard',
      'CStatCard',
      'CDescriptionList',
      'CDataTable',
      'CColumnPicker',
      'CTooltip',
      'CHelpTip',
      'CPopover',
      'CAccordion',
      'CTree',
      'CCodeBlock',
      'CDiffView',
      'CTerminal',
      'CLogViewer',
      'CPlayer',
    ],
  },
  {
    title: 'Charts',
    names: [
      'CSparkline',
      'CLineChart',
      'CBarChart',
      'CStackedBar',
      'CGauge',
      'CHeatmap',
    ],
  },
  {
    title: 'Feedback',
    names: [
      'CSpinner',
      'CLoading',
      'CSkeleton',
      'CAlert',
      'CToast',
      'CProgress',
      'CResult',
      'CModal',
      'CDialog',
      'CPopconfirm',
      'CDrawer',
      'CNotificationCenter',
    ],
  },
  {
    title: 'Patterns',
    names: ['CGreetingBanner', 'CCopyAs', 'CLedger', 'CLedgerEntry'],
  },
  {
    title: 'Other',
    names: ['CCollapseTransition', 'CShortcutOverlay'],
  },
];

/**
 * Built lately and not yet looked over by the owner: a red dot in the menu,
 * so the newest work is not lost among the older yellow ones.
 */
const NEW_TO_REVIEW = new Set<string>([]);

/** Built but not yet looked over by the owner: a yellow dot in the menu. */
const TO_REVIEW = new Set<string>([]);

function item(name: string): MenuItem {
  const isNew = NEW_TO_REVIEW.has(name);

  return {
    name,
    hasDemo: name in DEMOS,
    toReview: isNew || TO_REVIEW.has(name),
    isNew,
  };
}

const placed = new Set(GROUPS.flatMap((group) => group.names));
// A part lives on its parent's page, not in the menu.
const parts = new Set(Object.values(DEMOS).flatMap((demo) => demo.parts ?? []));

const unplaced = Object.keys(API)
  .filter((name) => !placed.has(name) && !parts.has(name))
  .sort();

export const MENU: MenuGroup[] = GROUPS.map((group) => ({
  title: group.title,
  items: [...group.names, ...(group.title === 'Other' ? unplaced : [])].map(
    item,
  ),
})).filter((group) => group.items.length > 0);

/** How many components have a page, of all planned. */
export const PROGRESS = {
  done: MENU.flatMap((group) => group.items).filter((entry) => entry.hasDemo)
    .length,
  total: MENU.flatMap((group) => group.items).length,
};
