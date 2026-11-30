import type { TableColumn } from '../../types/table';

/**
 * A table's lead column: the first one shown with a heading that is not the
 * row's actions. It names the row, so the column picker never hides it, and
 * it carries the row's link or button when the row opens something.
 */
export function leadColumn<Row>(
  columns: readonly TableColumn<Row>[],
): TableColumn<Row> | undefined {
  return columns.find(
    (column) => column.label && column.type !== 'actions' && !column.hidden,
  );
}
