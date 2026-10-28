import React, { useState } from 'react';
import { Map, Marker, Overlay } from 'pigeon-maps';
import {
  X,
  Compass,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Plane,
  Car,
  Clock,
  DollarSign,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { Country } from '../types/country';

interface VisaRunDestination {
  id: string;
  name: string;
  flagEmoji: string;
  coordinates: [number, number];
  stayLimitDays: string;
  travelMode: string;
  estimatedCostUsd: number;
  resetStatus: 'full_reset' | 'visa_fee' | 'high_risk';
  resetStatusLabel: string;
  recommendations: string;
  risks: string;
}

interface BaseCountryVisaRunConfig {
  baseCountryId: string;
  baseCountryName: string;
  flagEmoji: string;
  baseCoordinates: [number, number];
  stayLimitDays: string;
  destinations: VisaRunDestination[];
}

const VISA_RUN_CONFIGS: BaseCountryVisaRunConfig[] = [
  {
    baseCountryId: 'georgia',
    baseCountryName: 'Грузия',
    flagEmoji: '🇬🇪',
    baseCoordinates: [41.7151, 44.8271],
    stayLimitDays: '365 дней без визы',
    destinations: [
      {
        id: 'armenia-vr',
        name: 'Армения',
        flagEmoji: '🇦🇲',
        coordinates: [40.1872, 44.5152],
        stayLimitDays: '180 дней без визы',
        travelMode: 'КПП Садахло (Автобус / Авто / Поезд)',
        estimatedCostUsd: 25,
        resetStatus: 'full_reset',
        resetStatusLabel: '🟢 100% Обнуляет срок (365 дней)',
        recommendations: 'Самый простой и популярный маршрут. Поездка Тбилиси ➔ Ереван занимает 5 часов.',
        risks: 'Низкие риски при отсутствии штрафов и нарушений законов Грузии.'
      },
      {
        id: 'turkey-vr',
        name: 'Турция',
        flagEmoji: '🇹🇷',
        coordinates: [41.5217, 41.5501],
        stayLimitDays: '60 дней без визы',
        travelMode: 'КПП Сарпи (Пешком из Батуми)',
        estimatedCostUsd: 15,
        resetStatus: 'full_reset',
        resetStatusLabel: '🟢 100% Обнуляет срок (365 дней)',
        recommendations: 'Жители Батуми просто переходят границу пешком в Сарпи и возвращаются через 10 минут.',
        risks: 'При очень частых выездах пограничники могут задать вопросы о целях.'
      }
    ]
  },
  {
    baseCountryId: 'thailand',
    baseCountryName: 'Таиланд',
    flagEmoji: '🇹🇭',
    baseCoordinates: [13.7563, 100.5018],
    stayLimitDays: '30-60 дней без визы',
    destinations: [
      {
        id: 'laos-vr',
        name: 'Лаос',
        flagEmoji: '🇱🇦',
        coordinates: [17.9757, 102.6331],
        stayLimitDays: '30 дней без визы',
        travelMode: 'КПП Нонг Кхай (Автобус / Поезд)',
        estimatedCostUsd: 60,
        resetStatus: 'full_reset',
        resetStatusLabel: '🟢 Отличный визаран + консульство',
        recommendations: 'Во Вьентьяне можно оформить 60-дневную туристическую визу Таиланда.',
        risks: 'Сухопутные безвизовые штампы ограничены 2 раза в календарный год.'
      },
      {
        id: 'malaysia-vr',
        name: 'Малайзия',
        flagEmoji: '🇲🇾',
        coordinates: [3.1390, 101.6869],
        stayLimitDays: '30 дней без визы',
        travelMode: 'КПП Садао (Авто / Авиа из Пхукета)',
        estimatedCostUsd: 70,
        resetStatus: 'full_reset',
        resetStatusLabel: '🟢 100% Обнуляет безвиз',
        recommendations: 'Удобный визаран с Пхукета в Пенанг или Куала-Лумпур.',
        risks: 'Иммиграция Таиланда проверяет наличие обратного билета.'
      },
      {
        id: 'cambodia-vr',
        name: 'Камбоджа',
        flagEmoji: '🇰🇭',
        coordinates: [11.5564, 104.9282],
        stayLimitDays: 'Виза $30 по прибытии',
        travelMode: 'КПП Пойпет / Бордер-ран автобус',
        estimatedCostUsd: 85,
        resetStatus: 'visa_fee',
        resetStatusLabel: '🟡 Нужна виза Камбоджи ($30)',
        recommendations: 'Популярный бордер-ран из Паттайи и Бангкока за 1 день.',
        risks: 'Проверка финансовых средств (необходимо $500 или 20,000 бат наличными).'
      }
    ]
  },
  {
    baseCountryId: 'vietnam',
    baseCountryName: 'Вьетнам',
    flagEmoji: '🇻🇳',
    baseCoordinates: [10.8231, 106.6297],
    stayLimitDays: '45 дней без визы / E-Visa 90 дней',
    destinations: [
      {
        id: 'laos-vn-vr',
        name: 'Лаос',
        flagEmoji: '🇱🇦',
        coordinates: [16.6333, 106.2333],
        stayLimitDays: '30 дней без визы',
        travelMode: 'КПП Лао Бао (Слипер-бас из Дананга)',
        estimatedCostUsd: 40,
        resetStatus: 'full_reset',
        resetStatusLabel: '🟢 Обнуляет E-Visa 90 дней',
        recommendations: 'Главный бордер-ран для обновления 90-дневной электронной визы Вьетнама.',
        risks: 'Новую E-Visa необходимо оформить заранее онлайн перед возвращением.'
      },
      {
        id: 'cambodia-vn-vr',
        name: 'Камбоджа',
        flagEmoji: '🇰🇭',
        coordinates: [11.5564, 104.9282],
        stayLimitDays: 'Виза $30 по прибытии',
        travelMode: 'КПП Мок Бай (Автобус из Хошимина)',
        estimatedCostUsd: 50,
        resetStatus: 'visa_fee',
        resetStatusLabel: '🟡 Нужна виза Камбоджи ($30)',
        recommendations: 'Автобус Хошимин ➔ Пномпень занимает 6 часов.',
        risks: 'Нужно иметь распечатанную визу Вьетнама.'
      }
    ]
  },
  {
    baseCountryId: 'serbia',
    baseCountryName: 'Сербия',
    flagEmoji: '🇷🇸',
    baseCoordinates: [44.7866, 20.4489],
    stayLimitDays: '30 дней без визы',
    destinations: [
      {
        id: 'montenegro-vr',
        name: 'Черногория',
        flagEmoji: '🇲🇪',
        coordinates: [42.4411, 19.2636],
        stayLimitDays: '30 дней без визы',
        travelMode: 'КПП Добраково (Поезд / Автобус)',
        estimatedCostUsd: 30,
        resetStatus: 'full_reset',
        resetStatusLabel: '🟢 100% Обнуляет 30 дней в Сербии',
        recommendations: 'Классический визаран из Белграда на побережье Адриатики.',
        risks: 'Обязательна регистрация (белый картон) в Сербии в течение 24 часов после въезда.'
      },
      {
        id: 'bosnia-vr',
        name: 'Босния и Герцеговина',
        flagEmoji: '🇧🇦',
        coordinates: [43.8563, 18.4131],
        stayLimitDays: '90 дней без визы',
        travelMode: 'КПП Сремска Рача (Автобус)',
        estimatedCostUsd: 25,
        resetStatus: 'full_reset',
        resetStatusLabel: '🟢 100% Обнуляет срок',
        recommendations: 'Быстрый авто-визаран из Белграда или Нови-Сада за 1 день.',
        risks: 'Соблюдайте правила регистрации в Боснии.'
      }
    ]
  },
  {
    baseCountryId: 'argentina',
    baseCountryName: 'Аргентина',
    flagEmoji: '🇦🇷',
    baseCoordinates: [-34.6037, -58.3816],
    stayLimitDays: '90 дней без визы',
    destinations: [
      {
        id: 'uruguay-vr',
        name: 'Уругвай',
        flagEmoji: '🇺🇾',
        coordinates: [-34.9011, -56.1645],
        stayLimitDays: '90 дней без визы',
        travelMode: 'Паром Buquebus (Буэнос-Айрес ➔ Колония)',
        estimatedCostUsd: 65,
        resetStatus: 'full_reset',
        resetStatusLabel: '🟢 100% Обнуляет 90 дней',
        recommendations: 'Живописная 1-часовая поездка на пароме через Ла-Плату в Колонию-дель-Сакраменто.',
        risks: 'Низкие риски. Аргентинская миграционная служба лояльна к туристам.'
      },
      {
        id: 'brazil-vr',
        name: 'Бразилия',
        flagEmoji: '🇧🇷',
        coordinates: [-25.5478, -54.5881],
        stayLimitDays: '90 дней без визы',
        travelMode: 'Мост Танкредо Невес (Пуэрто-Игуасу)',
        estimatedCostUsd: 20,
        resetStatus: 'full_reset',
        resetStatusLabel: '🟢 Обнуляет срок без визы',
        recommendations: 'Поездка к знаменитым водопадам Игуасу с одновременным визараном.',
        risks: 'Штамп о выезде/въезде обязателен.'
      }
    ]
  },
  {
    baseCountryId: 'indonesia',
    baseCountryName: 'Индонезия (Бали)',
    flagEmoji: '🇮🇩',
    baseCoordinates: [-8.4095, 115.1889],
    stayLimitDays: '30-60 дней (VoA)',
    destinations: [
      {
        id: 'malaysia-bali-vr',
        name: 'Малайзия (Куала-Лумпур)',
        flagEmoji: '🇲🇾',
        coordinates: [3.1390, 101.6869],
        stayLimitDays: '30 дней без визы',
        travelMode: 'Авиарейс AirAsia Денпасар ➔ Куала-Лумпур',
        estimatedCostUsd: 110,
        resetStatus: 'full_reset',
        resetStatusLabel: '🟢 Идеальный визаран-флайт',
        recommendations: 'Самый частый авиа-визаран с Бали. Занимает 3 часа полета.',
        risks: 'Требуется обратный билет из Индонезии.'
      },
      {
        id: 'singapore-bali-vr',
        name: 'Сингапур',
        flagEmoji: '🇸🇬',
        coordinates: [1.3521, 103.8198],
        stayLimitDays: 'Транзит 96 часов без визы',
        travelMode: 'Авиарейс Денпасар ➔ Сингапур',
        estimatedCostUsd: 130,
        resetStatus: 'visa_fee',
        resetStatusLabel: '🟡 Нужна виза или 96ч транзит',
        recommendations: 'Удобно объединить с покупками и туризмом.',
        risks: 'Сингапур проверяет наличие визы или билета в 3-ю страну.'
      }
    ]
  }
];

interface VisaRunMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  countries: Country[];
}

