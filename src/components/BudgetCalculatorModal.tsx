import React, { useState } from 'react';
import { X, Calculator, DollarSign, Plane, Home, Shield, PawPrint, Users, Calendar, Sparkles, Copy, Check } from 'lucide-react';
import { Country } from '../types/country';
import { calculateRelocationBudget } from '../utils/filterCountries';

interface BudgetCalculatorModalProps {
  country: Country | null;
  isOpen: boolean;
  onClose: () => void;
}

export const BudgetCalculatorModal: React.FC<BudgetCalculatorModalProps> = ({
  country,
  isOpen,
  onClose,
}) => {
  const [adults, setAdults] = useState(1);
  const [months, setMonths] = useState(1);
  const [depositMonths, setDepositMonths] = useState(1);
  const [housingTier, setHousingTier] = useState<'economy' | 'standard' | 'comfort'>('standard');
  const [lifestyle, setLifestyle] = useState<'budget' | 'comfortable' | 'premium'>('comfortable');
  const [includePets, setIncludePets] = useState(false);
  const [flightCostRub, setFlightCostRub] = useState<number>(0);
  const [exchangeRate, setExchangeRate] = useState(95);
  const [copied, setCopied] = useState(false);

  // Initialize flight cost when country changes
  React.useEffect(() => {
    if (country) {
      setFlightCostRub(country.minFlightCostRub);
    }
  }, [country]);

  if (!isOpen || !country) return null;

  // Determine rent based on selected housing tier
  const getRentCostUsd = () => {
    if (housingTier === 'economy') return country.housing.minEconomyRentUsd;
    if (housingTier === 'comfort') return country.housing.comfortRentUsd || Math.round(country.housing.averageRentUsd * 1.5);
    return country.housing.averageRentUsd;
  };

  const rentUsd = getRentCostUsd();

  // Legalization cost estimate
  const legalizationCostUsd = country.isEaeuMember ? 50 : 250;

  const budget = calculateRelocationBudget({
    flightCostRub: flightCostRub > 0 ? flightCostRub : country.minFlightCostRub,
    rentCostUsd: rentUsd,
    usdToRubRate: exchangeRate,
    adultCount: adults,
    monthsBuffer: months,
    depositMonths: depositMonths,
    legalizationCostUsd: legalizationCostUsd,
    includePets: includePets,
    lifestyle: lifestyle,
  });

  const handleCopySummary = () => {
    const text = `📊 Расчет бюджета переезда в ${country.name} (${country.flagEmoji})\n` +
      `----------------------------------------\n` +
      `👥 Переезжающих: ${adults} чел. | 📅 Запас на: ${months} мес.\n` +
      `✈️ Авиабилеты: ${budget.flightsTotalRub.toLocaleString('ru-RU')} ₽ ($${Math.round(budget.flightsTotalRub / exchangeRate)})\n` +
      `🏠 Аренда жилья (${months} мес): $${budget.rentTotalUsd} (~${Math.round(budget.rentTotalUsd * exchangeRate).toLocaleString('ru-RU')} ₽)\n` +
      `🛡️ Залог за жилье: $${budget.depositTotalUsd}\n` +
      `🛒 Расходы на жизнь (продукты, связь, транспорт): $${budget.livingBufferUsd}\n` +
      `📜 Оформление документов/ВНЖ: $${budget.legalizationTotalUsd}\n` +
      (includePets ? `🐾 Перевозка питомца: $${budget.petsCostUsd}\n` : '') +
      `----------------------------------------\n` +
      `💰 ИТОГО НА ПЕРВЫЕ ${months} МЕСЯЦЕВ: ~$${budget.totalUsd.toLocaleString('en-US')} (${budget.totalRub.toLocaleString('ru-RU')} ₽)\n` +
      `Рассчитано в RelocateHelper ✈️`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-all">
        {/* Header */}
        <div className="p-5 sm:p-6 pb-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800/80 dark:to-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-md">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{country.flagEmoji}</span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  Калькулятор бюджета: {country.name}
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Оценка расходов на авиабилеты, аренду, залог, питание и документы на 1-й месяц+
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {/* Input Controls Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Adult Count */}
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/60">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-blue-500" />
                Количество человек
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4].map((num) => (
                  <button
                    key={num}
                    onClick={() => setAdults(num)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      adults === num
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600'
                    }`}
                  >
                    {num} чел
                  </button>
                ))}
              </div>
            </div>

            {/* Months Buffer */}
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/60">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-indigo-500" />
                Запас проживания (месяцев)
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 6].map((m) => (
                  <button
                    key={m}
                    onClick={() => setMonths(m)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      months === m
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600'
                    }`}
                  >
                    {m} мес
                  </button>
                ))}
              </div>
            </div>

            {/* Housing Tier */}
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/60">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                <Home className="w-4 h-4 text-emerald-500" />
                Уровень жилья ($/мес)
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setHousingTier('economy')}
                  className={`py-2 px-2 rounded-xl text-xs font-bold transition text-center cursor-pointer ${
                    housingTier === 'economy'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <div>Эконом</div>
                  <div className="text-[11px] opacity-80">${country.housing.minEconomyRentUsd}</div>
                </button>
                <button
                  onClick={() => setHousingTier('standard')}
                  className={`py-2 px-2 rounded-xl text-xs font-bold transition text-center cursor-pointer ${
                    housingTier === 'standard'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <div>Стандарт</div>
                  <div className="text-[11px] opacity-80">${country.housing.averageRentUsd}</div>
                </button>
                <button
                  onClick={() => setHousingTier('comfort')}
                  className={`py-2 px-2 rounded-xl text-xs font-bold transition text-center cursor-pointer ${
                    housingTier === 'comfort'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <div>Комфорт</div>
                  <div className="text-[11px] opacity-80">${country.housing.comfortRentUsd || Math.round(country.housing.averageRentUsd * 1.5)}</div>
                </button>
              </div>
            </div>

            {/* Lifestyle & Deposit */}
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/60">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-amber-500" />
                Стиль жизни и Залог
              </label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Стиль расходов</label>
                  <select
                    value={lifestyle}
                    onChange={(e) => setLifestyle(e.target.value as any)}
                    className="w-full text-xs font-semibold py-1.5 px-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    <option value="budget">Скромный ($380/чел)</option>
                    <option value="comfortable">Средний ($450/чел)</option>
                    <option value="premium">Комфортный ($650/чел)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Залог за квартиру</label>
                  <select
                    value={depositMonths}
                    onChange={(e) => setDepositMonths(Number(e.target.value))}
                    className="w-full text-xs font-semibold py-1.5 px-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    <option value={0}>Без залога (0 мес)</option>
                    <option value={1}>1 месяц залога</option>
                    <option value={2}>2 месяца залога</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Flight Cost & Rate Inputs */}
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/60">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                <Plane className="w-4 h-4 text-sky-500" />
                Стоимость перелета на 1 чел (₽)
              </label>
              <input
                type="number"
                value={flightCostRub}
                onChange={(e) => setFlightCostRub(Number(e.target.value))}
                className="w-full text-sm font-semibold py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200"
                placeholder="Стоимость билета из РФ"
              />
            </div>

            {/* Options & Rate */}
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer">
                  <PawPrint className="w-4 h-4 text-purple-500" />
                  Перевозка домашнего питомца (+$350)
                </label>
                <input
                  type="checkbox"
                  checked={includePets}
                  onChange={(e) => setIncludePets(e.target.checked)}
                  className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                />
              </div>

              <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                <span className="text-xs text-slate-500">Курс USD / RUB:</span>
                <input
                  type="number"
                  value={exchangeRate}
                  onChange={(e) => setExchangeRate(Number(e.target.value) || 95)}
                  className="w-20 text-xs font-semibold py-1 px-2 text-right rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200"
                />
              </div>
            </div>
          </div>

          {/* Grand Total Summary Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-100">
                  Итоговый бюджет на 1-й месяц + {months > 1 ? `${months} мес.` : 'запас'}
                </span>
                <div className="text-3xl sm:text-4xl font-black mt-1">
                  ~${budget.totalUsd.toLocaleString('en-US')}{' '}
                  <span className="text-xl font-normal text-blue-200">
                    ({budget.totalRub.toLocaleString('ru-RU')} ₽)
                  </span>
                </div>
                <p className="text-xs text-blue-100/80 mt-1">
                  Включает перелет ({adults} чел.), жилье + залог, питание, документы{includePets ? ' и питомца' : ''}.
                </p>
              </div>

              <button
                onClick={handleCopySummary}
                className="flex items-center gap-2 px-4 py-2.5 bg-white text-blue-700 font-bold text-xs rounded-xl hover:bg-blue-50 transition shadow-md self-start sm:self-center cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Скопировано!' : 'Скопировать смету'}</span>
              </button>
            </div>
          </div>

          {/* Breakdown Items List */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-blue-500" />
              Детализация затрат
            </h4>
            <div className="space-y-2">
              {budget.breakdown.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/50"
                >
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {item.label}
                  </span>
                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      ${item.amountUsd.toLocaleString('en-US')}
                    </span>
                    <span className="text-[11px] text-slate-400 ml-1.5">
                      ({item.amountRub.toLocaleString('ru-RU')} ₽)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
