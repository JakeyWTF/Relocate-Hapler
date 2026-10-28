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
  const getEntryBadgeColor = () => {
    switch (country.entryType) {
      case 'rf-passport':
        return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20';
      case 'visa-free':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20';
      case 'visa-on-arrival':
        return 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20';
      case 'visa-required':
        return 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20';
      default:
        return 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20';
    }
  };

  const getPassportBadge = () => {
    if (country.passportRequirement === 'internal') {
      return {
        label: '🇷🇺 Внутренний паспорт РФ',
        cls: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 font-semibold',
      };
    }
    if (country.passportRequirement === 'five-year') {
      return {
        label: '📘 Достаточно 5-летнего заграна',
        cls: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
      };
    }
    return {
      label: '🔒 Биометрический 10 лет',
      cls: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800',
    };
  };

  const passportBadge = getPassportBadge();

  // Minimum economy starting budget: Flight + 1 mo min rent + $350 food buffer
  const minEconomyBudgetRub = country.minFlightCostRub + (country.housing.minEconomyRentUsd + 350) * 95;

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600/60 shadow-sm hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 overflow-hidden">
      {/* Top Header */}
      <div className="p-5 pb-4">
        <div className="flex items-start justify-between gap-3">
          {/* Flag & Titles */}
          <div className="flex items-center gap-3">
            <span className="text-3xl select-none filter drop-shadow-sm transition-transform group-hover:scale-110">
              {country.flagEmoji}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {country.name}
                </h3>
                <span className="text-xs font-mono text-slate-400 dark:text-slate-500">
                  {country.code}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {country.capital} • {country.currency}
              </p>
            </div>
          </div>

          {/* Action Icons (Favorite & Compare) */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onToggleFavorite(country.id)}
              aria-label={isFavorite ? `Удалить ${country.name} из избранного` : `Добавить ${country.name} в избранное`}
              title={isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`}
              />
            </button>
            <button
              onClick={() => onToggleCompare(country.id)}
              aria-label={isCompared ? `Удалить ${country.name} из сравнения` : `Сравнить ${country.name}`}
              title={isCompared ? 'Удалить из сравнения' : 'Сравнить'}
              className={`px-2 py-1 text-[11px] rounded-md font-medium border transition cursor-pointer ${
                isCompared
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
              }`}
            >
              {isCompared ? '✓ В сравнении' : '+ Сравнить'}
            </button>
          </div>
        </div>

        {/* Badges: Entry, Passport, EAEU & Plant Medicine */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span
            className={`text-xs px-2.5 py-0.5 rounded-full font-medium border ${getEntryBadgeColor()}`}
          >
            {country.entryTypeLabel}
          </span>
          <span
            className={`text-xs px-2.5 py-0.5 rounded-full border ${passportBadge.cls}`}
          >
            {passportBadge.label}
          </span>
          {country.isEaeuMember && (
            <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800 flex items-center gap-1">
              <Award className="w-3 h-3" /> ЕАЭС (Пенсии и работа)
            </span>
          )}
          {country.plantMedicinePolicy && (country.plantMedicinePolicy.status === 'legal' || country.plantMedicinePolicy.status === 'decriminalized') && (
            <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 flex items-center gap-1" title={country.plantMedicinePolicy.summary}>
              "Тайская медицина" ОК
            </span>
          )}
        </div>

        {/* Short Overview */}
        <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
          {country.overview}
        </p>

        {/* Key Metrics Grid */}
        <div className="mt-4 grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          {/* Flight */}
          <div className="flex flex-col">
            <span className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              <Plane className="w-3 h-3 text-sky-500" /> Авиабилеты
            </span>
            <span className="font-bold text-xs text-slate-800 dark:text-slate-200 mt-0.5">
              от {country.minFlightCostRub.toLocaleString('ru-RU')} ₽
            </span>
          </div>

          {/* Housing */}
          <div className="flex flex-col">
            <span className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              <Home className="w-3 h-3 text-emerald-500" /> Аренда (эконом)
            </span>
            <span className="font-bold text-xs text-slate-800 dark:text-slate-200 mt-0.5">
              от ${country.housing.minEconomyRentUsd}/мес
            </span>
          </div>

          {/* Min Economy Budget */}
          <div className="flex flex-col">
            <span className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              <Clock className="w-3 h-3 text-indigo-500" /> Мин. старт
            </span>
            <span className="font-bold text-xs text-blue-600 dark:text-blue-400 mt-0.5">
              ~{minEconomyBudgetRub.toLocaleString('ru-RU')} ₽
            </span>
          </div>
        </div>

        {/* Mini highlights & 5-Star Ratings */}
        <div className="mt-3 grid grid-cols-2 gap-2 p-2 rounded-xl bg-amber-50/50 dark:bg-slate-800/40 border border-amber-200/50 dark:border-slate-700/50 text-[11px]">
          <div>
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-semibold mb-0.5">
              <span>Уровень жизни:</span>
              <span className="text-amber-600 dark:text-amber-400 font-bold">{country.qualityOfLifeRating || 4}/5</span>
            </div>
            <div className="flex items-center text-xs text-amber-400 tracking-tighter">
              {Array.from({ length: 5 }).map((_, i) => (
                <span key={i} className={i < Math.round(country.qualityOfLifeRating || 4) ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700'}>
                  ★
                </span>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-semibold mb-0.5" title="Уровень свобод и прав (1 = КНДР, 5 = США/ЕС)">
              <span>Свобода и права:</span>
              <span className="text-indigo-600 dark:text-indigo-400 font-bold">{country.freedomRating || 4}/5</span>
            </div>
            <div className="flex items-center text-xs text-indigo-400 tracking-tighter">
              {Array.from({ length: 5 }).map((_, i) => (
                <span key={i} className={i < Math.round(country.freedomRating || 4) ? 'text-indigo-400' : 'text-slate-300 dark:text-slate-700'}>
                  ★
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Citizenship & Legal Highlights */}
        {country.citizenshipSummary && (
          <div className="mt-2 text-[11px] p-2 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-900/40 flex items-center justify-between text-slate-700 dark:text-slate-300">
            <span className="font-semibold flex items-center gap-1">
              🏛️ Гражданство: <strong className="text-blue-600 dark:text-blue-400">{country.citizenshipSummary.yearsToCitizenship}</strong>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300 font-bold">
              {country.citizenshipSummary.dualCitizenshipAllowed ? '✓ 2-й паспорт ОК' : '1 паспорт'}
            </span>
          </div>
        )}
      </div>

      {/* Footer Action Buttons */}
      <div className="p-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between gap-2">
        <button
          onClick={() => onCheckAiUpdates(country)}
          className="flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
          title="Проверить актуальность законов и правил через ИИ"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          <span>Проверить ИИ</span>
        </button>

        <button
          onClick={() => onSelect(country)}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/20 active:scale-95 transition cursor-pointer"
        >
          <span>Подробнее</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
