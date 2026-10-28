import React, { useState } from 'react';
import {
  X,
  Plane,
  Home,
  CreditCard,
  Send,
  Briefcase,
  CheckSquare,
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
  Plus,
  Sparkles,
  Calculator,
  RefreshCw,
  Compass,
  Award,
  PawPrint,
  Car,
} from 'lucide-react';
import { Country, Vacancy, LegalizationMethod } from '../types/country';
import { calculateRelocationBudget } from '../utils/filterCountries';
import { BudgetCalculatorModal } from './BudgetCalculatorModal';
import { EaeuDetailModal, EaeuTopic } from './EaeuDetailModal';
import { LegalizationDetailModal } from './LegalizationDetailModal';

interface CountryDetailModalProps {
  country: Country | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenAiChat: (country: Country) => void;
  onCheckAiUpdates: (country: Country) => void;
  checkedDocs: Record<string, boolean>;
  onToggleDoc: (docId: string) => void;
  onResetDocs: (countryId: string) => void;
  onOpenAddVacancy: (country: Country) => void;
  vacancies: Vacancy[];
  onOpenVisaRunMap?: () => void;
}

export const CountryDetailModal: React.FC<CountryDetailModalProps> = ({
  country,
  isOpen,
  onClose,
  onOpenAiChat,
  onCheckAiUpdates,
  checkedDocs,
  onToggleDoc,
  onResetDocs,
  onOpenAddVacancy,
  vacancies,
  onOpenVisaRunMap,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'borders' | 'visarun' | 'eaeu' | 'checklist' | 'legal' | 'banks' | 'housing' | 'chats' | 'jobs'>('overview');
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);

  // EAEU and Legalization Modal States
  const [isEaeuModalOpen, setIsEaeuModalOpen] = useState(false);
  const [eaeuModalTopic, setEaeuModalTopic] = useState<EaeuTopic>('all');
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);
  const [selectedLegalMethod, setSelectedLegalMethod] = useState<LegalizationMethod | null>(null);

  // Budget Calculator state inside housing tab
  const [calcAdults, setCalcAdults] = useState(1);
  const [calcMonths, setCalcMonths] = useState(2);
  const [calcDeposit, setCalcDeposit] = useState(1);
  const [calcLifestyle, setCalcLifestyle] = useState<'budget' | 'comfortable' | 'premium'>('budget');
  const [calcIncludePets, setCalcIncludePets] = useState(false);

  if (!isOpen || !country) return null;

  // Checklist statistics
  const totalDocs = country.checklist.length;
  const completedDocs = country.checklist.filter((item) => checkedDocs[item.id]).length;
  const progressPercent = totalDocs > 0 ? Math.round((completedDocs / totalDocs) * 100) : 0;

  // Filter vacancies for this country
  const countryVacancies = vacancies.filter((v) => v.countryId === country.id);

  // Budget calculation using economy rent as base if budget lifestyle selected
  const baseRentForCalc = calcLifestyle === 'budget' ? country.housing.minEconomyRentUsd : country.housing.averageRentUsd;
  const budget = calculateRelocationBudget({
    flightCostRub: country.minFlightCostRub,
    rentCostUsd: baseRentForCalc,
    usdToRubRate: 95,
    adultCount: calcAdults,
    monthsBuffer: calcMonths,
    depositMonths: calcDeposit,
    legalizationCostUsd: country.isEaeuMember ? 50 : 250,
    includePets: calcIncludePets,
    lifestyle: calcLifestyle,
  });

  const borderCount = country.landBorderRoutes?.length || 0;

  const tabs = [
    { id: 'overview', label: 'Въезд и перелет', icon: Plane },
    { id: 'borders', label: `Сухопутные КПП (${borderCount})`, icon: Car },
    { id: 'visarun', label: 'Визараны и риски', icon: Compass },
    { id: 'eaeu', label: 'ЕАЭС и Питомец', icon: Award },
    { id: 'checklist', label: `Чек-лист (${completedDocs}/${totalDocs})`, icon: CheckSquare },
    { id: 'legal', label: 'ВНЖ и легализация', icon: ShieldCheck },
    { id: 'banks', label: 'Банки и карты', icon: CreditCard },
    { id: 'housing', label: 'Жилье и бюджет', icon: Home },
    { id: 'chats', label: 'Telegram-чаты', icon: Send },
    { id: 'jobs', label: `Вакансии (${countryVacancies.length})`, icon: Briefcase },
  ] as const;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-all">
        {/* Modal Header */}
        <div className="p-4 sm:p-6 pb-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-b from-slate-50/70 to-white dark:from-slate-800/40 dark:to-slate-900 flex-shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="text-4xl select-none filter drop-shadow-sm">
                {country.flagEmoji}
              </span>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                    {country.name}
                  </h2>
                  <span className="text-sm font-medium text-slate-400 dark:text-slate-500">
                    ({country.nameEn})
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
                    {country.entryTypeLabel}
                  </span>
                  {country.isEaeuMember && (
                    <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-300">
                      🛡️ Член ЕАЭС
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Столица: <strong className="text-slate-700 dark:text-slate-300">{country.capital}</strong> • Валюта: <strong className="text-slate-700 dark:text-slate-300">{country.currency}</strong> • Язык: {country.language}
                </p>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
              <button
                onClick={() => setIsBudgetModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition cursor-pointer"
                title="Рассчитать подробную смету переезда"
              >
                <Calculator className="w-3.5 h-3.5 text-emerald-500" />
                <span>Калькулятор бюджета</span>
              </button>

              <button
                onClick={() => onCheckAiUpdates(country)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 transition cursor-pointer"
                title="Проверить актуальность законов и правил через Gemini"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                <span>Проверить ИИ</span>
              </button>

              <button
                onClick={() => onOpenAiChat(country)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition cursor-pointer"
                title="Задать вопрос ИИ по этой стране"
              >
                <span>Спросить ИИ</span>
              </button>

              <button
                onClick={onClose}
                aria-label="Закрыть окно"
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none border-t border-slate-100 dark:border-slate-800 pt-3">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap transition cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1: OVERVIEW & ENTRY */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {country.importantNotesForRf.length > 0 && (
                <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-4">
                  <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-sm mb-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Критически важно для граждан РФ (2026):
                  </div>
                  <ul className="space-y-1.5 text-xs text-amber-900 dark:text-amber-200/90 list-disc list-inside">
                    {country.importantNotesForRf.map((note, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {note}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 5-Star Ratings: Quality of Life & Freedom */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800/80 border border-amber-200/80 dark:border-slate-700">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-amber-500 text-white rounded-2xl shadow-sm">
                    <span className="text-xl">⭐</span>
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                      Уровень жизни
                    </span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xl font-black text-slate-900 dark:text-white">
                        {country.qualityOfLifeRating || 4.0} / 5.0
                      </span>
                      <div className="flex text-amber-400 text-sm">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} className={i < Math.round(country.qualityOfLifeRating || 4) ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700'}>
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-sm">
                    <span className="text-xl">🗽</span>
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block" title="1 = Уровень Северной Кореи, 5 = Уровень США/ЕС">
                      Свобода и права (1=КНДР, 5=США)
                    </span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xl font-black text-slate-900 dark:text-white">
                        {country.freedomRating || 4.0} / 5.0
                      </span>
                      <div className="flex text-indigo-400 text-sm">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} className={i < Math.round(country.freedomRating || 4) ? 'text-indigo-400' : 'text-slate-300 dark:text-slate-700'}>
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Citizenship Summary Banner */}
              {country.citizenshipSummary && (
                <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-sm text-blue-950 dark:text-blue-200 flex items-center gap-2">
                      <span>🏛️</span> Путь к паспорту и гражданству {country.name}
                    </h4>
                    <p className="text-xs text-blue-800 dark:text-blue-300/90 mt-1">
                      {country.citizenshipSummary.keyRequirements}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-center flex-shrink-0">
                    <span className="text-xs font-bold px-3 py-1 rounded-xl bg-blue-600 text-white shadow-xs">
                      {country.citizenshipSummary.yearsToCitizenship}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-white dark:bg-slate-800 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-700">
                      {country.citizenshipSummary.dualCitizenshipAllowed ? '✓ Двойное гражданство ОК' : '⚠️ 1 гражданство'}
                    </span>
                  </div>
                </div>
              )}

              {/* Plant Medicine Policy Banner */}
              {country.plantMedicinePolicy && (
                <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  country.plantMedicinePolicy.status === 'legal' || country.plantMedicinePolicy.status === 'decriminalized'
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/80'
                    : country.plantMedicinePolicy.status === 'strict_illegal'
                    ? 'bg-rose-50/80 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/80'
                    : 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800/80'
                }`}>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                        Законодательство: "Традиционная тайская медицина" / Растительная политика
                      </h4>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                      {country.plantMedicinePolicy.summary}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {country.plantMedicinePolicy.details}
                    </p>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-xl whitespace-nowrap self-start sm:self-center ${country.plantMedicinePolicy.badgeColor}`}>
                    {country.plantMedicinePolicy.statusLabel}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                  <h4 className="text-xs uppercase tracking-wider font-bold text-slate-400 dark:text-slate-500 mb-2">
                    Правила въезда и пребывания
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-slate-500 dark:text-slate-400">Тип въезда:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{country.entryTypeLabel}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-slate-500 dark:text-slate-400">Срок без визы:</span>
                      <span className="font-bold text-blue-600 dark:text-blue-400">{country.stayDaysWithoutVisa}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500 dark:text-slate-400">Требуемый паспорт:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{country.passportLabel}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                  <h4 className="text-xs uppercase tracking-wider font-bold text-slate-400 dark:text-slate-500 mb-2">
                    Авиаперелет из РФ
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-slate-500 dark:text-slate-400">Ориентир цены:</span>
                      <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                        от {country.minFlightCostRub.toLocaleString('ru-RU')} ₽
                      </span>
                    </div>
                    <div className="py-1">
                      <span className="text-slate-500 dark:text-slate-400 text-xs block mb-1">Маршруты и стыковки:</span>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                        {country.flightRouteInfo}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30">
                <h4 className="text-xs uppercase tracking-wider font-bold text-blue-800 dark:text-blue-300 mb-1">
                  Общая характеристика направления
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {country.overview}
                </p>
              </div>
            </div>
          )}

          {/* TAB BORDERS: LAND BORDER ROUTES */}
          {activeTab === 'borders' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 mb-2">
                  <Car className="w-5 h-5 text-indigo-500" />
                  <h4 className="font-bold text-base text-slate-900 dark:text-white">
                    Сухопутные маршруты и границы ({country.name})
                  </h4>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Актуальные пункты пропуска, условия пересечения на автомобиле, автобусе или поезде, списки необходимых документов и информация о загруженности КПП.
                </p>
              </div>

              {!country.landBorderRoutes || country.landBorderRoutes.length === 0 ? (
                <div className="py-10 text-center rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/50 p-6">
                  <Car className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                  <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                    Прямые сухопутные маршруты ограниченны или отсутствуют
                  </p>
                  <p className="text-xs text-amber-800 dark:text-amber-300 mt-1 max-w-md mx-auto">
                    Въезд в {country.name} рекомендуется осуществлять регулярными авиарейсами или с транзитом через третьи страны.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {country.landBorderRoutes.map((route) => (
                    <div
                      key={route.id}
                      className="p-5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-xs space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-700/60 pb-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h5 className="font-bold text-base text-slate-900 dark:text-white">
                              {route.name}
                            </h5>
                            <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                              {route.fromCountry} ➔ {route.toCountry}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Способ перемещения: <strong className="text-slate-700 dark:text-slate-300">{route.crossingTypeLabel}</strong>
                          </p>
                        </div>

                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full self-start sm:self-center ${
                            route.status === 'open'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300'
                              : route.status === 'restricted'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-300'
                          }`}
                        >
                          {route.statusLabel}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {route.description}
                      </p>

                      {route.queueNotes && (
                        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-200">
                          <strong>⏱ Загруженность и очереди:</strong> {route.queueNotes}
                        </div>
                      )}

                      <div className="pt-2">
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1.5">
                          Требования и необходимые документы:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {route.requirements.map((req, rIdx) => (
                            <span
                              key={rIdx}
                              className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700/80 text-slate-800 dark:text-slate-200 font-medium"
                            >
                              ✓ {req}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Multi-Country Overland Transit Corridors */}
              {country.multiCountryCorridors && country.multiCountryCorridors.length > 0 && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🗺️</span>
                    <div>
                      <h4 className="font-bold text-base text-slate-900 dark:text-white">
                        Мульти-страновые сухопутные транзитные коридоры (3+ страны)
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Сквозные маршруты через несколько государств с условиями транзита, визами и правилами въезда.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {country.multiCountryCorridors.map((corridor) => (
                      <div
                        key={corridor.id}
                        className="p-5 rounded-2xl bg-gradient-to-br from-indigo-50/60 to-blue-50/40 dark:from-slate-800 dark:to-slate-800/90 border border-indigo-200/80 dark:border-indigo-900/60 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-indigo-100 dark:border-indigo-950 pb-3">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-lg font-bold text-indigo-900 dark:text-indigo-200">
                                {corridor.flagChain}
                              </span>
                              <h5 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                                {corridor.title}
                              </h5>
                            </div>
                            <p className="text-xs text-indigo-700 dark:text-indigo-300 font-medium mt-1">
                              Цепочка стран: {corridor.countriesChain.join(' ➔ ')}
                            </p>
                          </div>
                          <span className="text-xs font-bold px-3 py-1 rounded-xl bg-indigo-600 text-white shadow-xs self-start sm:self-center">
                            ⏱ {corridor.estimatedHours}
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          {corridor.description}
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/60">
                            <strong className="block text-indigo-900 dark:text-indigo-300 mb-1 font-bold">
                              📄 Транзитные визы и правила:
                            </strong>
                            <ul className="space-y-1 list-disc list-inside text-slate-700 dark:text-slate-300">
                              {corridor.transitVisasRequired.map((vNote, vIdx) => (
                                <li key={vIdx}>{vNote}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/60">
                            <strong className="block text-indigo-900 dark:text-indigo-300 mb-1 font-bold">
                              🚘 Ключевые КПП и автостраховки:
                            </strong>
                            <p className="text-slate-700 dark:text-slate-300 mb-1">
                              <strong>КПП:</strong> {corridor.keyCheckpoints.join(' • ')}
                            </p>
                            <p className="text-slate-600 dark:text-slate-400 text-[11px]">
                              <strong>Страховки:</strong> {corridor.vehicleRules}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: VISARUN PERSPECTIVES */}
          {activeTab === 'visarun' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2.5">
                    <Compass className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <h4 className="font-bold text-base text-slate-900 dark:text-white">
                      Перспективы и анализ визаранов (Visa-run)
                    </h4>
                  </div>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                      country.visaRunPerspective.allowed
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                        : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                    }`}
                  >
                    {country.visaRunPerspective.status}
                  </span>
                </div>

                <div className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  <div>
                    <strong className="text-slate-900 dark:text-white block mb-1">
                      Практика пересечения границы:
                    </strong>
                    <p className="leading-relaxed">{country.visaRunPerspective.description}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-amber-900 dark:text-amber-200">
                    <strong className="block mb-0.5 font-bold">⚠️ Риски:</strong>
                    {country.visaRunPerspective.risks}
                  </div>

                  <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/50 text-blue-900 dark:text-blue-200">
                    <strong className="block mb-0.5 font-bold">💡 Рекомендация:</strong>
                    {country.visaRunPerspective.recommendations}
                  </div>

                  {onOpenVisaRunMap && (
                    <div className="pt-2">
                      <button
                        onClick={onOpenVisaRunMap}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 hover:from-indigo-700 hover:to-blue-700 text-white font-bold text-xs sm:text-sm shadow-md transition cursor-pointer"
                      >
                        <Compass className="w-4 h-4 text-white animate-spin-slow" />
                        <span>🗺️ Открыть интерактивную карту визаранов для {country.name}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: EAEU & PET TRANSPORT */}
          {activeTab === 'eaeu' && (
            <div className="space-y-6">
              {/* EAEU Section */}
              {country.isEaeuMember && country.eaeuPrivileges ? (
                <div className="p-5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-indigo-900 dark:text-indigo-200 font-bold text-base">
                    <div className="flex items-center gap-2.5">
                      <Award className="w-5 h-5 text-indigo-600" />
                      <span>Преимущества договора ЕАЭС (Евразийский экономический союз)</span>
                    </div>
                    <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold bg-indigo-100 dark:bg-indigo-900/60 px-2.5 py-1 rounded-lg">
                      💡 Нажмите на любой раздел для деталей
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <div
                      onClick={() => {
                        setEaeuModalTopic('workWithoutPermit');
                        setIsEaeuModalOpen(true);
                      }}
                      className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/60 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-md transition cursor-pointer group"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <strong className="text-indigo-700 dark:text-indigo-300 font-bold group-hover:text-indigo-600">
                          💼 Работа без патентов
                        </strong>
                        <span className="text-[10px] text-indigo-500 font-bold underline">Подробнее ➔</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 text-xs">
                        {country.eaeuPrivileges.workWithoutPermit}
                      </p>
                    </div>

                    <div
                      onClick={() => {
                        setEaeuModalTopic('pensionTransfer');
                        setIsEaeuModalOpen(true);
                      }}
                      className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/60 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-md transition cursor-pointer group"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <strong className="text-indigo-700 dark:text-indigo-300 font-bold group-hover:text-indigo-600">
                          💰 Перевод и выплата пенсий
                        </strong>
                        <span className="text-[10px] text-indigo-500 font-bold underline">Подробнее ➔</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 text-xs">
                        {country.eaeuPrivileges.pensionTransfer}
                      </p>
                    </div>

                    <div
                      onClick={() => {
                        setEaeuModalTopic('medicalCare');
                        setIsEaeuModalOpen(true);
                      }}
                      className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/60 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-md transition cursor-pointer group"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <strong className="text-indigo-700 dark:text-indigo-300 font-bold group-hover:text-indigo-600">
                          🏥 Медицинское обслуживание
                        </strong>
                        <span className="text-[10px] text-indigo-500 font-bold underline">Подробнее ➔</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 text-xs">
                        {country.eaeuPrivileges.medicalCare}
                      </p>
                    </div>

                    <div
                      onClick={() => {
                        setEaeuModalTopic('simplifiedPets');
                        setIsEaeuModalOpen(true);
                      }}
                      className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/60 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-md transition cursor-pointer group"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <strong className="text-indigo-700 dark:text-indigo-300 font-bold group-hover:text-indigo-600">
                          🐾 Упрощенный ввоз питомцев
                        </strong>
                        <span className="text-[10px] text-indigo-500 font-bold underline">Подробнее ➔</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 text-xs">
                        {country.eaeuPrivileges.simplifiedPets}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                  ℹ️ Страна не является членом ЕАЭС. Действуют стандартные международные миграционные правила и требования к трудоустройству.
                </div>
              )}

              {/* Pet Transport Section */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center gap-2.5 font-bold text-base text-slate-900 dark:text-white">
                  <PawPrint className="w-5 h-5 text-emerald-600" />
                  <span>Правила перевозки и ввоза домашних животных (собаки, кошки)</span>
                </div>

                <div className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  <div className="flex items-center justify-between py-1 border-b border-slate-200 dark:border-slate-700">
                    <span className="text-slate-500">Микрочип (ISO 11784/11785):</span>
                    <strong className="text-slate-900 dark:text-white">{country.petTransport.microchipRequired ? 'Обязательно (ставится до прививки)' : 'Рекомендуется'}</strong>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-slate-200 dark:border-slate-700">
                    <span className="text-slate-500">Вакцина от бешенства:</span>
                    <strong className="text-slate-900 dark:text-white">{country.petTransport.rabiesVaccine}</strong>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-slate-200 dark:border-slate-700">
                    <span className="text-slate-500">Тест на антитела (титры):</span>
                    <strong className={country.petTransport.titersRequired ? 'text-amber-600 font-bold' : 'text-emerald-600 font-bold'}>
                      {country.petTransport.titersRequired ? 'Требуется лабораторный тест' : 'Не требуется'}
                    </strong>
                  </div>
                  <div className="py-1">
                    <span className="text-slate-500 block mb-1">Тип ветеринарного документа:</span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{country.petTransport.certificateType}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 text-xs text-blue-900 dark:text-blue-200 mt-2">
                    <strong>📌 Примечание ветеринара:</strong> {country.petTransport.notes}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CHECKLIST */}
          {activeTab === 'checklist' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Чек-лист документов ДО вылета из РФ
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Отметьте подготовленные документы. Прогресс сохраняется автоматически.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                      {progressPercent}% готово
                    </span>
                    <div className="w-28 h-2 rounded-full bg-slate-200 dark:bg-slate-700 mt-1 overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                  <button
                    onClick={() => onResetDocs(country.id)}
                    className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    title="Сбросить отметки"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {country.checklist.map((item) => {
                  const isChecked = Boolean(checkedDocs[item.id]);
                  return (
                    <label
                      key={item.id}
                      className={`flex items-start gap-3 p-3.5 rounded-2xl border transition cursor-pointer select-none ${
                        isChecked
                          ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800/60'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => onToggleDoc(item.id)}
                        className="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-sm font-semibold ${
                              isChecked
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {item.title}
                          </span>
                          {item.critical && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                              Обязательно
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: LEGAL */}
          {activeTab === 'legal' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Доступные официальные основания для легализации, получения ВНЖ/ПМЖ и гражданства в {country.name}:
                </p>
                <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800">
                  💡 Нажмите на любой способ для пошаговой инструкции
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {country.legalizationMethods.map((method, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setSelectedLegalMethod(method);
                      setIsLegalModalOpen(true);
                    }}
                    className="p-4.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-md transition cursor-pointer flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                          {method.title}
                        </h4>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            method.difficulty === 'Легко'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : method.difficulty === 'Средне'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                          }`}
                        >
                          {method.difficulty}
                        </span>
                      </div>
                      <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold mb-2">
                        Срок действия: {method.stayPeriod}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                        {method.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-200/60 dark:border-slate-700/60 space-y-2">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                        Ключевые требования:
                      </span>
                      <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc list-inside">
                        {method.keyRequirements.map((req, rIdx) => (
                          <li key={rIdx}>{req}</li>
                        ))}
                      </ul>

                      <div className="pt-2">
                        <span className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 group-hover:bg-indigo-600 group-hover:text-white transition">
                          <span>🔎 Инструкция и пакет документов</span>
                          <span>➔</span>
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: BANKS */}
          {activeTab === 'banks' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60 text-xs text-blue-900 dark:text-blue-200">
                💡 <strong>Совет по валюте:</strong> Российские карты «МИР», Visa и Mastercard за рубежом заблокированы. Берите наличные доллары/евро и открывайте счет в локальном банке по приезде.
              </div>

              <div className="space-y-3.5">
                {country.banks.map((bank, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-indigo-500" />
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                          {bank.bankName}
                        </h4>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          bank.supportsNonResidents
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        }`}
                      >
                        {bank.supportsNonResidents ? 'Открывают нерезидентам' : 'Только с ВНЖ / ID'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <div>
                        <strong className="text-slate-700 dark:text-slate-200">Условия и документы:</strong>{' '}
                        {bank.openRequirements}
                      </div>
                      <div>
                        <strong className="text-slate-700 dark:text-slate-200">Депозит / комиссия:</strong>{' '}
                        {bank.depositRequired}
                      </div>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Валюты счета: {bank.currencies.join(', ')}</span>
                      {bank.sanctionsNote && <span>{bank.sanctionsNote}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: HOUSING & BUDGET */}
          {activeTab === 'housing' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                  <h4 className="text-xs uppercase tracking-wider font-bold text-slate-400 dark:text-slate-500 mb-2">
                    Стоимость и аренда жилья
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-slate-500 dark:text-slate-400">Аренда (эконом вариант):</span>
                      <span className="font-extrabold text-blue-600 dark:text-blue-400">
                        от ${country.housing.minEconomyRentUsd} / мес
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-slate-500 dark:text-slate-400">Средняя 1-к квартира:</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        ${country.housing.averageRentUsd} / мес ({country.housing.currencyLocal})
                      </span>
                    </div>
                    <div className="py-1">
                      <span className="text-slate-500 dark:text-slate-400 text-xs block mb-1">Популярные районы для экспатов:</span>
                      <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                        {country.housing.popularDistricts.join(' • ')}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                  <h4 className="text-xs uppercase tracking-wider font-bold text-slate-400 dark:text-slate-500 mb-2">
                    Сайты и площадки для поиска жилья
                  </h4>
                  <div className="space-y-2">
                    {country.housing.platforms.map((platform, idx) => (
                      <a
                        key={idx}
                        href={platform.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 hover:border-blue-500 transition group"
                      >
                        <div>
                          <div className="flex items-center gap-1 font-bold text-xs text-slate-900 dark:text-white group-hover:text-blue-600">
                            <span>{platform.name}</span>
                            <ExternalLink className="w-3 h-3 text-slate-400" />
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {platform.description}
                          </p>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {/* Budget Calculator */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-50/70 to-indigo-50/50 dark:from-slate-800/80 dark:to-slate-800/40 border border-blue-200/80 dark:border-blue-900/40">
                <div className="flex items-center gap-2 mb-3">
                  <Calculator className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    Калькулятор минимального бюджета переезда в {country.name}
                  </h4>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4 text-xs">
                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">
                      Взрослых человек:
                    </label>
                    <select
                      value={calcAdults}
                      onChange={(e) => setCalcAdults(Number(e.target.value))}
                      className="w-full py-1.5 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      <option value={1}>1 взрослый</option>
                      <option value={2}>2 человека</option>
                      <option value={3}>3 человека</option>
                      <option value={4}>4 человека</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">
                      Подушка (мес.):
                    </label>
                    <select
                      value={calcMonths}
                      onChange={(e) => setCalcMonths(Number(e.target.value))}
                      className="w-full py-1.5 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      <option value={1}>1 месяц</option>
                      <option value={2}>2 месяца</option>
                      <option value={3}>3 месяца</option>
                      <option value={6}>6 месяцев</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">
                      Уровень комфорта:
                    </label>
                    <select
                      value={calcLifestyle}
                      onChange={(e) => setCalcLifestyle(e.target.value as any)}
                      className="w-full py-1.5 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      <option value="budget">Эконом (минимальный)</option>
                      <option value="comfortable">Комфорт (средний)</option>
                      <option value="premium">Премиум</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">
                      Питомцы:
                    </label>
                    <label className="flex items-center gap-2 mt-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={calcIncludePets}
                        onChange={(e) => setCalcIncludePets(e.target.checked)}
                        className="w-4 h-4 text-blue-600 rounded"
                      />
                      <span className="text-slate-700 dark:text-slate-300">С животным</span>
                    </label>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">
                      Мин. стартовый бюджет (Билеты + Аренда + Еда):
                    </span>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="text-2xl font-black text-blue-600 dark:text-blue-400">
                        ~{budget.totalRub.toLocaleString('ru-RU')} ₽
                      </span>
                      <span className="text-sm font-semibold text-slate-500">
                        (~${budget.totalUsd.toLocaleString()})
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
                    {budget.breakdown.slice(0, 3).map((item, idx) => (
                      <div key={idx} className="flex justify-between gap-4">
                        <span>{item.label}:</span>
                        <strong className="text-slate-700 dark:text-slate-300">
                          {item.amountRub.toLocaleString('ru-RU')} ₽
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: CHATS */}
          {activeTab === 'chats' && (
            <div className="space-y-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Полезные сообщества и каналы взаимопомощи по категориям:
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {country.telegramChats.map((chat, idx) => (
                  <a
                    key={idx}
                    href={chat.link}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-start justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 hover:border-sky-500 transition group"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Send className="w-3.5 h-3.5 text-sky-500" />
                        <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-sky-500">
                          {chat.name}
                        </h4>
                      </div>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                        {chat.category}
                      </span>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                        {chat.description}
                      </p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-sky-500 flex-shrink-0 ml-2" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* TAB 9: JOBS */}
          {activeTab === 'jobs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Вакансии для русскоязычных специалистов в {country.name}:
                </p>
                <button
                  onClick={() => onOpenAddVacancy(country)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Добавить вакансию</span>
                </button>
              </div>

              {countryVacancies.length === 0 ? (
                <div className="py-12 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700">
                  <Briefcase className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Пока нет опубликованных вакансий
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Вы можете добавить вакансию для этого региона!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {countryVacancies.map((vac) => (
                    <div
                      key={vac.id}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                        <div>
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                            {vac.title}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                            {vac.company} • {vac.city} ({vac.type})
                          </p>
                        </div>
                        <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                          {vac.salary}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                        {vac.description}
                      </p>

                      <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs">
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 font-semibold">
                          {vac.category}
                        </span>
                        <div className="flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400">
                          <span>Отклик:</span>
                          <span className="font-mono">{vac.contact}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Budget Calculator Modal */}
      <BudgetCalculatorModal
        country={country}
        isOpen={isBudgetModalOpen}
        onClose={() => setIsBudgetModalOpen(false)}
      />

      {/* EAEU Privileges Detail Modal */}
      <EaeuDetailModal
        country={country}
        isOpen={isEaeuModalOpen}
        onClose={() => setIsEaeuModalOpen(false)}
        initialTopic={eaeuModalTopic}
      />

      {/* Legalization & Citizenship Method Detail Modal */}
      <LegalizationDetailModal
        country={country}
        method={selectedLegalMethod}
        isOpen={isLegalModalOpen}
        onClose={() => setIsLegalModalOpen(false)}
      />
    </div>
  );
};
