import React from 'react';
import { Search, X, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { EntryType, PassportRequirement, Region, SortOption, FilterState } from '../types/country';

interface FiltersBarProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  sortBy: SortOption;
  setSortBy: (sort: SortOption) => void;
  totalFilteredCount: number;
  totalCount: number;
  onReset: () => void;
}

export const FiltersBar: React.FC<FiltersBarProps> = ({
  filters,
  setFilters,
  sortBy,
  setSortBy,
  totalFilteredCount,
  totalCount,
  onReset,
}) => {
  const [showAdvanced, setShowAdvanced] = React.useState(false);

  const entryTypeOptions: { value: 'all' | EntryType; label: string }[] = [
    { value: 'all', label: 'Все типы въезда' },
    { value: 'rf-passport', label: 'По паспорту РФ' },
    { value: 'visa-free', label: 'Безвизовый' },
    { value: 'visa-on-arrival', label: 'Виза по прибытии' },
    { value: 'visa-required', label: 'Нужна виза заранее' },
  ];

  const passportOptions: { value: 'all' | PassportRequirement; label: string }[] = [
    { value: 'all', label: 'Любой паспорт' },
    { value: 'internal', label: 'Можно внутренний РФ' },
    { value: 'five-year', label: 'Достаточно 5-летнего' },
    { value: 'biometric-ten-year', label: 'Только биометрический 10 лет' },
  ];

  const tagChips = [
    { id: 'all', label: 'Все теги' },
    { id: 'thai-medicine', label: '"Тайская медицина" (Декриминализована)' },
    { id: 'developed', label: '🏛️ Развитые страны' },
    { id: 'eaeu', label: '🛡️ ЕАЭС (пенсии, без патента)' },
    { id: 'rf-passport', label: '🇷🇺 Без загранпаспорта' },
    { id: 'digital-nomad', label: '💻 Digital Nomad виза' },
    { id: 'direct-flights', label: '✈️ Прямые рейсы из РФ' },
    { id: 'low-tax', label: '📉 Низкие налоги (1-5%)' },
    { id: 'easy-residence', label: '🛡️ Легкий ВНЖ' },
    { id: 'cheap-living', label: '💰 Бюджетная жизнь' },
  ];

  const regionOptions: { value: Region; label: string }[] = [
    { value: 'all', label: 'Все регионы' },
    { value: 'CIS', label: 'СНГ и Закавказье' },
    { value: 'Europe', label: 'Европа' },
    { value: 'Asia', label: 'Азия' },
    { value: 'MiddleEast', label: 'Ближний Восток' },
    { value: 'Americas', label: 'Америка' },
  ];

  const sortOptions: { value: SortOption; label: string }[] = [
    { value: 'popular', label: 'По популярности' },
    { value: 'min-budget-asc', label: 'Сначала минимальный бюджет (эконом)' },
    { value: 'flight-asc', label: 'Сначала дешевые билеты (₽)' },
    { value: 'rent-asc', label: 'Сначала доступная аренда ($)' },
    { value: 'stay-desc', label: 'По сроку безвиза (дней)' },
    { value: 'name-asc', label: 'По названию (А-Я)' },
  ];

  const isFiltered =
    Boolean(filters.searchQuery) ||
    filters.entryType !== 'all' ||
    filters.passportRequirement !== 'all' ||
    filters.region !== 'all' ||
    (filters.selectedTag && filters.selectedTag !== 'all');

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-200 dark:border-slate-800 transition">
      {/* Top Search & Primary Filters Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        {/* Search Input */}
        <div className="relative md:col-span-5">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Поиск по стране, городу или ключевым словам..."
            value={filters.searchQuery}
            onChange={(e) => setFilters((prev) => ({ ...prev, searchQuery: e.target.value }))}
            className="w-full pl-10 pr-9 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          />
          {filters.searchQuery && (
            <button
              onClick={() => setFilters((prev) => ({ ...prev, searchQuery: '' }))}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Очистить поиск"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Entry Type Select */}
        <div className="md:col-span-3">
          <select
            value={filters.entryType}
            onChange={(e) => setFilters((prev) => ({ ...prev, entryType: e.target.value as any }))}
            className="w-full py-2 px-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
          >
            {entryTypeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Passport Requirement Select */}
        <div className="md:col-span-4 flex items-center gap-2">
          <select
            value={filters.passportRequirement}
            onChange={(e) => setFilters((prev) => ({ ...prev, passportRequirement: e.target.value as any }))}
            className="flex-1 py-2 px-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
          >
            {passportOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            onClick={() => setShowAdvanced((prev) => !prev)}
            className={`p-2 rounded-xl border transition ${
              showAdvanced || filters.region !== 'all'
                ? 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-900/30 dark:border-blue-700 dark:text-blue-400'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="Дополнительные фильтры"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Advanced Drawer: Region & Sorting */}
      {showAdvanced && (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-3 transition">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Регион мира
            </label>
            <select
              value={filters.region}
              onChange={(e) => setFilters((prev) => ({ ...prev, region: e.target.value as any }))}
              className="w-full py-1.5 px-3 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              {regionOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Сортировка каталога
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full py-1.5 px-3 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Quick Tag Pills */}
      <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
        {tagChips.map((chip) => {
          const isSelected =
            (chip.id === 'all' && (!filters.selectedTag || filters.selectedTag === 'all')) ||
            filters.selectedTag === chip.id;
          return (
            <button
              key={chip.id}
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  selectedTag: chip.id === 'all' ? 'all' : chip.id,
                }))
              }
              className={`whitespace-nowrap px-3 py-1 rounded-full font-medium transition cursor-pointer ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Results Count & Reset row */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <div>
          Найдено стран:{' '}
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {totalFilteredCount}
          </span>{' '}
          из {totalCount}
        </div>

        {isFiltered && (
          <button
            onClick={onReset}
            className="flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline font-medium cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Сбросить фильтры
          </button>
        )}
      </div>
    </div>
  );
};
