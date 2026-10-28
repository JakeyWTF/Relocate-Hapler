import React from 'react';
import { X, ShieldCheck, CheckCircle2, Clock, DollarSign, FileText, AlertTriangle, Compass, Award, Building2, UserCheck, HeartHandshake } from 'lucide-react';
import { Country, LegalizationMethod } from '../types/country';

interface LegalizationDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  country: Country;
  method: LegalizationMethod | null;
}

export const LegalizationDetailModal: React.FC<LegalizationDetailModalProps> = ({
  isOpen,
  onClose,
  country,
  method,
}) => {
  if (!isOpen || !method || !country) return null;

  const getIconForType = (type: string) => {
    switch (type) {
      case 'digital-nomad':
        return Compass;
      case 'business-sole-proprietor':
        return Building2;
      case 'naturalization':
        return Award;
      case 'marriage':
        return HeartHandshake;
      case 'repatriation':
        return UserCheck;
      default:
        return ShieldCheck;
    }
  };

  const IconComponent = getIconForType(method.type);

  // Generate default rich steps if not explicitly defined
  const steps = method.detailedSteps || [
    'Сбор и перевод документов (нотариальное заверение, апостиль справки о несудимости и свидетельств).',
    'Въезд в страну по безвизовому режиму или национальной визе типа D.',
    'Регистрация по адресу проживания (договор аренды или свидетельство о собственности).',
    'Открытие счета в местном банке и подтверждение финансовой состоятельности.',
    'Подача пакета документов и заявление в Иммиграционную службу / Министерство внутренних дел.',
    'Сдача биометрических данных (отпечатки пальцев, цифровое фото).',
    'Ожидание решения и получение пластиковой карты ВНЖ / ПМЖ.'
  ];

  // Generate default required documents if not defined
  const docs = method.requiredDocuments || [
    'Заграничный паспорт (срок действия от 12–18 месяцев).',
    'Справка об отсутствии судимости из РФ с синей печатью и апостилем.',
    'Нотариальный договор аренды жилья или подтверждение бронирования.',
    'Выписка из банка о наличии средств на проживание и дохода за последние 6 месяцев.',
    'Медицинская страховка с покрытием от €30,000 / $50,000.',
    'Квитанция об оплате государственной пошлины.',
    'Цветные фотографии 3.5х4.5 см (4 штуки).'
  ];

  const costs = method.costsUsd || '$150 – $400 (госпошлина + медицинская страховка + переводы)';
  const processingTime = method.processingTime || '30 – 90 рабочих дней';
  const renewalInfo = method.renewalInfo || 'ВНЖ продлевается ежегодно при сохранении условий (доход, договор аренды, проживание от 183 дней в году).';
  const citizenshipPath = method.citizenshipPath || country.citizenshipSummary?.keyRequirements || 'Через 3–5 лет непрерывного легального проживания по ВНЖ/ПМЖ.';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-4xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-all">
        {/* Header */}
        <div className="p-4 sm:p-6 pb-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white flex-shrink-0">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/20">
                <IconComponent className="w-6 h-6 text-blue-300" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-2xl">{country.flagEmoji}</span>
                  <h3 className="font-extrabold text-xl sm:text-2xl">
                    {method.title}
                  </h3>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-500/30 text-blue-200 border border-blue-400/30">
                    {country.name}
                  </span>
                </div>
                <p className="text-xs text-blue-200/90 mt-1">
                  Срок разрешения: <strong className="text-white">{method.stayPeriod}</strong> • Сложность: <strong className="text-emerald-300">{method.difficulty}</strong>
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6 text-slate-800 dark:text-slate-200">
          
          {/* Overview & Key Requirements */}
          <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 space-y-3">
            <h4 className="font-bold text-sm sm:text-base text-blue-950 dark:text-blue-200 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>Описание оснований и условий</span>
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {method.description}
            </p>

            <div className="pt-2 border-t border-blue-100 dark:border-blue-900/60">
              <span className="text-xs font-bold text-blue-900 dark:text-blue-300 block mb-1.5">
                Главные критерии для граждан РФ:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {method.keyRequirements.map((req, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 text-slate-800 dark:text-slate-200 font-medium shadow-2xs"
                  >
                    ✓ {req}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Info Badges: Cost, Time, Renewal */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                <DollarSign className="w-4 h-4" />
                <span>Стоимость и пошлины</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 font-medium">{costs}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-indigo-600 dark:text-indigo-400">
                <Clock className="w-4 h-4" />
                <span>Срок рассмотрения</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 font-medium">{processingTime}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-blue-600 dark:text-blue-400">
                <Award className="w-4 h-4" />
                <span>Продление ВНЖ</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 font-medium">{renewalInfo}</p>
            </div>
          </div>

          {/* Step by Step Process */}
          <div className="space-y-3">
            <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Пошаговый процесс получения ({steps.length} этапов)</span>
            </h4>

            <div className="space-y-2.5">
              {steps.map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs"
                >
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center flex-shrink-0 text-[11px]">
                    {idx + 1}
                  </span>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-medium mt-0.5">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Required Documents */}
          <div className="space-y-3">
            <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-500" />
              <span>Обязательный пакет документов</span>
            </h4>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                {docs.map((doc, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-indigo-500 font-bold">•</span>
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Path to Citizenship / Naturalization */}
          <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 space-y-2 text-xs">
            <h4 className="font-bold text-sm text-indigo-950 dark:text-indigo-200 flex items-center gap-2">
              <span>🏛️</span> Перспектива ПМЖ и Гражданства (Натурализация)
            </h4>
            <p className="text-indigo-900 dark:text-indigo-300 leading-relaxed">
              {citizenshipPath}
            </p>
            {country.citizenshipSummary && (
              <div className="pt-2 flex flex-wrap gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-bold">
                  Ценз: {country.citizenshipSummary.yearsToCitizenship}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-indigo-300 text-indigo-900 dark:text-indigo-200 font-semibold">
                  {country.citizenshipSummary.dualCitizenshipAllowed ? '✓ Второе гражданство разрешено' : '⚠️ Отказ от первичного гражданства'}
                </span>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
