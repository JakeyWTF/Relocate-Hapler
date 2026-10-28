import React from 'react';
import { X, Trash2, ArrowRight } from 'lucide-react';
import { Country } from '../types/country';

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  comparedCountries: Country[];
  onRemoveFromCompare: (countryId: string) => void;
  onSelectCountry: (country: Country) => void;
  onClearCompare: () => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  isOpen,
  onClose,
  comparedCountries,
  onRemoveFromCompare,
  onSelectCountry,
  onClearCompare,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-5 sm:p-7 max-h-[92vh] flex flex-col transition-all">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
          <div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">
              Сравнение выбранных стран ({comparedCountries.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Наглядное сравнение условий въезда, паспортов, стоимости перелета и жилья
            </p>
          </div>
          <div className="flex items-center gap-2">
            {comparedCountries.length > 0 && (
              <button
                onClick={onClearCompare}
                className="text-xs text-slate-500 hover:text-rose-500 font-medium px-2 py-1"
              >
                Очистить
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Table */}
        <div className="flex-1 overflow-y-auto py-4">
          {comparedCountries.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Список сравнения пуст
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Нажмите «+ Сравнить» на карточке любой страны в каталоге.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800">
                    <th className="py-3 px-3 font-semibold text-slate-400 dark:text-slate-500 w-44">
                      Параметр
                    </th>
                    {comparedCountries.map((c) => (
                      <th key={c.id} className="py-3 px-4 min-w-[200px]">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{c.flagEmoji}</span>
                            <div>
                              <div className="font-bold text-sm text-slate-900 dark:text-white">
                                {c.name}
                              </div>
                              <div className="text-[10px] text-slate-400">{c.capital}</div>
                            </div>
                          </div>
                          <button
                            onClick={() => onRemoveFromCompare(c.id)}
                            className="p-1 text-slate-400 hover:text-rose-500"
                            title="Убрать из сравнения"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {/* Entry Type */}
                  <tr>
                    <td className="py-3 px-3 font-bold text-slate-500">Тип въезда</td>
                    {comparedCountries.map((c) => (
                      <td key={c.id} className="py-3 px-4 font-semibold text-blue-600 dark:text-blue-400">
                        {c.entryTypeLabel}
                      </td>
                    ))}
                  </tr>

                  {/* Passport requirement */}
                  <tr>
                    <td className="py-3 px-3 font-bold text-slate-500">Требуемый паспорт</td>
                    {comparedCountries.map((c) => (
                      <td key={c.id} className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                        {c.passportLabel}
                      </td>
                    ))}
                  </tr>

                  {/* Stay duration */}
                  <tr>
                    <td className="py-3 px-3 font-bold text-slate-500">Срок без визы</td>
                    {comparedCountries.map((c) => (
                      <td key={c.id} className="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">
                        {c.stayDaysWithoutVisa}
                      </td>
                    ))}
                  </tr>

                  {/* Flight price */}
                  <tr>
                    <td className="py-3 px-3 font-bold text-slate-500">Авиабилеты из РФ</td>
                    {comparedCountries.map((c) => (
                      <td key={c.id} className="py-3 px-4 font-extrabold text-emerald-600 dark:text-emerald-400">
                        от {c.minFlightCostRub.toLocaleString('ru-RU')} ₽
                      </td>
                    ))}
                  </tr>

                  {/* Rent */}
                  <tr>
                    <td className="py-3 px-3 font-bold text-slate-500">Аренда 1-к квартиры</td>
                    {comparedCountries.map((c) => (
                      <td key={c.id} className="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">
                        ${c.housing.averageRentUsd} / мес ({c.housing.currencyLocal})
                      </td>
                    ))}
                  </tr>

                  {/* Direct flights */}
                  <tr>
                    <td className="py-3 px-3 font-bold text-slate-500">Прямые рейсы</td>
                    {comparedCountries.map((c) => (
                      <td key={c.id} className="py-3 px-4 text-slate-700 dark:text-slate-300">
                        {c.tags.includes('direct-flights') ? '✅ Есть прямые рейсы' : '✈️ С пересадкой'}
                      </td>
                    ))}
                  </tr>

                  {/* Tax & Business */}
                  <tr>
                    <td className="py-3 px-3 font-bold text-slate-500">Налоги и ИП</td>
                    {comparedCountries.map((c) => (
                      <td key={c.id} className="py-3 px-4 text-slate-700 dark:text-slate-300">
                        {c.tags.includes('low-tax')
                          ? '🌟 Льготные ставки (1-5% оборот)'
                          : 'Стандартная шкала налогообложения'}
                      </td>
                    ))}
                  </tr>

                  {/* Actions */}
                  <tr>
                    <td className="py-4 px-3"></td>
                    {comparedCountries.map((c) => (
                      <td key={c.id} className="py-4 px-4">
                        <button
                          onClick={() => {
                            onClose();
                            onSelectCountry(c);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                        >
                          <span>Карточка страны</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
