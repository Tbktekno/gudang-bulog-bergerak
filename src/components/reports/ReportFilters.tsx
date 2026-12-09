import { RotateCcw, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import {
  PRIORITY_META,
  REPORT_CATEGORIES,
  STATUS_META,
} from '@/data/mockReports';

export interface ReportFilterState {
  search: string;
  category: string;
  priority: string;
  status: string;
  dateRange: string;
}

interface ReportFiltersProps {
  filters: ReportFilterState;
  onChange: (next: ReportFilterState) => void;
  onReset: () => void;
  showCategoryFilter?: boolean;
  showStatusFilter?: boolean;
  showDateFilter?: boolean;
}

export function ReportFilters({
  filters,
  onChange,
  onReset,
  showCategoryFilter = true,
  showStatusFilter = true,
  showDateFilter = true,
}: ReportFiltersProps) {
  const hasActiveFilters = Boolean(
    filters.search.trim() ||
    filters.category ||
    filters.priority ||
    filters.status ||
    filters.dateRange,
  );

  const categoryOptions = REPORT_CATEGORIES.map((category) => ({
    value: category,
    label: category,
  }));

  const priorityOptions = (['emergency', 'high', 'medium', 'low'] as const).map(
    (key) => ({
      value: key,
      label: PRIORITY_META[key].label,
    }),
  );

  const statusOptions = (
    ['pending', 'approved', 'in_progress', 'completed', 'rejected'] as const
  ).map((key) => ({
    value: key,
    label: STATUS_META[key].label,
  }));

  const dateOptions = [
    { value: 'today', label: 'Hari Ini' },
    { value: '7d', label: '7 Hari Terakhir' },
    { value: '30d', label: '30 Hari Terakhir' },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div
          className={
            showCategoryFilter && showStatusFilter && showDateFilter
              ? 'sm:col-span-2 lg:col-span-4'
              : 'sm:col-span-2 lg:col-span-6'
          }
        >
          <label htmlFor="report-search" className="sr-only">
            Cari laporan berdasarkan ID, judul, pelapor, atau lokasi
          </label>
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-neutral-dark/45"
              aria-hidden="true"
            />
            <input
              id="report-search"
              type="search"
              value={filters.search}
              onChange={(event) =>
                onChange({ ...filters, search: event.target.value })
              }
              placeholder="Cari ID, judul laporan, pelapor, atau lokasi..."
              className="min-h-[42px] w-full rounded-xl border border-border bg-surface py-2 pl-10 pr-3.5 text-sm text-neutral-dark placeholder:text-neutral-dark/45 focus:border-primary-dark focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
        </div>

        {showCategoryFilter ? (
          <div className="lg:col-span-2">
            <Select
              id="filter-category"
              aria-label="Filter Kategori"
              value={filters.category}
              onChange={(event) =>
                onChange({ ...filters, category: event.target.value })
              }
              placeholder="Semua Kategori"
              options={categoryOptions}
            />
          </div>
        ) : null}

        <div className={showCategoryFilter ? 'lg:col-span-2' : 'lg:col-span-3'}>
          <Select
            id="filter-priority"
            aria-label="Filter Prioritas"
            value={filters.priority}
            onChange={(event) =>
              onChange({ ...filters, priority: event.target.value })
            }
            placeholder="Semua Prioritas"
            options={priorityOptions}
          />
        </div>

        {showStatusFilter ? (
          <div
            className={showCategoryFilter ? 'lg:col-span-2' : 'lg:col-span-3'}
          >
            <Select
              id="filter-status"
              aria-label="Filter Status"
              value={filters.status}
              onChange={(event) =>
                onChange({ ...filters, status: event.target.value })
              }
              placeholder="Semua Status"
              options={statusOptions}
            />
          </div>
        ) : null}

        {showDateFilter ? (
          <div
            className={
              showCategoryFilter || showStatusFilter
                ? 'lg:col-span-2'
                : 'lg:col-span-3'
            }
          >
            <Select
              id="filter-date"
              aria-label="Filter Tanggal"
              value={filters.dateRange}
              onChange={(event) =>
                onChange({ ...filters, dateRange: event.target.value })
              }
              placeholder="Semua Tanggal"
              options={dateOptions}
            />
          </div>
        ) : null}
      </div>

      {hasActiveFilters ? (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Reset Filter
          </Button>
        </div>
      ) : null}
    </div>
  );
}
