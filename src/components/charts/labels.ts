import { computed, type ComputedRef } from 'vue';
import type { Locale } from '../../i18n/types';
import { useLocale } from '../../i18n/useLocale';
import type { ChartLabels } from '../../types/chart';

/** The charts' words in a locale, under the names a chart's `labels` gives them. */
export function chartLabels(locale: Locale): ChartLabels {
  const { chart, lineChart, stackedBar, gauge, heatmap } = locale;

  return {
    loading: locale.common.loading,
    noReading: chart.noReading,
    noData: gauge.noData,
    gaugeLimit: gauge.limit,
    lineRange: lineChart.range,
    lineEmpty: lineChart.noReadings,
    lineChart: lineChart.name,
    stackedBar: stackedBar.name,
    heatmap: heatmap.name,
    heatmapRole: heatmap.role,
    heatmapPeak: heatmap.peak,
    heatmapQuiet: heatmap.quiet,
    keysHint: chart.keysHint,
    lineRole: lineChart.role,
    stackedRole: stackedBar.role,
    resetZoom: lineChart.resetZoom,
    zoomHint: lineChart.zoomHint,
    timeRange: lineChart.timeRange,
  };
}

/**
 * A chart's words: the locale's where it stands, each replaced by the
 * chart's own `labels`. Call in setup.
 */
export function useChartLabels(
  labels: () => Partial<ChartLabels>,
): ComputedRef<ChartLabels> {
  const locale = useLocale();

  return computed(() => ({ ...chartLabels(locale.value), ...labels() }));
}
