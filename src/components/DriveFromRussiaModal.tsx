import React, { useState } from 'react';
import {
  X,
  Car,
  ShieldCheck,
  AlertTriangle,
  Info,
  Check,
  ExternalLink,
  MapPin,
  Clock,
  Compass,
  FileText,
  Search
} from 'lucide-react';

interface DriveFromRussiaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface AutoRoute {
  id: string;
  countryName: string;
  countryFlag: string;
  category: 'direct' | 'transit_1' | 'transit_2' | 'closed';
  categoryLabel: string;
  routeTitle: string;
  routeChain: string;
  checkpoints: string[];
  documentsRequired: string[];
  vehicleRequirements: string[];
  insurancesRequired: string[];
  maxCarStayDays: string;
  status: 'open' | 'restricted' | 'closed';
  statusLabel: string;
  queueNotice: string;
  detailedGuide: string;
}

const AUTO_ROUTES: AutoRoute[] = [
  {
    id: 'georgia-drive',
    countryName: 'Грузия',
    countryFlag: '🇬🇪',
    category: 'direct',
    categoryLabel: 'Прямой авто-маршрут из РФ',
    routeTitle: 'Москва / Ростов-на-Дону ➔ Владикавказ ➔ КПП Верхний Ларс ➔ Тбилиси / Батуми',
    routeChain: '🇷🇺 Россия ➔ 🇬🇪 Грузия',
    checkpoints: ['КПП Верхний Ларс (Россия, Северная Осетия)', 'КПП Казбеги (Грузия)'],
    documentsRequired: [
      'Загранпаспорт РФ (действителен от 3 месяцев)',
      'Свидетельство о регистрации ТС (СТС)',
      'Водительские права РФ (пластик)',
      'Нотариальная доверенность с правом выезда за рубеж (если машина оформлена не на водителя)'
    ],
    vehicleRequirements: [
      'Пеший переход ЗАПРЕЩЕН! Можно только на авто, автобусе, мотоцикле, велосипеде',
      'Номера РФ разрешены',
      'Тонировка передних боковых стекол строго ЗАПРЕЩЕНА в Грузии'
    ],
    insurancesRequired: [
      'Обязательная грузинская автостраховка TPL (покупается онлайн на tpl.ge или перед КПП)'
    ],
    maxCarStayDays: 'До 90 дней без растаможки / временного ввоза (затем необходим выезд)',
    status: 'open',
    statusLabel: '🟢 Открыт 24/7 (зависит от погоды)',
    queueNotice: 'В пиковый сезон (лето, праздники) и зимой из-за схода лавин задержки на КПП Верхний Ларс могут составлять от 2 до 12 часов.',
    detailedGuide: 'Единственный прямой легальный автопереход между РФ и Грузией. Дорога идет по живописной Военно-Грузинской дороге через Крестовый перевал.'
  },
  {
    id: 'kazakhstan-drive',
    countryName: 'Казахстан',
    countryFlag: '🇰🇿',
    category: 'direct',
    categoryLabel: 'Прямой авто-маршрут из РФ',
    routeTitle: 'Самара / Саратов / Оренбург / Челябинск / Омск ➔ КПП ➔ Уральск / Астана / Алматы',
    routeChain: '🇷🇺 Россия ➔ 🇰🇿 Казахстан',
    checkpoints: [
      'КПП Маштаково / Поганово (Самара — Уральск)',
      'КПП Петухово (Курган — Петропавловск)',
      'КПП Троицк (Челябинск — Костанай)',
      'КПП Озинки (Саратов — Уральск)'
    ],
    documentsRequired: [
      'Внутренний паспорт РФ или Загранпаспорт',
      'СТС и Водительские права РФ',
      'Доверенность на авто с правом выезда из РФ (при необходимости)'
    ],
    vehicleRequirements: [
      'Номера РФ разрешены',
      'Наличие наклейки RUS на кузове',
      'Дневной свет / ближний свет фари всегда включен'
    ],
    insurancesRequired: [
      'Автостраховка ОГПО Казахстана (покупается сразу после въезда, штраф около 100$)'
    ],
    maxCarStayDays: 'До 1 года без растаможки с правом продления при наличии ВНЖ / регистрации',
    status: 'open',
    statusLabel: '🟢 Открыт 24/7 (более 30 КПП)',
    queueNotice: 'Очереди на крупных КПП (Маштаково, Петухово) в выходные могут составлять 1–3 часа.',
    detailedGuide: 'Самая длинная непрерывная сухопутная граница в мире. Граждане РФ въезжают без виз и миграционных карт.'
  },
  {
    id: 'belarus-drive',
    countryName: 'Беларусь',
    countryFlag: '🇧🇾',
    category: 'direct',
    categoryLabel: 'Прямой авто-маршрут из РФ',
    routeTitle: 'Москва ➔ Трасса М1 (Смоленск) ➔ Минск / Брест',
    routeChain: '🇷🇺 Россия ➔ 🇧🇾 Беларусь',
    checkpoints: [
      'КПП Красная Горка (М1 Смоленск — Минск)',
      'КПП Езерище (Псков — Витебск)',
      'КПП Лобок'
    ],
    documentsRequired: [
      'Внутренний паспорт РФ или Загранпаспорт',
      'СТС и Водительские права РФ'
    ],
    vehicleRequirements: [
      'Свободный проезд для граждан РФ и РБ',
      'Штампы в паспорт не ставятся'
    ],
    insurancesRequired: [
      'Белорусская Синяя карта (приобретается на АЗС перед границей)'
    ],
    maxCarStayDays: 'Без ограничений для граждан Союзного государства',
    status: 'open',
    statusLabel: '🟢 Открыт (Свободный проезд)',
    queueNotice: 'Проверки выборочные, задержки минимальные (5–15 минут).',
    detailedGuide: 'Единое союзное государство. Наиболее простой автомаршрут из центральной России.'
  },
  {
    id: 'armenia-drive',
    countryName: 'Армения (Транзит через Грузию)',
    countryFlag: '🇦🇲',
    category: 'transit_1',
    categoryLabel: 'Транзитный авто-маршрут',
    routeTitle: 'РФ (Владикавказ) ➔ Грузия (Верхний Ларс ➔ Тбилиси) ➔ КПП Садахло / Баграташен ➔ Ереван',
    routeChain: '🇷🇺 Россия ➔ 🇬🇪 Грузия (Транзит) ➔ 🇦🇲 Армения',
    checkpoints: [
      'КПП Верхний Ларс (РФ — Грузия)',
      'КПП Садахло / Баграташен (Грузия — Армения)'
    ],
    documentsRequired: [
      'Загранпаспорт РФ (для транзита через Грузию)',
      'СТС, Водительские права РФ',
      'Доверенность на авто (если авто не на водителя)'
    ],
    vehicleRequirements: [
      'Автомобиль должен соответствовать требованиям Грузии и Армении',
      'Проезд через территорию Грузии по Военно-Грузинской дороге'
    ],
    insurancesRequired: [
      'Грузинская TPL (на транзит) + Армянское ОСАГО (оформляется на КПП Баграташен)'
    ],
    maxCarStayDays: 'До 1 года без растаможки (временный ввоз ЕАЭС)',
    status: 'open',
    statusLabel: '🟢 Открыт 24/7',
    queueNotice: 'Общее время в пути из Москвы — около 24–30 часов активного вождения.',
    detailedGuide: 'Популярный автомобильный маршрут в Армению. На границе Армении оформляется местное ОСАГО.'
  },
  {
    id: 'turkey-drive',
    countryName: 'Турция (Транзит через Грузию)',
    countryFlag: '🇹🇷',
    category: 'transit_1',
    categoryLabel: 'Транзитный авто-маршрут',
    routeTitle: 'РФ (Верхний Ларс) ➔ Грузия (Батуми) ➔ КПП Сарпи ➔ Трабзон ➔ Самсун ➔ Анкара / Анталья / Стамбул',
    routeChain: '🇷🇺 Россия ➔ 🇬🇪 Грузия (Транзит) ➔ 🇹🇷 Турция',
    checkpoints: [
      'КПП Верхний Ларс (РФ — Грузия)',
      'КПП Сарпи / Хопа (Грузия — Турция)'
    ],
    documentsRequired: [
      'Загранпаспорт РФ (действителен от 6 месяцев)',
      'СТС, Права РФ',
      'Нотариальная доверенность на авто с переводом на турецкий или английский'
    ],
    vehicleRequirements: [
      'Въезд на номерах РФ разрешен',
      'При наличии туристического ВНЖ (Икамет) авто может находиться в Турции ДО 2 ЛЕТ без растаможки!'
    ],
    insurancesRequired: [
      'TPL Грузия + Турецкая автостраховка (покупается в терминале КПП Сарпи)'
    ],
    maxCarStayDays: 'До 90 дней для туристов / До 730 дней при наличии турецкого ВНЖ (Икамет)',
    status: 'open',
    statusLabel: '🟢 Открыт 24/7',
    queueNotice: 'На КПП Сарпи время прохождения занимает от 30 до 90 минут.',
    detailedGuide: 'Отличный автомобильный маршрут к Черноморскому и Средиземноморскому побережью Турции.'
  },
  {
    id: 'kyrgyzstan-drive',
    countryName: 'Кыргызстан (Транзит через Казахстан)',
    countryFlag: '🇰🇬',
    category: 'transit_1',
    categoryLabel: 'Транзитный авто-маршрут',
    routeTitle: 'РФ ➔ Казахстан (Астана / Алматы) ➔ КПП Кордай / Ак-Жол ➔ Бишкек / Иссык-Куль',
    routeChain: '🇷🇺 Россия ➔ 🇰🇿 Казахстан (Транзит) ➔ 🇰🇬 Кыргызстан',
    checkpoints: [
      'КПП Маштаково / Петухово (РФ — Казахстан)',
      'КПП Ак-Жол / Кордай (Казахстан — Кыргызстан)'
    ],
    documentsRequired: [
      'Внутренний паспорт РФ или Загранпаспорт',
      'СТС и Водительские права'
    ],
    vehicleRequirements: ['Страны члены ЕАЭС — упрощенный порядок'],
    insurancesRequired: ['ОГПО Казахстан + Автостраховка Кыргызстана'],
    maxCarStayDays: 'До 1 года без растаможки (правила ЕАЭС)',
    status: 'open',
    statusLabel: '🟢 Открыт 24/7',
    queueNotice: 'На КПП Кордай быстрая процедура досмотра.',
    detailedGuide: 'Удобная автопоездка на живописное озеро Иссык-Куль и в Бишкек.'
  },
  {
    id: 'uzbekistan-drive',
    countryName: 'Узбекистан (Транзит через Казахстан)',
    countryFlag: '🇺🇿',
    category: 'transit_1',
    categoryLabel: 'Транзитный авто-маршрут',
    routeTitle: 'РФ (Самара/Астрахань) ➔ Казахстан (Шымкент) ➔ КПП Черняевка / Жибек Жолы ➔ Ташкент',
    routeChain: '🇷🇺 Россия ➔ 🇰🇿 Казахстан (Транзит) ➔ 🇺🇿 Узбекистан',
    checkpoints: [
      'КПП Маштаково / Атырау (РФ — Казахстан)',
      'КПП Жибек Жолы / Черняевка (Казахстан — Узбекистан)'
    ],
    documentsRequired: [
      'Загранпаспорт РФ (обязателен для Узбекистана)',
      'СТС, Права РФ, Доверенность'
    ],
    vehicleRequirements: ['Оформление временного ввоза ТС на границе Узбекистана'],
    insurancesRequired: ['ОГПО Казахстан + ОСАГО Узбекистан (оформляется на границе)'],
    maxCarStayDays: 'До 90 дней (с возможностью продления)',
    status: 'open',
    statusLabel: '🟢 Открыт 24/7',
    queueNotice: 'Очереди на узбекской границе могут составлять 1–3 часа.',
    detailedGuide: 'Автомобильный путь в Ташкент, Самарканд и Бухару через Казахстан.'
  },
  {
    id: 'mongolia-drive',
    countryName: 'Монголия',
    countryFlag: '🇲🇳',
    category: 'direct',
    categoryLabel: 'Прямой авто-маршрут из РФ',
    routeTitle: 'Улан-Удэ / Горно-Алтайск ➔ КПП Кяхта / Ташанта ➔ Улан-Батор',
    routeChain: '🇷🇺 Россия ➔ 🇲🇳 Монголия',
    checkpoints: ['КПП Кяхта — Алтанбулаг (Бурятия)', 'КПП Ташанта — Цагааннуур (Алтай)'],
    documentsRequired: ['Загранпаспорт РФ (безвиз 30 дней)', 'СТС, Права'],
    vehicleRequirements: ['Номера РФ разрешены'],
    insurancesRequired: ['Монгольское автострахование на границе'],
    maxCarStayDays: 'До 30 дней',
    status: 'open',
    statusLabel: '🟢 Открыт',
    queueNotice: 'Небольшой трафик, быстрый переход.',
    detailedGuide: 'Прямой автомобильный маршрут из Сибири и Алтая.'
  },
  {
    id: 'china-drive',
    countryName: 'Китай',
    countryFlag: '🇨🇳',
    category: 'direct',
    categoryLabel: 'Прямой авто-маршрут из РФ (со спецразрешением)',
    routeTitle: 'Забайкальск / Благовещенск / Владивосток ➔ КПП ➔ Манчжурия / Хэйхэ / Суйфэньхэ',
    routeChain: '🇷🇺 Россия ➔ 🇨🇳 Китай',
    checkpoints: ['КПП Забайкальск — Манчжурия', 'КПП Благовещенск — Хэйхэ (Мост через Амур)', 'КПП Пограничный'],
    documentsRequired: [
      'Загранпаспорт + Виза КНР (L/M/X) или группа безвиз',
      'Китайское временное водительское разрешение (China Temporary Driving Permit)'
    ],
    vehicleRequirements: [
      'Въезд на личном авто с номерами РФ ТРЕБУЕТ предварительного согласования с аккредитованной китайской турфирмой и сопровождения гида'
    ],
    insurancesRequired: ['Китайская автостраховка'],
    maxCarStayDays: 'Согласно визе и разрешению на авто',
    status: 'restricted',
    statusLabel: '🟡 Ограничен (Требуется спецразрешение)',
    queueNotice: 'Самостоятельный въезд на авто без турфирмы-организатора ограничен.',
    detailedGuide: 'Автопоездки в Китай требуют организованного автопробега или автотуристического разрешения.'
  },
  {
    id: 'azerbaijan-drive',
    countryName: 'Азербайджан',
    countryFlag: '🇦🇿',
    category: 'closed',
    categoryLabel: 'СУХОПУТНЫЙ ВЪЕЗД ЗАКРЫТ',
    routeTitle: 'Дагестан (КПП Яраг-Казмаляр / Самур) ➔ Баку',
    routeChain: '🇷🇺 Россия ❌ 🇦🇿 Азербайджан',
    checkpoints: ['КПП Яраг-Казмаляр / Самур (Дагестан)'],
    documentsRequired: ['Загранпаспорт'],
    vehicleRequirements: ['ВЪЕЗД НА АВТОМОБИЛЕ В АЗЕРБАЙДЖАН ЗАКРЫТ'],
    insurancesRequired: ['Н/Д'],
    maxCarStayDays: '0 дней',
    status: 'closed',
    statusLabel: '🔴 Сухопутная граница ЗАКРЫТА на въезд',
    queueNotice: 'Особый карантинный режим Азербайджана запрещает въезд иностранцев по суше.',
    detailedGuide: 'Въезд в Азербайджан возможен ТОЛЬКО АВИАРЕЙСАМИ! Выезд из Азербайджана по суше разрешен.'
  },
  {
    id: 'eu-drive-closed',
    countryName: 'Страны ЕС (Финляндия, Эстония, Латвия, Литва, Польша)',
    countryFlag: '🇪🇺',
    category: 'closed',
    categoryLabel: 'ЗАПРЕТ НА АВТО С НОМЕРАМИ РФ',
    routeTitle: 'РФ / Беларусь ➔ Финляндия / Страны Балтии / Польша',
    routeChain: '🇷🇺 Россия / 🇧🇾 Беларусь ❌ 🇪🇺 Европейский Союз',
    checkpoints: ['КПП Торфяновка (Финляндия)', 'КПП Нарва / Убылинка (Эстония/Латвия)', 'КПП Брест (Польша)'],
    documentsRequired: ['Загранпаспорт + Шенген / ВНЖ ЕС'],
    vehicleRequirements: ['ВЪЕЗД ЛЕГКОВЫХ АВТОМОБИЛЕЙ С НОМЕРАМИ РФ В ЕС ЗАПРЕЩЕН!'],
    insurancesRequired: ['Зеленая карта ЕС не действует'],
    maxCarStayDays: '0 дней (для авто с номерами РФ)',
    status: 'closed',
    statusLabel: '🔴 Запрет въезда авто с номерами РФ',
    queueNotice: 'Автомобили на российских регистрационных номерах конфискуются или разворачиваются на границе ЕС.',
    detailedGuide: 'Решениями ЕС въезд авто на номерах РФ заблокирован. Въезд в ЕС возможен автобусами или на авто с европейскими/нейтральными номерами.'
  }
];

