import React, { useState } from 'react';
import { Map, Marker, Overlay } from 'pigeon-maps';
import {
  Car,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Info,
  Layers,
  ZoomIn,
  ZoomOut,
  RotateCcw
} from 'lucide-react';

export interface MapCheckpoint {
  id: string;
  name: string;
  fromCountry: string;
  toCountry: string;
  coordinates: [number, number]; // [lat, lng]
  status: 'open' | 'restricted' | 'closed';
  statusLabel: string;
  crossingType: string;
  requirements: string[];
  queueNotes: string;
  description: string;
  category: 'georgia' | 'kazakhstan' | 'belarus' | 'asia' | 'closed';
}

const CHECKPOINTS_DATA: MapCheckpoint[] = [
  {
    id: 'lars',
    name: 'КПП Верхний Ларс / Казбеги',
    fromCountry: 'Россия (Северная Осетия)',
    toCountry: 'Грузия',
    coordinates: [42.7108, 44.6291],
    status: 'open',
    statusLabel: '🟢 Открыт 24/7 (зависит от погоды)',
    crossingType: 'Автомобиль / Автобус (пешком запрещено)',
    requirements: [
      'Загранпаспорт РФ (5 или 10 лет)',
      'СТС и Водительские права РФ',
      'Грузинская автостраховка TPL (обязательно)',
      'Доверенность на авто с правом выезда за границу'
    ],
    queueNotes: 'Возможны очереди от 2 до 12 часов в пиковый сезон или зимой.',
    description: 'Единственный прямой автомобильный переход между РФ и Грузией. Дорога через Крестовый перевал.',
    category: 'georgia'
  },
  {
    id: 'sarpi',
    name: 'КПП Сарпи (Батуми — Хопа)',
    fromCountry: 'Грузия',
    toCountry: 'Турция',
    coordinates: [41.5217, 41.5501],
    status: 'open',
    statusLabel: '🟢 Открыт 24/7',
    crossingType: 'Автомобиль / Пешеходный / Автобус',
    requirements: [
      'Загранпаспорт РФ',
      'Турецкая автостраховка Зеленая карта / Полис в терминале Сарпи'
    ],
    queueNotes: 'Время прохождения 30–60 минут.',
    description: 'Главный прибрежный пункт пропуска из Грузии в Турцию.',
    category: 'georgia'
  },
  {
    id: 'sadakhlo',
    name: 'КПП Садахло / Баграташен',
    fromCountry: 'Грузия',
    toCountry: 'Армения',
    coordinates: [41.2269, 44.8189],
    status: 'open',
    statusLabel: '🟢 Открыт 24/7',
    crossingType: 'Автомобиль / Автобус / Поезд',
    requirements: [
      'Загранпаспорт РФ или Внутренний паспорт РФ (при сухопутном транзите лучше загран)',
      'ОСАГО Армении'
    ],
    queueNotes: 'Быстрое оформление (20–40 минут).',
    description: 'Основной автодорожный переход из Грузии в Армению.',
    category: 'georgia'
  },
  {
    id: 'mashtakovo',
    name: 'КПП Маштаково / Поганово',
    fromCountry: 'Россия (Самарская обл.)',
    toCountry: 'Казахстан',
    coordinates: [51.2133, 51.1351],
    status: 'open',
    statusLabel: '🟢 Открыт 24/7',
    crossingType: 'Автомобиль / Автобус',
    requirements: [
      'Внутренний паспорт РФ или Загранпаспорт',
      'Автостраховка ОГПО Казахстана (обязательно)'
    ],
    queueNotes: 'Очереди 1–3 часа в выходные.',
    description: 'Крупнейший автопереход из Поволжья в Уральск и Астану.',
    category: 'kazakhstan'
  },
  {
    id: 'korday',
    name: 'КПП Кордай / Ак-Жол',
    fromCountry: 'Казахстан',
    toCountry: 'Кыргызстан',
    coordinates: [42.8943, 74.7171],
    status: 'open',
    statusLabel: '🟢 Открыт 24/7',
    crossingType: 'Пешеходный / Автомобильный',
    requirements: [
      'Внутренний паспорт РФ или Загранпаспорт',
      'Страховка Кыргызстана'
    ],
    queueNotes: 'Проход пешком 20–30 минут.',
    description: 'Главный переход между Алматы и Бишкеком.',
    category: 'kazakhstan'
  },
  {
    id: 'chernyaevka',
    name: 'КПП Черняевка / Жибек Жолы',
    fromCountry: 'Казахстан',
    toCountry: 'Узбекистан',
    coordinates: [41.4283, 69.3512],
    status: 'open',
    statusLabel: '🟢 Открыт 24/7',
    crossingType: 'Пешеходный / Автобус',
    requirements: [
      'ОБЯЗАТЕЛЕН Загранпаспорт РФ',
      'Таможенная декларация при вывозе валюты'
    ],
    queueNotes: 'Очереди 1–2 часа.',
    description: 'Крупнейший сухопутный КПП в Ташкент.',
    category: 'kazakhstan'
  },
  {
    id: 'krasnaya_gorka',
    name: 'КПП Красная Горка (М1 Смоленск)',
    fromCountry: 'Россия',
    toCountry: 'Беларусь',
    coordinates: [54.6867, 31.0267],
    status: 'open',
    statusLabel: '🟢 Свободный проезд для граждан РФ/РБ',
    crossingType: 'Автомобиль / Автобус / Поезд',
    requirements: [
      'Паспорт РФ',
      'Белорусская Синяя карта (автостраховка)'
    ],
    queueNotes: 'Без задержек, штампы не ставятся.',
    description: 'Главная трасса М1 Москва — Минск.',
    category: 'belarus'
  },
  {
    id: 'brest',
    name: 'КПП Брест / Тересполь',
    fromCountry: 'Беларусь',
    toCountry: 'Польша',
    coordinates: [52.0975, 23.6877],
    status: 'restricted',
    statusLabel: '🟡 Ограничен (Очереди 12–48 часов)',
    crossingType: 'Автобусы / Легковые авто',
    requirements: [
      'Загранпаспорт + Шенген D / ВНЖ ЕС',
      'Авто на номерах РФ НЕ ДОПУСКАЮТСЯ в ЕС'
    ],
    queueNotes: 'Сильные задержки из-за усиленного контроля со стороны Польши.',
    description: 'Единственный открытый пассажирский КПП с Польшей.',
    category: 'closed'
  },
  {
    id: 'kyakhta',
    name: 'КПП Кяхта — Алтанбулаг',
    fromCountry: 'Россия (Бурятия)',
    toCountry: 'Монголия',
    coordinates: [50.3547, 106.4525],
    status: 'open',
    statusLabel: '🟢 Открыт',
    crossingType: 'Автомобиль / Автобус',
    requirements: [
      'Загранпаспорт РФ (безвиз 30 дней)',
      'Монгольское автострахование'
    ],
    queueNotes: 'Быстрый досмотр.',
    description: 'Прямой автопереход из Улан-Удэ в Улан-Батор.',
    category: 'asia'
  },
  {
    id: 'zabaikalsk',
    name: 'КПП Забайкальск — Манчжурия',
    fromCountry: 'Россия (Забайкалье)',
    toCountry: 'Китай',
    coordinates: [49.6364, 117.3208],
    status: 'restricted',
    statusLabel: '🟡 Ограничен (Требуется спецразрешение)',
    crossingType: 'Автомобиль / Автобус / Поезд',
    requirements: [
      'Загранпаспорт + Виза КНР',
      'Временное вождение КНР / Согласование с турфирмой'
    ],
    queueNotes: 'Самостоятельный въезд на авто без турфирмы ограничен.',
    description: 'Главный сухопутный порт между РФ и КНР.',
    category: 'asia'
  },
  {
    id: 'samur_closed',
    name: 'КПП Яраг-Казмаляр / Самур',
    fromCountry: 'Россия (Дагестан)',
    toCountry: 'Азербайджан',
    coordinates: [41.6361, 48.4552],
    status: 'closed',
    statusLabel: '🔴 Сухопутный въезд ЗАКРЫТ',
    crossingType: 'Везд по суше ЗАПРЕЩЕН',
    requirements: [
      'Въезд в Азербайджан по суше закрыт карантином',
      'Въезд возможен ТОЛЬКО АВИАРЕЙСАМИ'
    ],
    queueNotes: 'Автомобили не пропускаются на въезд.',
    description: 'Особый режим Азербайджана запрещает сухопутный въезд.',
    category: 'closed'
  },
  {
    id: 'vaalimaa_closed',
    name: 'КПП Торфяновка / Ваалимаа',
    fromCountry: 'Россия (Ленинградская обл.)',
    toCountry: 'Финляндия',
    coordinates: [60.5961, 27.8631],
    status: 'closed',
    statusLabel: '🔴 Сухопутная граница полностью ЗАКРЫТА',
    crossingType: 'Проезд заблокирован',
    requirements: [
      'Все КПП закрыты решением правительства Финляндии',
      'Запрет въезда легковых авто на номерах РФ'
    ],
    queueNotes: 'Движение транспортных средств остановлено.',
    description: 'Полная блокировка сухопутной границы со стороны Финляндии.',
    category: 'closed'
  }
];

