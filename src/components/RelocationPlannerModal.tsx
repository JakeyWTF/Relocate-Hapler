import React, { useState } from 'react';
import {
  X,
  MapPin,
  Sparkles,
  Plane,
  Car,
  Home,
  CreditCard,
  Briefcase,
  CheckCircle2,
  Download,
  AlertCircle,
  Calculator,
  ChevronRight,
  ChevronLeft,
  DollarSign,
  Building,
  PawPrint,
  Users,
  ShieldCheck,
  Compass
} from 'lucide-react';
import { Country } from '../types/country';

interface RelocationPlannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  countries: Country[];
}

export const RelocationPlannerModal: React.FC<RelocationPlannerModalProps> = ({
  isOpen,
  onClose,
  countries,
}) => {
  // Step state (1 to 5)
  const [currentStep, setCurrentStep] = useState(1);

  // Step 1: Target Country
  const [selectedCountryId, setSelectedCountryId] = useState(countries[0]?.id || 'georgia');

  // Step 2: Transport & Family
  const [travelMode, setTravelMode] = useState<'plane' | 'car' | 'bus' | 'combined'>('plane');
  const [adultsCount, setAdultsCount] = useState(1);
  const [childrenCount, setChildrenCount] = useState(0);
  const [hasPets, setHasPets] = useState(false);
  const [petType, setPetType] = useState('кошка');

  // Step 3: Legalization
  const [legalizationType, setLegalizationType] = useState<'visa_free_run' | 'study' | 'digital_nomad' | 'business' | 'employment' | 'investment'>('digital_nomad');

  // Step 4: Housing
  const [housingOption, setHousingOption] = useState<'rent' | 'buy'>('rent');
  const [housingLevel, setHousingLevel] = useState<'economy' | 'standard' | 'premium'>('standard');

  // Step 5: Work & Income
  const [workStatus, setWorkStatus] = useState<'remote' | 'local'>('remote');
  const [industry, setIndustry] = useState('IT & Разработка');
  const [monthlyIncomeUsd, setMonthlyIncomeUsd] = useState(3000);

  // Output State
  const [generatedPlan, setGeneratedPlan] = useState<any | null>(null);

  if (!isOpen) return null;

  const targetCountry = countries.find((c) => c.id === selectedCountryId) || countries[0];

  // Industry average salary mapping for target country
  const getEstimatedLocalSalary = (ind: string, country: Country): number => {
    const isHighTier = country.qualityOfLifeRating >= 4.5;
    const isMidTier = country.qualityOfLifeRating >= 3.5;

    switch (ind) {
      case 'IT & Разработка':
        return isHighTier ? 5500 : isMidTier ? 3200 : 1800;
      case 'Маркетинг & Продажи':
        return isHighTier ? 3500 : isMidTier ? 2000 : 1200;
      case 'Дизайн & Медиа':
        return isHighTier ? 3200 : isMidTier ? 1800 : 1000;
      case 'Клиентский сервис & Поддержка':
        return isHighTier ? 2200 : isMidTier ? 1300 : 700;
      case 'Сфера услуг / Другое':
        return isHighTier ? 2000 : isMidTier ? 1100 : 600;
      default:
        return isHighTier ? 3000 : isMidTier ? 1800 : 1000;
    }
  };

  const handleGeneratePlan = () => {
    // 1. Calculate One-Time Travel Costs
    let travelCostUsd = 0;
    const totalPeople = adultsCount + childrenCount;

    if (travelMode === 'plane') {
      const flightPerPersonUsd = Math.round(targetCountry.minFlightCostRub / 95);
      travelCostUsd = flightPerPersonUsd * totalPeople;
    } else if (travelMode === 'car') {
      travelCostUsd = 350 + (targetCountry.region === 'Europe' ? 200 : 100); // Gas, tolls, TPL insurances
    } else if (travelMode === 'bus') {
      travelCostUsd = 180 * totalPeople;
    } else {
      travelCostUsd = 400 * totalPeople;
    }

    // Pet Cost
    const petCostUsd = hasPets ? 300 : 0;

    // Housing Monthly Rent
    let monthlyRentUsd = 0;
    if (housingOption === 'rent') {
      if (housingLevel === 'economy') monthlyRentUsd = targetCountry.housing.minEconomyRentUsd;
      else if (housingLevel === 'standard') monthlyRentUsd = targetCountry.housing.averageRentUsd;
      else monthlyRentUsd = Math.round(targetCountry.housing.averageRentUsd * 1.6);

      if (totalPeople >= 3) {
        monthlyRentUsd = Math.round(monthlyRentUsd * 1.3);
      }
    } else {
      monthlyRentUsd = 150; // Property maintenance fees
    }

    // Housing Initial Deposit & Agent Fee
    const rentDepositUsd = housingOption === 'rent' ? monthlyRentUsd * 1 : 0; // 1 month deposit
    const agentFeeUsd = housingOption === 'rent' ? Math.round(monthlyRentUsd * 0.5) : 0;

    // Legalization Fee
    let legalizationCostUsd = 200;
    if (legalizationType === 'digital_nomad') legalizationCostUsd = 500;
    else if (legalizationType === 'business') legalizationCostUsd = 800;
    else if (legalizationType === 'study') legalizationCostUsd = 1200;
    else if (legalizationType === 'investment') legalizationCostUsd = 5000;

    // Monthly Food & Living
    const foodPerPersonUsd = targetCountry.qualityOfLifeRating >= 4 ? 350 : 220;
    const monthlyLivingExpensesUsd = Math.round(foodPerPersonUsd * totalPeople + (hasPets ? 50 : 0) + 120); // food + utilities

    // Total First Month Initial Capital
    const initialCapitalUsd =
      travelCostUsd +
      petCostUsd +
      (housingOption === 'rent' ? monthlyRentUsd + rentDepositUsd + agentFeeUsd : 50000) +
      legalizationCostUsd +
      monthlyLivingExpensesUsd;

    // Monthly Income Calculation
    const localEstimatedSalary = getEstimatedLocalSalary(industry, targetCountry);
    const finalMonthlyIncome = workStatus === 'remote' ? monthlyIncomeUsd : localEstimatedSalary;

    // Monthly Net Balance
    const monthlyTotalExpenseUsd = monthlyRentUsd + monthlyLivingExpensesUsd;
    const monthlyNetBalanceUsd = finalMonthlyIncome - monthlyTotalExpenseUsd;

    // Generate Structured Plan Object
    const planResult = {
      country: targetCountry,
      totalPeople,
      hasPets,
      petType,
      travelMode,
      legalizationType,
      housingOption,
      housingLevel,
      workStatus,
      industry,
      travelCostUsd,
      petCostUsd,
      monthlyRentUsd,
      rentDepositUsd,
      agentFeeUsd,
      legalizationCostUsd,
      monthlyLivingExpensesUsd,
      initialCapitalUsd,
      finalMonthlyIncome,
      monthlyTotalExpenseUsd,
      monthlyNetBalanceUsd,
      recommendedBufferUsd: monthlyTotalExpenseUsd * 3
    };

    setGeneratedPlan(planResult);
  };

  const handleDownloadMarkdown = () => {
    if (!generatedPlan) return;
    const p = generatedPlan;
    const c = p.country;

    const mdContent = `# 📋 Индивидуальный Паспорт Миграции: ${c.name} (${c.flagEmoji})

## 🎯 1. Исходные параметры переезда
- **Целевая страна:** ${c.name} (${c.capital})
- **Способ перемещения:** ${p.travelMode === 'plane' ? '✈️ Самолетом' : p.travelMode === 'car' ? '🚗 На машине' : '🚌 Автобусом/Транзитом'}
- **Состав семьи:** ${p.totalPeople} чел. (Взрослых: ${adultsCount}, Детей: ${childrenCount})
- **Домашние животные:** ${p.hasPets ? `Да (${p.petType})` : 'Нет'}
- **Легализация:** ${p.legalizationType}
- **Проживание:** ${p.housingOption === 'rent' ? `Аренда жилья (${p.housingLevel})` : 'Покупка недвижимости'}
- **Источник дохода:** ${p.workStatus === 'remote' ? 'Удаленная работа' : `Поиск работы в ${c.name} (${p.industry})`}

---

## 💰 2. Смета стартовых расходов на релокацию (Первый месяц)
- **Дорога и билеты:** $${p.travelCostUsd.toLocaleString()} (~${(p.travelCostUsd * 95).toLocaleString()} ₽)
- **Расходы на питомца:** $${p.petCostUsd.toLocaleString()}
- **Аренда жилья (1-й месяц):** $${p.monthlyRentUsd.toLocaleString()}
- **Депозит за жилье:** $${p.rentDepositUsd.toLocaleString()}
- **Комиссия риелтора/оформление:** $${p.agentFeeUsd.toLocaleString()}
- **Оформление документов и ВНЖ:** $${p.legalizationCostUsd.toLocaleString()}
- **Еда и базовые расходы (1-й месяц):** $${p.monthlyLivingExpensesUsd.toLocaleString()}

👉 **ИТОГО стартовый капитал для переезда:** $${p.initialCapitalUsd.toLocaleString()} (~${(p.initialCapitalUsd * 95).toLocaleString()} ₽)

---

## 📊 3. Ежемесячный финансовый баланс в ${c.name}
- **Ежемесячный доход:** $${p.finalMonthlyIncome.toLocaleString()} / мес.
- **Ежемесячные расходы:** $${p.monthlyTotalExpenseUsd.toLocaleString()} / мес.
  - Аренда жилья: $${p.monthlyRentUsd}
  - Еда, коммуналка, связь: $${p.monthlyLivingExpensesUsd}
- **Чистый остаток (Профицит/Дефицит):** $${p.monthlyNetBalanceUsd.toLocaleString()} / мес.
- **Рекомендуемая финансовая подушка:** $${p.recommendedBufferUsd.toLocaleString()} (на 3 месяца)

---

## 🗓️ 4. Поэтапный дорожный план (Roadmap)

### 🗓️ Этап 1: За 2-3 месяца до выезда (Подготовка)
- Оформить справку о несудимости с апостилем через Госуслуги.
- Сделать апостили на свидетельства о рождении, браке и дипломы.
${p.hasPets ? `- Поставить микрочип ISO 11784 и вакцинировать питомца (${p.petType}) от бешенства, сдать тест на титры при необходимости.` : ''}
${p.travelMode === 'car' ? '- Подготовить автомобиль: ТО, проверка выезда за рубеж, нотариальная доверенность на право выезда.' : ''}

### ✈️ Этап 2: За 2-4 недели (Логистика)
- Приобрести билеты / подготовить маршрут.
- Забронировать временное жилье на первые 1-2 недели.
- Подготовить наличные доллары/евро и международные банковские карты.

### 🏠 Этап 3: Первая неделя в ${c.name}
- Купить локальную SIM-карту (eSIM).
- Заключить договор аренды жилья в проверенном районе (${c.housing.popularDistricts.slice(0, 3).join(', ')}).
- Открыть счет в местном банке (${c.banks.map((b: any) => b.bankName).slice(0, 2).join(', ')}).

### 🛡️ Этап 4: Месяцы 1–3 (Легализация)
- Подать документы на ВНЖ / регистрацию по выбранному основанию.
- Получить местный налоговый номер и медицинскую страховку.

Сформировано в приложении RelocateHelper (2026)`;

    const blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Паспорт_миграции_${c.name}_RelocateHelper.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-4xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-all">
        {/* Header */}
        <div className="p-4 sm:p-6 pb-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-b from-slate-50 to-white dark:from-slate-800/50 dark:to-slate-900 flex-shrink-0">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-600 text-white rounded-2xl shadow-sm">
                <Calculator className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg sm:text-xl text-slate-900 dark:text-white">
                  🛠️ Ручной конструктор плана миграции
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Пошаговый расчет дороги, легализации, первого месяца аренды и финансового баланса
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Wizard Step Indicator */}
          {!generatedPlan && (
            <div className="mt-4 flex items-center justify-between gap-1 overflow-x-auto pb-1 scrollbar-none">
              {[
                { step: 1, label: '1. Страна' },
                { step: 2, label: '2. Дорога и семья' },
                { step: 3, label: '3. Легализация' },
                { step: 4, label: '4. Жилье' },
                { step: 5, label: '5. Работа и доход' },
              ].map((s) => (
                <button
                  key={s.step}
                  onClick={() => setCurrentStep(s.step)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition cursor-pointer whitespace-nowrap ${
                    currentStep === s.step
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : currentStep > s.step
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1 space-y-6">
          {!generatedPlan && (
            <div>
              {/* STEP 1: TARGET COUNTRY */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <MapPin className="w-5 h-5 text-emerald-600" />
                    <span>Шаг 1: Выберите страну для переезда</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto p-1">
                    {countries.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => setSelectedCountryId(c.id)}
                        className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                          selectedCountryId === c.id
                            ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-500/30'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{c.flagEmoji}</span>
                          <div>
                            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                              {c.name}
                            </h4>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {c.entryTypeLabel} • от {c.minFlightCostRub.toLocaleString()} ₽
                            </span>
                          </div>
                        </div>
                        {selectedCountryId === c.id && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 2: TRANSPORT & FAMILY & PETS */}
              {currentStep === 2 && (
                <div className="space-y-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <Plane className="w-5 h-5 text-emerald-600" />
                    <span>Шаг 2: Способ перемещения, состав семьи и животные</span>
                  </div>

                  {/* Travel Mode Options */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                      Как планируете добираться?
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {[
                        { id: 'plane', label: '✈️ Самолётом', desc: 'Быстрый перелет' },
                        { id: 'car', label: '🚗 На машине', desc: 'Авто-маршрут из РФ' },
                        { id: 'bus', label: '🚌 Автобусом', desc: 'Международные рейсы' },
                        { id: 'combined', label: '🚊 Транзит', desc: 'Комбинированный' },
                      ].map((m) => (
                        <div
                          key={m.id}
                          onClick={() => setTravelMode(m.id as any)}
                          className={`p-3 rounded-2xl border text-center transition cursor-pointer ${
                            travelMode === m.id
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 font-bold text-emerald-900 dark:text-emerald-200'
                              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className="text-xs block">{m.label}</span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400">{m.desc}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Family Count */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Количество взрослых:
                      </label>
                      <select
                        value={adultsCount}
                        onChange={(e) => setAdultsCount(Number(e.target.value))}
                        className="w-full py-2 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      >
                        <option value={1}>1 взрослый</option>
                        <option value={2}>2 взрослых (пара)</option>
                        <option value={3}>3 взрослых</option>
                        <option value={4}>4+ взрослых</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Дети:
                      </label>
                      <select
                        value={childrenCount}
                        onChange={(e) => setChildrenCount(Number(e.target.value))}
                        className="w-full py-2 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      >
                        <option value={0}>Без детей</option>
                        <option value={1}>1 ребенок</option>
                        <option value={2}>2 детей</option>
                        <option value={3}>3+ детей</option>
                      </select>
                    </div>
                  </div>

                  {/* Pets */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={hasPets}
                        onChange={(e) => setHasPets(e.target.checked)}
                        className="w-4 h-4 text-emerald-600 rounded"
                      />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Едем с домашним животным (собака / кошка)
                      </span>
                    </label>

                    {hasPets && (
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center gap-3">
                        <label className="text-xs text-slate-600 dark:text-slate-400">Питомец:</label>
                        <select
                          value={petType}
                          onChange={(e) => setPetType(e.target.value)}
                          className="py-1 px-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        >
                          <option value="кошка">Кошка</option>
                          <option value="собака">Собака (маленькая/средняя)</option>
                          <option value="собака крупная">Собака (крупная)</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 3: LEGALIZATION TYPE */}
              {currentStep === 3 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    <span>Шаг 3: Выберите вариант легализации в {targetCountry.name}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      {
                        id: 'visa_free_run',
                        title: 'Безвизовый режим + Визаран',
                        desc: targetCountry.visaRunPerspective.description
                      },
                      {
                        id: 'digital_nomad',
                        title: 'Виза Номада / Фрилансера (Digital Nomad)',
                        desc: 'ВНЖ при наличии пассивного дохода или удаленной работы'
                      },
                      {
                        id: 'study',
                        title: 'Учеба / Языковые курсы',
                        desc: 'ВНЖ на период изучения местного языка или вуза'
                      },
                      {
                        id: 'business',
                        title: 'Бизнес / Регистрация ИП (Sole Proprietor)',
                        desc: 'Легализация через открытие компании или ИП'
                      },
                      {
                        id: 'employment',
                        title: 'Трудовой контракт (Рабочая виза)',
                        desc: 'Локальное трудоустройство у работодателя'
                      },
                      {
                        id: 'investment',
                        title: 'ПМЖ / Золотая Виза / Недвижимость',
                        desc: 'Получение статуса резидента за инвестиции'
                      },
                    ].map((opt) => (
                      <div
                        key={opt.id}
                        onClick={() => setLegalizationType(opt.id as any)}
                        className={`p-3.5 rounded-2xl border transition cursor-pointer ${
                          legalizationType === opt.id
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-500/30'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <h4 className="font-bold text-xs text-slate-900 dark:text-white mb-1">
                          {opt.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {opt.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 4: HOUSING */}
              {currentStep === 4 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <Home className="w-5 h-5 text-emerald-600" />
                    <span>Шаг 4: Вариант проживания и жилья</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'rent', title: '🏠 Аренда жилья', desc: 'Долгосрочный договор аренды' },
                      { id: 'buy', title: '🏛️ Покупка недвижимости', desc: 'Собственное жилье' },
                    ].map((h) => (
                      <div
                        key={h.id}
                        onClick={() => setHousingOption(h.id as any)}
                        className={`p-4 rounded-2xl border text-center transition cursor-pointer ${
                          housingOption === h.id
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 font-bold text-emerald-900 dark:text-emerald-200'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <span className="text-xs block">{h.title}</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">{h.desc}</span>
                      </div>
                    ))}
                  </div>

                  {housingOption === 'rent' && (
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                        Желаемый уровень жилья:
                      </label>
                      <div className="grid grid-cols-3 gap-2.5">
                        {[
                          { id: 'economy', label: 'Эконом', price: `$${targetCountry.housing.minEconomyRentUsd}/мес` },
                          { id: 'standard', label: 'Стандарт', price: `$${targetCountry.housing.averageRentUsd}/мес` },
                          { id: 'premium', label: 'Премиум', price: `$${Math.round(targetCountry.housing.averageRentUsd * 1.6)}/мес` },
                        ].map((lvl) => (
                          <div
                            key={lvl.id}
                            onClick={() => setHousingLevel(lvl.id as any)}
                            className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                              housingLevel === lvl.id
                                ? 'bg-emerald-600 text-white font-bold'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            <span className="text-xs block">{lvl.label}</span>
                            <span className="text-[10px] opacity-80">{lvl.price}</span>
                          </div>
                        ))}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Популярные районы для аренды в {targetCountry.name}: {targetCountry.housing.popularDistricts.join(', ')}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 5: WORK & INCOME */}
              {currentStep === 5 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <Briefcase className="w-5 h-5 text-emerald-600" />
                    <span>Шаг 5: Работа, профессия и ежемесячный доход</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'remote', title: '💻 Удаленная работа', desc: 'Текущий клиент или доход за рубежом' },
                      { id: 'local', title: '👔 Поиск местной работы', desc: 'Трудоустройство в локальную компанию' },
                    ].map((w) => (
                      <div
                        key={w.id}
                        onClick={() => setWorkStatus(w.id as any)}
                        className={`p-3.5 rounded-2xl border text-center transition cursor-pointer ${
                          workStatus === w.id
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 font-bold text-emerald-900 dark:text-emerald-200'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <span className="text-xs block">{w.title}</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">{w.desc}</span>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Отрасль / Профессия:
                      </label>
                      <select
                        value={industry}
                        onChange={(e) => setIndustry(e.target.value)}
                        className="w-full py-2 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      >
                        <option value="IT & Разработка">IT & Разработка ПО</option>
                        <option value="Маркетинг & Продажи">Маркетинг & Продажи</option>
                        <option value="Дизайн & Медиа">Дизайн & Медиа</option>
                        <option value="Клиентский сервис & Поддержка">Клиентский сервис / Поддержка</option>
                        <option value="Сфера услуг / Другое">Сфера услуг / Преподавание / Другое</option>
                      </select>
                    </div>

                    {workStatus === 'remote' && (
                      <div>
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                          Ваш ежемесячный доход ($):
                        </label>
                        <input
                          type="number"
                          step={100}
                          min={500}
                          value={monthlyIncomeUsd}
                          onChange={(e) => setMonthlyIncomeUsd(Number(e.target.value))}
                          className="w-full py-2 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Wizard Navigation Footer Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
                {currentStep > 1 ? (
                  <button
                    onClick={() => setCurrentStep((s) => s - 1)}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Назад</span>
                  </button>
                ) : (
                  <div />
                )}

                {currentStep < 5 ? (
                  <button
                    onClick={() => setCurrentStep((s) => s + 1)}
                    className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xs cursor-pointer"
                  >
                    <span>Далее</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={handleGeneratePlan}
                    className="flex items-center gap-2 px-6 py-2.5 text-xs font-extrabold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/30 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Сформировать паспорт миграции</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* GENERATED MIGRATION PASSPORT / PLAN RESULT */}
          {generatedPlan && (
            <div className="space-y-6">
              {/* Header result banner */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-indigo-600 to-blue-600 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-3xl select-none">{generatedPlan.country.flagEmoji}</span>
                    <h3 className="text-lg font-black">
                      Паспорт миграции: {generatedPlan.country.name}
                    </h3>
                  </div>
                  <p className="text-xs text-emerald-100 mt-1">
                    Сформирован индивидуальный финансовый баланс и пошаговый план
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleDownloadMarkdown}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-white transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Скачать отчет (.md)</span>
                  </button>
                  <button
                    onClick={() => setGeneratedPlan(null)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                  >
                    Изменить
                  </button>
                </div>
              </div>

              {/* 1. INITIAL CAPITAL REQUIRED (ONE-TIME + 1st MONTH) */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-emerald-600" />
                  1. Разовый стартовый капитал (Дорога + Жилье + Документы):
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
                    <span className="text-slate-500 block">Дорога и билеты:</span>
                    <strong className="text-slate-900 dark:text-white text-sm font-black">
                      ${generatedPlan.travelCostUsd.toLocaleString()}
                    </strong>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
                    <span className="text-slate-500 block">Аренда (1 мес + Депозит):</span>
                    <strong className="text-slate-900 dark:text-white text-sm font-black">
                      ${(generatedPlan.monthlyRentUsd + generatedPlan.rentDepositUsd + generatedPlan.agentFeeUsd).toLocaleString()}
                    </strong>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
                    <span className="text-slate-500 block">ВНЖ / Документы:</span>
                    <strong className="text-slate-900 dark:text-white text-sm font-black">
                      ${generatedPlan.legalizationCostUsd.toLocaleString()}
                    </strong>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700">
                    <span className="text-slate-500 block">Еда & Быт (1-й мес):</span>
                    <strong className="text-slate-900 dark:text-white text-sm font-black">
                      ${generatedPlan.monthlyLivingExpensesUsd.toLocaleString()}
                    </strong>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-950 dark:text-emerald-200">
                    👉 ИТОГО необходимый стартовый капитал:
                  </span>
                  <div className="text-right">
                    <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 block">
                      ${generatedPlan.initialCapitalUsd.toLocaleString()}
                    </span>
                    <span className="text-xs text-slate-500">
                      (~{(generatedPlan.initialCapitalUsd * 95).toLocaleString('ru-RU')} ₽)
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. MONTHLY FINANCIAL BALANCE */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-indigo-600" />
                  2. Ежемесячный финансовый баланс в {generatedPlan.country.name}:
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                    <span className="text-slate-500 block">Ежемесячный доход:</span>
                    <strong className="text-emerald-600 dark:text-emerald-400 text-base font-black">
                      +${generatedPlan.finalMonthlyIncome.toLocaleString()} / мес.
                    </strong>
                    <span className="text-[10px] text-slate-500 block mt-0.5">
                      {generatedPlan.workStatus === 'remote' ? 'Удаленная работа' : `Локальная зарплата (${generatedPlan.industry})`}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
                    <span className="text-slate-500 block">Ежемесячные расходы:</span>
                    <strong className="text-rose-600 dark:text-rose-400 text-base font-black">
                      -${generatedPlan.monthlyTotalExpenseUsd.toLocaleString()} / мес.
                    </strong>
                    <span className="text-[10px] text-slate-500 block mt-0.5">
                      Аренда (${generatedPlan.monthlyRentUsd}) + Быт/Еда (${generatedPlan.monthlyLivingExpensesUsd})
                    </span>
                  </div>

                  <div
                    className={`p-3 rounded-xl border ${
                      generatedPlan.monthlyNetBalanceUsd >= 0
                        ? 'bg-blue-50/60 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800'
                        : 'bg-amber-50/60 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800'
                    }`}
                  >
                    <span className="text-slate-500 block">Чистый остаток (Профицит):</span>
                    <strong
                      className={`text-base font-black ${
                        generatedPlan.monthlyNetBalanceUsd >= 0
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {generatedPlan.monthlyNetBalanceUsd >= 0 ? '+' : ''}${generatedPlan.monthlyNetBalanceUsd.toLocaleString()} / мес.
                    </strong>
                    <span className="text-[10px] text-slate-500 block mt-0.5">
                      {generatedPlan.monthlyNetBalanceUsd >= 0 ? '✓ Положительный баланс' : '⚠️ Дефицит бюджетов'}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. TIMELINE ROADMAP */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-4">
                <h4 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <Compass className="w-5 h-5 text-blue-600" />
                  3. Поэтапный дорожный граф релокации (Roadmap):
                </h4>

                <div className="space-y-3 text-xs sm:text-sm">
                  <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <strong className="text-blue-600 dark:text-blue-400 block font-bold mb-1">
                      🗓️ Фаза 1: За 2–3 месяца до выезда (Документы & Подготовка)
                    </strong>
                    <ul className="space-y-1 list-disc list-inside text-slate-700 dark:text-slate-300 text-xs">
                      <li>Оформить справку о несудимости с АПОСТИЛЕМ через Госуслуги.</li>
                      <li>Сделать апостили на свидетельства о рождении, браке и дипломы.</li>
                      {generatedPlan.hasPets && (
                        <li className="text-emerald-600 dark:text-emerald-400 font-semibold">
                          🐾 Питомец ({generatedPlan.petType}): микрочип ISO 11784, вакцина от бешенства (за 30 дней) + ветпаспорт.
                        </li>
                      )}
                      {generatedPlan.travelMode === 'car' && (
                        <li>🚗 Автомобиль: пройти ТО, оформить нотариальную доверенность с правом выезда за рубеж.</li>
                      )}
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <strong className="text-blue-600 dark:text-blue-400 block font-bold mb-1">
                      ✈️ Фаза 2: За 2–4 недели до отбытия (Логистика)
                    </strong>
                    <ul className="space-y-1 list-disc list-inside text-slate-700 dark:text-slate-300 text-xs">
                      <li>Забронировать временное жилье на первые 1-2 недели.</li>
                      <li>Подготовить наличную валюту (USD/EUR новых серий) и международные банк. карты.</li>
                      <li>Установить eSIM (Yesim/Airalo) для интернета сразу по приезде.</li>
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <strong className="text-blue-600 dark:text-blue-400 block font-bold mb-1">
                      🏠 Фаза 3: Первая неделя в {generatedPlan.country.name}
                    </strong>
                    <ul className="space-y-1 list-disc list-inside text-slate-700 dark:text-slate-300 text-xs">
                      <li>Получить местную SIM-карту и пройти регистрацию / миграционный учет.</li>
                      <li>Заключить долгосрочный договор аренды в районе ({generatedPlan.country.housing.popularDistricts.slice(0, 3).join(', ')}).</li>
                      <li>Открыть счет в местном банке ({generatedPlan.country.banks.slice(0, 2).map((b: any) => b.bankName).join(', ')}).</li>
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <strong className="text-blue-600 dark:text-blue-400 block font-bold mb-1">
                      🛡️ Фаза 4: Месяцы 1–3 (Легализация и статус)
                    </strong>
                    <ul className="space-y-1 list-disc list-inside text-slate-700 dark:text-slate-300 text-xs">
                      <li>Подать документы на ВНЖ ({generatedPlan.legalizationType}) или оформить продление визарана.</li>
                      <li>Оформить налоговый номер и полис медицинского страхования.</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center pt-2">
                <button
                  onClick={() => setGeneratedPlan(null)}
                  className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Перерассчитать план
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 text-xs font-black rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer shadow-md shadow-emerald-600/30"
                >
                  Завершить
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