import { OverlandRoutesMap } from './OverlandRoutesMap';

export const DriveFromRussiaModal: React.FC<DriveFromRussiaModalProps> = ({
  isOpen,
  onClose
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'direct' | 'transit_1' | 'closed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  if (!isOpen) return null;

  const filteredRoutes = AUTO_ROUTES.filter((r) => {
    const matchesCategory = selectedCategory === 'all' || r.category === selectedCategory;
    const matchesSearch =
      r.countryName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.routeTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.detailedGuide.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-all">
        {/* Modal Header */}
        <div className="p-4 sm:p-6 pb-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-b from-slate-50 to-white dark:from-slate-800/50 dark:to-slate-900 flex-shrink-0">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-sm">
                <Car className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  🚗 Автомобильный навигатор из РФ (2026)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Все страны, куда можно доехать на машине из России: КПП, документы, автостраховки и ограничения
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

          {/* Search & Filter bar */}
          <div className="mt-4 flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск страны или КПП (например, Грузия, Маштаково)..."
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 self-start sm:self-auto">
              <button
                onClick={() => setViewMode('map')}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                  viewMode === 'map'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <span>🗺️ Карта КПП</span>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <span>📋 Список маршрутов</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {/* Important Rules Banner */}
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 dark:text-amber-200/90 space-y-1">
              <strong className="block font-bold">Главные правила авто-путешествий из РФ (2026):</strong>
              <p>• <strong>Автостраховка</strong> обязательна сразу при въезде в каждую новую страну (TPL в Грузии, ОГПО в Казахстане, ОСАГО Армении/Узбекистана).</p>
              <p>• <strong>Машина не на вас?</strong> Обязательна нотариальная доверенность с явным указанием «с правом выезда за пределы РФ».</p>
              <p>• <strong>Запрет в ЕС:</strong> Автомобили с регистрационными номерами РФ заблокированы для въезда в страны ЕС (Финляндия, Польша, Балтия).</p>
            </div>
          </div>

          {/* Render Interactive Map when viewMode === 'map' */}
          {viewMode === 'map' && <OverlandRoutesMap />}

          {/* Route Cards List */}
          {(viewMode === 'list' || !viewMode) && (
            <div className="space-y-4">
            {filteredRoutes.map((route) => (
              <div
                key={route.id}
                className={`p-5 rounded-2xl border transition shadow-xs space-y-3.5 ${
                  route.status === 'open'
                    ? 'bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700'
                    : route.status === 'restricted'
                    ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800'
                    : 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-700/60 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl select-none">{route.countryFlag}</span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-lg font-black text-slate-900 dark:text-white">
                          {route.countryName}
                        </h3>
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                          {route.categoryLabel}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                        {route.routeChain}
                      </p>
                    </div>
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

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">
                    Основной авто-маршрут:
                  </span>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {route.routeTitle}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {route.detailedGuide}
                </p>

                {route.queueNotice && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-200">
                    <strong>⏱ Ситуация на границе:</strong> {route.queueNotice}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
                    <strong className="block text-slate-900 dark:text-white mb-1.5 font-bold">
                      📄 Паспорт и документы водителя:
                    </strong>
                    <ul className="space-y-1 list-disc list-inside text-slate-600 dark:text-slate-300">
                      {route.documentsRequired.map((doc, dIdx) => (
                        <li key={dIdx}>{doc}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
                    <strong className="block text-slate-900 dark:text-white mb-1.5 font-bold">
                      🚘 Автомобиль и автостраховка:
                    </strong>
                    <p className="text-slate-700 dark:text-slate-300 mb-1">
                      <strong>Страховка:</strong> {route.insurancesRequired.join(', ')}
                    </p>
                    <p className="text-slate-700 dark:text-slate-300 mb-1">
                      <strong>Временный ввоз:</strong> {route.maxCarStayDays}
                    </p>
                    <div className="mt-1 space-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {route.vehicleRequirements.map((vReq, vIdx) => (
                        <p key={vIdx}>• {vReq}</p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          )}
        </div>
      </div>
    </div>
  );
};