export const OverlandRoutesMap: React.FC = () => {
  const [center, setCenter] = useState<[number, number]>([48.0, 60.0]); // Centered on Eurasia / CIS
  const [zoom, setZoom] = useState<number>(3.8);
  const [selectedCheckpoint, setSelectedCheckpoint] = useState<MapCheckpoint | null>(CHECKPOINTS_DATA[0]);
  const [activeCategory, setActiveCategory] = useState<'all' | 'georgia' | 'kazakhstan' | 'belarus' | 'asia' | 'closed'>('all');

  const filteredCheckpoints = CHECKPOINTS_DATA.filter((cp) => {
    if (activeCategory === 'all') return true;
    return cp.category === activeCategory;
  });

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.8, 8));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.8, 2));
  const handleResetView = () => {
    setCenter([48.0, 60.0]);
    setZoom(3.8);
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden space-y-0">
      {/* Map Header Controls */}
      <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-slate-50 to-blue-50/30 dark:from-slate-800/60 dark:to-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Car className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">
              🗺️ Интерактивная карта авто-КПП из РФ (2026)
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Кликните по маркеру КПП, чтобы узнать правила проезда, документы, страховки и состояние границы
          </p>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {[
            { id: 'all', label: 'Все КПП' },
            { id: 'georgia', label: '🇬🇪 Грузия / Армения / Турция' },
            { id: 'kazakhstan', label: '🇰🇿 Казахстан / Азия' },
            { id: 'belarus', label: '🇧🇾 Беларусь' },
            { id: 'closed', label: '🔴 Закрытые зоны' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as any)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap transition cursor-pointer ${
                activeCategory === cat.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Map Container */}
      <div className="relative w-full h-[460px] bg-slate-100 dark:bg-slate-950 overflow-hidden">
        <Map
          center={center}
          zoom={zoom}
          onBoundsChanged={({ center, zoom }) => {
            setCenter(center);
            setZoom(zoom);
          }}
          attribution={false}
        >
          {/* Checkpoint Markers */}
          {filteredCheckpoints.map((cp) => {
            const isSelected = selectedCheckpoint?.id === cp.id;
            const markerColor =
              cp.status === 'open' ? '#10b981' : cp.status === 'restricted' ? '#f59e0b' : '#ef4444';

            return (
              <Marker
                key={cp.id}
                anchor={cp.coordinates}
                onClick={() => {
                  setSelectedCheckpoint(cp);
                  setCenter(cp.coordinates);
                }}
              >
                <div className="relative group cursor-pointer -translate-x-1/2 -translate-y-1/2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg transition-transform ${
                      isSelected ? 'scale-125 ring-4 ring-blue-500/50 z-20' : 'hover:scale-110 z-10'
                    }`}
                    style={{ backgroundColor: markerColor }}
                  >
                    {cp.status === 'open' ? '✓' : cp.status === 'restricted' ? '!' : '✕'}
                  </div>

                  {/* Marker Pulse effect for open borders */}
                  {cp.status === 'open' && (
                    <span
                      className="absolute inset-0 rounded-full animate-ping opacity-40 pointer-events-none"
                      style={{ backgroundColor: markerColor }}
                    />
                  )}
                </div>
              </Marker>
            );
          })}

          {/* Selected Overlay Popup on Map */}
          {selectedCheckpoint && (
            <Overlay anchor={selectedCheckpoint.coordinates} offset={[0, -25]}>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 rounded-2xl shadow-xl w-64 -translate-x-1/2 -translate-y-full space-y-1.5 z-30 pointer-events-auto">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-black text-xs text-slate-900 dark:text-white truncate">
                    {selectedCheckpoint.name}
                  </span>
                  <button
                    onClick={() => setSelectedCheckpoint(null)}
                    className="text-slate-400 hover:text-slate-600 text-xs font-bold"
                  >
                    ✕
                  </button>
                </div>
                <p className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                  {selectedCheckpoint.fromCountry} ➔ {selectedCheckpoint.toCountry}
                </p>
                <div className="text-[10px] font-bold px-2 py-0.5 rounded-full inline-block bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {selectedCheckpoint.statusLabel}
                </div>
              </div>
            </Overlay>
          )}
        </Map>

        {/* Map Floating Navigation Controls */}
        <div className="absolute top-4 right-4 z-20 flex flex-col gap-1.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-1.5 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
          <button
            onClick={handleZoomIn}
            className="p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
            title="Приблизить"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
            title="Отдалить"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetView}
            className="p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
            title="Сбросить масштаб на Евразию"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Checkpoint Detail Card Panel below Map */}
      {selectedCheckpoint && (
        <div className="p-4 sm:p-5 bg-gradient-to-b from-white to-slate-50 dark:from-slate-900 dark:to-slate-900/90 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 dark:border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h4 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">
                  {selectedCheckpoint.name}
                </h4>
                <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300">
                  {selectedCheckpoint.fromCountry} ➔ {selectedCheckpoint.toCountry}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Режим прохода: <strong className="text-slate-700 dark:text-slate-300">{selectedCheckpoint.crossingType}</strong>
              </p>
            </div>

            <span
              className={`text-xs font-bold px-3 py-1 rounded-full self-start sm:self-center ${
                selectedCheckpoint.status === 'open'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300'
                  : selectedCheckpoint.status === 'restricted'
                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300'
                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-300'
              }`}
            >
              {selectedCheckpoint.statusLabel}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {selectedCheckpoint.description}
          </p>

          {selectedCheckpoint.queueNotes && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-200">
              <strong>⏱ Загруженность и очереди:</strong> {selectedCheckpoint.queueNotes}
            </div>
          )}

          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1.5">
              Необходимые документы и страховки:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {selectedCheckpoint.requirements.map((req, idx) => (
                <span
                  key={idx}
                  className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-medium"
                >
                  ✓ {req}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