export const VisaRunMapModal: React.FC<VisaRunMapModalProps> = ({
  isOpen,
  onClose,
  countries
}) => {
  const [selectedBaseId, setSelectedBaseId] = useState<string>('georgia');
  const [selectedDest, setSelectedDest] = useState<VisaRunDestination | null>(null);

  if (!isOpen) return null;

  const currentConfig = VISA_RUN_CONFIGS.find((c) => c.baseCountryId === selectedBaseId) || VISA_RUN_CONFIGS[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-all">
        {/* Header */}
        <div className="p-4 sm:p-6 pb-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-b from-slate-50 to-white dark:from-slate-800/50 dark:to-slate-900 flex-shrink-0">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-sm">
                <Compass className="w-6 h-6 animate-spin-slow" />
              </div>
              <div>
                <h3 className="font-extrabold text-xl sm:text-2xl text-slate-900 dark:text-white">
                  🗺️ Интерактивная карта визаранов и бордер-ранов
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Выберите страну пребывания, чтобы подсветить все доступные направления для обнуления безвизового срока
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

          {/* Base Country Selector */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Страна базы:
            </span>
            {VISA_RUN_CONFIGS.map((cfg) => (
              <button
                key={cfg.baseCountryId}
                onClick={() => {
                  setSelectedBaseId(cfg.baseCountryId);
                  setSelectedDest(null);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap transition cursor-pointer ${
                  selectedBaseId === cfg.baseCountryId
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                <span>{cfg.flagEmoji}</span>
                <span>{cfg.baseCountryName}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {/* Base Country Info Banner */}
          <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{currentConfig.flagEmoji}</span>
                <h4 className="font-bold text-base text-slate-900 dark:text-white">
                  Базовая страна: {currentConfig.baseCountryName}
                </h4>
              </div>
              <p className="text-xs text-indigo-800 dark:text-indigo-300 mt-0.5">
                Разрешенный безвизовый срок: <strong>{currentConfig.stayLimitDays}</strong>
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-xl bg-indigo-600 text-white shadow-xs">
              Доступно маршрутов: {currentConfig.destinations.length}
            </span>
          </div>

          {/* Interactive Map View powered by pigeon-maps */}
          <div className="relative w-full h-[380px] rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-md">
            <Map
              center={currentConfig.baseCoordinates}
              zoom={5}
              attribution={false}
            >
              {/* Base Country Marker (Pulse) */}
              <Marker anchor={currentConfig.baseCoordinates}>
                <div className="relative cursor-pointer -translate-x-1/2 -translate-y-1/2">
                  <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-black text-xs flex items-center justify-center shadow-xl ring-4 ring-indigo-400/50 z-20">
                    {currentConfig.flagEmoji}
                  </div>
                  <span className="absolute inset-0 rounded-full bg-indigo-500 animate-ping opacity-50" />
                </div>
              </Marker>

              {/* Destination Markers */}
              {currentConfig.destinations.map((dest) => {
                const isSelected = selectedDest?.id === dest.id;
                const markerBg =
                  dest.resetStatus === 'full_reset'
                    ? '#10b981'
                    : dest.resetStatus === 'visa_fee'
                    ? '#f59e0b'
                    : '#ef4444';

                return (
                  <Marker
                    key={dest.id}
                    anchor={dest.coordinates}
                    onClick={() => setSelectedDest(dest)}
                  >
                    <div className="relative cursor-pointer -translate-x-1/2 -translate-y-1/2 group">
                      <div
                        className={`px-2.5 py-1 rounded-full text-white font-bold text-xs flex items-center gap-1 shadow-lg transition-transform ${
                          isSelected ? 'scale-125 ring-4 ring-emerald-400/60 z-30' : 'hover:scale-110 z-10'
                        }`}
                        style={{ backgroundColor: markerBg }}
                      >
                        <span>{dest.flagEmoji}</span>
                        <span>{dest.name}</span>
                      </div>
                    </div>
                  </Marker>
                );
              })}

              {/* Popup Overlay on Map when clicked */}
              {selectedDest && (
                <Overlay anchor={selectedDest.coordinates} offset={[0, -25]}>
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 rounded-2xl shadow-2xl w-64 -translate-x-1/2 -translate-y-full space-y-1 z-40 pointer-events-auto">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-extrabold text-xs text-slate-900 dark:text-white flex items-center gap-1">
                        <span>{selectedDest.flagEmoji}</span> {selectedDest.name}
                      </span>
                      <button
                        onClick={() => setSelectedDest(null)}
                        className="text-slate-400 hover:text-slate-600 text-xs font-bold"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold">
                      {selectedDest.stayLimitDays}
                    </p>
                    <p className="text-[10px] text-slate-600 dark:text-slate-400">
                      💰 Поездка: ~${selectedDest.estimatedCostUsd}
                    </p>
                    <div className="text-[10px] font-bold px-2 py-0.5 rounded-full inline-block bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      {selectedDest.resetStatusLabel}
                    </div>
                  </div>
                </Overlay>
              )}
            </Map>
          </div>

          {/* Destination Cards Breakdown */}
          <div className="space-y-4">
            <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-indigo-500" />
              <span>Доступные маршруты визаранов из {currentConfig.baseCountryName}:</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentConfig.destinations.map((dest) => (
                <div
                  key={dest.id}
                  onClick={() => setSelectedDest(dest)}
                  className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between space-y-3 ${
                    selectedDest?.id === dest.id
                      ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-500 ring-2 ring-indigo-500/30'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-700/60 pb-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{dest.flagEmoji}</span>
                        <div>
                          <h5 className="font-bold text-sm text-slate-900 dark:text-white">
                            {dest.name}
                          </h5>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            {dest.stayLimitDays}
                          </span>
                        </div>
                      </div>

                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        ~${dest.estimatedCostUsd}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                      <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 font-medium">
                        <strong>🚗 Маршрут:</strong> {dest.travelMode}
                      </div>

                      <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 font-semibold text-[11px]">
                        {dest.resetStatusLabel}
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {dest.recommendations}
                      </p>

                      <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 text-[11px] text-amber-900 dark:text-amber-200">
                        <strong>⚠️ Риски:</strong> {dest.risks}
                      </div>
                    </div>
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
