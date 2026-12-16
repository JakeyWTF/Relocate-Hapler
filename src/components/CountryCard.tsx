import React from 'react';
import { Plane, Home, Clock, Heart, Sparkles, ArrowRight, ShieldCheck, FileCheck, Award } from 'lucide-react';
import { Country } from '../types/country';

interface CountryCardProps {
  country: Country;
  isFavorite: boolean;
  isCompared: boolean;
  onSelect: (country: Country) => void;
  onToggleFavorite: (countryId: string) => void;
  onToggleCompare: (countryId: string) => void;
  onCheckAiUpdates: (country: Country) => void;
}

export const CountryCard: React.FC<CountryCardProps> = ({
  country,
  isFavorite,
  isCompared,
  onSelect,
  onToggleFavorite,
  onToggleCompare,
  onCheckAiUpdates,
}) => {
  const getPassportBadgeLabel = () => {
    if (country.passportRequirement === 'internal') {
      return '🇷🇺 По паспорту РФ';
    }
    if (country.passportRequirement === 'five-year') {
      return '📘 Загранпаспорт 5 лет';
    }
    return '🔒 Биометрия 10 лет';
  };

  // Minimum economy starting budget: Flight + 1 mo min rent + $350 food buffer
  const minEconomyBudgetRub = country.minFlightCostRub + (country.housing.minEconomyRentUsd + 350) * 95;

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden">
      {/* Top Header */}
      <div className="p-4 sm:p-5 pb-3">
        <div className="flex items-start justify-between gap-3">
          {/* Flag & Titles */}
          <div className="flex items-center gap-2.5">
            <span className="text-3xl select-none filter drop-shadow-2xs">
              {country.flagEmoji}
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {country.name}
                </h3>
                <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                  {country.code}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {country.capital} · {country.currency}
              </p>
            </div>
          </div>

          {/* Action Icons (Favorite & Compare) */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => onToggleFavorite(country.id)}
              aria-label={isFavorite ? `Удалить ${country.name} из избранного` : `Добавить ${country.name} в избранное`}
              title={isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${isFavorite ? 'fill-blue-600 text-blue-600' : ''}`}
              />
            </button>
            <button
              onClick={() => onToggleCompare(country.id)}
              aria-label={isCompared ? `Удалить ${country.name} из сравнения` : `Сравнить ${country.name}`}
              title={isCompared ? 'Удалить из сравнения' : 'Сравнить'}
              className={`px-2 py-1 text-[11px] rounded-lg font-medium border transition cursor-pointer ${
                isCompared
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-[#F6F8FC] dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-[#E2E8F0] dark:border-slate-700 hover:border-blue-300'
              }`}
            >
              {isCompared ? '✓ В сравнении' : '+ Сравнить'}
            </button>
          </div>
        </div>

        {/* Clean Badges: Max 2-3 uncluttered tags */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-xs px-2.5 py-0.5 rounded-lg font-medium bg-[#EFF6FF] text-[#1E3A8A] dark:bg-blue-950/70 dark:text-blue-200 border border-blue-200/60 dark:border-blue-800">
            {country.entryTypeLabel} ({country.stayDaysWithoutVisa})
          </span>
          <span className="text-xs px-2.5 py-0.5 rounded-lg font-medium bg-[#F6F8FC] dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-[#E2E8F0] dark:border-slate-700">
            {getPassportBadgeLabel()}
          </span>
          {country.isEaeuMember && (
            <span className="text-xs px-2 py-0.5 rounded-lg font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1">
              <Award className="w-3 h-3 text-blue-600" /> ЕАЭС
            </span>
          )}
        </div>

        {/* Short Overview */}
        <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
          {country.overview}
        </p>

        {/* Key Metrics Grid */}
        <div className="mt-3.5 grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-[#F6F8FC] dark:bg-slate-800/60 border border-[#E2E8F0] dark:border-slate-800">
          {/* Flight */}
          <div className="flex flex-col">
            <span className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              <Plane className="w-3 h-3 text-blue-500" /> Авиабилеты
            </span>
            <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 mt-0.5">
              от {country.minFlightCostRub.toLocaleString('ru-RU')} ₽
            </span>
          </div>

          {/* Housing */}
          <div className="flex flex-col">
            <span className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              <Home className="w-3 h-3 text-blue-500" /> Аренда (1-кк)
            </span>
            <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 mt-0.5">
              от ${country.housing.minEconomyRentUsd}/мес
            </span>
          </div>

          {/* Min Economy Budget */}
          <div className="flex flex-col">
            <span className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              <Clock className="w-3 h-3 text-blue-500" /> Мин. старт
            </span>
            <span className="font-bold text-xs text-blue-600 dark:text-blue-400 mt-0.5">
              ~{minEconomyBudgetRub.toLocaleString('ru-RU')} ₽
            </span>
          </div>
        </div>

        {/* Ratings & Details Bar */}
        <div className="mt-2.5 flex items-center justify-between text-[11px] p-2 rounded-xl bg-[#F6F8FC] dark:bg-slate-800/40 border border-[#E2E8F0] dark:border-slate-800 text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="font-medium">Уровень жизни:</span>
            <span className="text-blue-600 dark:text-blue-400 font-bold">{country.qualityOfLifeRating || 4}/5</span>
          </div>
          {country.citizenshipSummary && (
            <div className="flex items-center gap-1">
              <span>Паспорт:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{country.citizenshipSummary.yearsToCitizenship}</span>
            </div>
          )}
        </div>
      </div>

      {/* Footer Action Buttons */}
      <div className="p-3 sm:p-4 pt-2.5 border-t border-[#E2E8F0] dark:border-slate-800/80 bg-[#F6F8FC]/50 dark:bg-slate-900/50 flex items-center justify-between gap-2">
        <button
          onClick={() => onCheckAiUpdates(country)}
          className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
          title="Проверить актуальность правил"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Проверить ИИ</span>
        </button>

        <button
          onClick={() => onSelect(country)}
          className="flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xs active:scale-95 transition cursor-pointer"
        >
          <span>Подробнее</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
