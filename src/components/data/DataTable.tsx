import { type ReactNode, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchInput } from './SearchInput';
import { Pagination } from './Pagination';
import { strings } from '@/strings';
import { cn } from '@/lib/cn';

export interface Column<T> {
  key: string;
  header: string;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'right';
  render: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
}

interface Props<T> {
  rows: T[];
  columns: Column<T>[];
  getRowId: (row: T) => string;
  pageSize?: number;
  searchKeys?: (keyof T)[];
  searchValues?: (row: T) => (string | null | undefined)[];
  onRowClick?: (row: T) => void;
  toolbar?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function DataTable<T>({
  rows,
  columns,
  getRowId,
  pageSize = 10,
  searchKeys,
  searchValues,
  onRowClick,
  toolbar,
  emptyTitle,
  emptyDescription,
}: Props<T>) {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [desc, setDesc] = useState(false);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if ((!searchKeys && !searchValues) || !query.trim()) return rows;
    const q = query.trim().toLowerCase();
    return rows.filter((row) =>
      searchKeys?.some((key) => String(row[key] ?? '').toLowerCase().includes(q)) ||
      searchValues?.(row).some((value) => value?.toLowerCase().includes(q)),
    );
  }, [rows, searchKeys, searchValues, query]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const col = columns.find((c) => c.key === sortKey);
    if (!col) return filtered;
    const value = (row: T) =>
      col.sortValue ? col.sortValue(row) : String((row as Record<string, unknown>)[col.key] ?? '');
    return [...filtered].sort((a, b) => {
      const av = value(a);
      const bv = value(b);
      const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv));
      return desc ? -cmp : cmp;
    });
  }, [filtered, sortKey, desc, columns]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, pageCount);
  const start = (current - 1) * pageSize;
  const visible = sorted.slice(start, start + pageSize);

  function toggleSort(key: string) {
    if (sortKey === key) {
      setDesc((d) => !d);
    } else {
      setSortKey(key);
      setDesc(false);
    }
    setPage(1);
  }

  return (
    <div className="flex flex-col gap-4">
      {(searchKeys || searchValues || toolbar) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">{toolbar}</div>
          {(searchKeys || searchValues) && (
            <SearchInput
              value={query}
              onChange={(v) => {
                setQuery(v);
                setPage(1);
              }}
              className="w-full sm:w-64"
            />
          )}
        </div>
      )}

      {sorted.length === 0 ? (
        <EmptyState
          title={query.trim() ? strings.common.noResults : (emptyTitle ?? strings.common.noResults)}
          description={query.trim() ? strings.common.noResultsHint : emptyDescription}
        />
      ) : (
        <>
          <div className="-mx-1 overflow-x-auto px-1">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-card-line border-b">
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      scope="col"
                      style={{ width: col.width }}
                      className={cn(
                        'text-soft pb-3 text-xs font-medium tracking-wide uppercase',
                        col.align === 'right' ? 'text-right' : 'text-left',
                      )}
                    >
                      {col.sortable ? (
                        <button
                          onClick={() => toggleSort(col.key)}
                          className={cn(
                            'hover:text-text inline-flex items-center gap-1 text-xs tracking-wide uppercase transition-colors duration-200',
                            col.align === 'right' && 'flex-row-reverse',
                          )}
                        >
                          {col.header}
                          {sortKey === col.key ? (
                            desc ? (
                              <ArrowDown className="size-3" />
                            ) : (
                              <ArrowUp className="size-3" />
                            )
                          ) : (
                            <ChevronsUpDown className="size-3 opacity-50" />
                          )}
                        </button>
                      ) : (
                        col.header
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr
                    key={getRowId(row)}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn(
                      'border-card-line/70 border-b last:border-0',
                      onRowClick && 'hover:bg-raised cursor-pointer transition-colors duration-200',
                    )}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn('py-3.5 pr-4', col.align === 'right' && 'pr-0 text-right')}
                      >
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-soft text-xs">
              {strings.common.showing} {start + 1} {strings.common.to}{' '}
              {Math.min(start + pageSize, sorted.length)} {strings.common.of} {sorted.length}{' '}
              {strings.common.entries}
            </p>
            <Pagination page={current} pageCount={pageCount} onChange={setPage} />
          </div>
        </>
      )}
    </div>
  );
}
