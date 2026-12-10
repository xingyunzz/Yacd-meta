import { t } from '~/i18n/en';
import { CONNECTION_COLUMNS, type ConnectionColumn } from '~/modules/connections/utils';

import s from './ConnectionSettingsModal.module.scss';

type Props = {
  visibleColumns: ConnectionColumn[];
  setColumns: (ids: string[]) => void;
  addColumn: (id: string) => void;
  removeColumn: (id: string) => void;
};

export function ColumnsEditor({ visibleColumns, setColumns, addColumn, removeColumn }: Props) {
  const visibleIds = visibleColumns.map((column) => column.id);
  const hiddenColumns = CONNECTION_COLUMNS.filter((column) => !visibleIds.includes(column.id));

  function moveColumn(index: number, offset: -1 | 1) {
    const target = index + offset;
    if (target < 0 || target >= visibleIds.length) return;
    const next = [...visibleIds];
    [next[index], next[target]] = [next[target], next[index]];
    setColumns(next);
  }

  return (
    <ul className={s.columnList}>
      {[...visibleColumns, ...hiddenColumns].map(({ id, labelKey }, index) => {
        const visible = index < visibleIds.length;
        const label = t(labelKey);
        return (
          <li key={id}>
            <label>
              <input
                type="checkbox"
                checked={visible}
                onChange={(event) =>
                  event.currentTarget.checked ? addColumn(id) : removeColumn(id)
                }
              />
              {label}
            </label>
            {visible && (
              <>
                <button
                  type="button"
                  className={s.ghostBtn}
                  aria-label={t('move_column_up', { column: label })}
                  disabled={index === 0}
                  onClick={() => moveColumn(index, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className={s.ghostBtn}
                  aria-label={t('move_column_down', { column: label })}
                  disabled={index === visibleIds.length - 1}
                  onClick={() => moveColumn(index, 1)}
                >
                  ↓
                </button>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
