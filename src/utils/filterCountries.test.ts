import test from 'node:test';
import assert from 'node:assert/strict';
import { filterCountries, sortCountries, calculateRelocationBudget } from './filterCountries';
import { Country, FilterState } from '../types/country';

const mockCountries: Country[] = [
  {
    id: 'georgia',
    name: 'Грузия',
    nameEn: 'Georgia',
    code: 'GE',
    flagEmoji: '🇬🇪',
    capital: 'Тбилиси',
    region: 'CIS',
    entryType: 'visa-free',
    entryTypeLabel: 'Безвизовый',
    stayDaysWithoutVisa: '365 дней',
    passportRequirement: 'five-year',
    passportLabel: 'Достаточно 5-летнего',
    minFlightCostRub: 22000,
    flightRouteInfo: 'Прямые рейсы или через Ереван',
    currency: 'GEL',
    language: 'Грузинский',
    popularRank: 1,
    tags: ['digital-nomad', 'low-tax', 'easy-residence'],
    overview: 'Популярное направление с безвизом на 365 дней.',
    importantNotesForRf: [],
    visaRunPerspective: {
      allowed: true,
      status: 'Разрешен без ограничений',
      description: '365 дней обнуляются при выезде и въезде обратно.',
      risks: 'Минимальные, если есть штампы.',
      recommendations: 'Популярный визаран в Армению или Турцию.',
    },
    checklist: [],
    legalizationMethods: [],
    banks: [],
    housing: {
      averageRentUsd: 550,
      minEconomyRentUsd: 400,
      currencyLocal: 'GEL',
      popularDistricts: ['Ваке', 'Сабуртало'],
      tips: 'Торг уместен',
      platforms: [],
    },
    isEaeuMember: false,
    qualityOfLifeRating: 4.2,
    freedomRating: 4.5,
    petTransport: {
      microchipRequired: true,
      rabiesVaccine: 'Обязательна вакцина от бешенства',
      titersRequired: false,
      certificateType: 'Ветеринарное свидетельство формы №1',
      notes: 'Стандартные правила',
    },
    telegramChats: [],
    vacancies: [],
  },
  {
    id: 'kazakhstan',
    name: 'Казахстан',
    nameEn: 'Kazakhstan',
    code: 'KZ',
    flagEmoji: '🇰🇿',
    capital: 'Астана',
    region: 'CIS',
    entryType: 'rf-passport',
    entryTypeLabel: 'По паспорту РФ',
    stayDaysWithoutVisa: '90 дней (с РВП/регистрацией)',
    passportRequirement: 'internal',
    passportLabel: 'Можно внутренний РФ',
    minFlightCostRub: 15000,
    flightRouteInfo: 'Прямые рейсы и поезда',
    currency: 'KZT',
    language: 'Казахский, русский',
    popularRank: 2,
    tags: ['rf-passport', 'it-hub'],
    overview: 'Въезд по внутреннему паспорту.',
    importantNotesForRf: [],
    visaRunPerspective: {
      allowed: false,
      status: 'Запрещен или крайне рискован',
      description: 'Визаран полностью отменен. Правило 90/180 строго.',
      risks: 'Депортация и запрет на въезд при нарушении сроков.',
      recommendations: 'Оформляйте РВП или ВНЖ.',
    },
    checklist: [],
    legalizationMethods: [],
    banks: [],
    housing: {
      averageRentUsd: 600,
      minEconomyRentUsd: 450,
      currencyLocal: 'KZT',
      popularDistricts: ['Медеу', 'Бостандык'],
      tips: 'Проверяйте договор',
      platforms: [],
    },
    isEaeuMember: true,
    qualityOfLifeRating: 3.7,
    freedomRating: 3.0,
    eaeuPrivileges: {
      isEaeu: true,
      pensionTransfer: 'Возможность перевода пенсии между РФ и Казахстаном.',
      workWithoutPermit: 'Право работать без патента и разрешения.',
      medicalCare: 'Доступ к ОМС наравне с гражданами.',
      simplifiedPets: 'Упрощенный ввоз без титров на антитела бешенства.',
    },
    petTransport: {
      microchipRequired: true,
      rabiesVaccine: 'Обязательна вакцина от бешенства',
      titersRequired: false,
      certificateType: 'Ветеринарное свидетельство ЕАЭС',
      notes: 'Упрощено для ЕАЭС',
    },
    telegramChats: [],
    vacancies: [],
  },
  {
    id: 'spain',
    name: 'Испания',
    nameEn: 'Spain',
    code: 'ES',
    flagEmoji: '🇪🇸',
    capital: 'Мадрид',
    region: 'Europe',
    entryType: 'visa-required',
    entryTypeLabel: 'Нужна виза заранее',
    stayDaysWithoutVisa: 'Шенген 90/180',
    passportRequirement: 'biometric-ten-year',
    passportLabel: 'Обязателен биометрический 10-летний',
    minFlightCostRub: 55000,
    flightRouteInfo: 'Пересадки в Стамбуле/Ереване',
    currency: 'EUR',
    language: 'Испанский',
    popularRank: 5,
    tags: ['digital-nomad', 'eu-residence'],
    overview: 'Виза цифрового кочевника в ЕС.',
    importantNotesForRf: [],
    visaRunPerspective: {
      allowed: false,
      status: 'Не применимо (нужна виза)',
      description: 'Шенгенские правила 90/180 действуют жестко.',
      risks: 'Нарушение шенгенского режима влечет бан на въезд в ЕС.',
      recommendations: 'Получайте ВНЖ или DNV.',
    },
    checklist: [],
    legalizationMethods: [],
    banks: [],
    housing: {
      averageRentUsd: 1100,
      minEconomyRentUsd: 900,
      currencyLocal: 'EUR',
      popularDistricts: ['Мадрид Центр'],
      tips: 'Требуется депозит',
      platforms: [],
    },
    isEaeuMember: false,
    qualityOfLifeRating: 4.8,
    freedomRating: 5.0,
    petTransport: {
      microchipRequired: true,
      rabiesVaccine: 'Обязательна вакцина от бешенства',
      titersRequired: true,
      certificateType: 'EU Vet Certificate',
      notes: 'Требуется титр антител к бешенству',
    },
    telegramChats: [],
    vacancies: [],
  },
];

test('filterCountries filters by search query in Russian or English', () => {
  const filterRu: FilterState = {
    searchQuery: 'груз',
    entryType: 'all',
    passportRequirement: 'all',
    region: 'all',
    selectedTag: 'all',
  };
  const resRu = filterCountries(mockCountries, filterRu);
  assert.equal(resRu.length, 1);
  assert.equal(resRu[0].id, 'georgia');

  const filterEn: FilterState = {
    searchQuery: 'spain',
    entryType: 'all',
    passportRequirement: 'all',
    region: 'all',
    selectedTag: 'all',
  };
  const resEn = filterCountries(mockCountries, filterEn);
  assert.equal(resEn.length, 1);
  assert.equal(resEn[0].id, 'spain');
});

test('filterCountries filters by entry type', () => {
  const filter: FilterState = {
    searchQuery: '',
    entryType: 'rf-passport',
    passportRequirement: 'all',
    region: 'all',
    selectedTag: 'all',
  };
  const res = filterCountries(mockCountries, filter);
  assert.equal(res.length, 1);
  assert.equal(res[0].id, 'kazakhstan');
});

test('filterCountries filters by passport requirement: internal passport', () => {
  const filter: FilterState = {
    searchQuery: '',
    entryType: 'all',
    passportRequirement: 'internal',
    region: 'all',
    selectedTag: 'all',
  };
  const res = filterCountries(mockCountries, filter);
  assert.equal(res.length, 1);
  assert.equal(res[0].id, 'kazakhstan');
});

test('sortCountries sorts properly by flight cost and stay period', () => {
  const sortedFlights = sortCountries(mockCountries, 'flight-asc');
  assert.equal(sortedFlights[0].id, 'kazakhstan'); // 15000
  assert.equal(sortedFlights[2].id, 'spain'); // 55000

  const sortedStay = sortCountries(mockCountries, 'stay-desc');
  assert.equal(sortedStay[0].id, 'georgia'); // 365 days
});

test('calculateRelocationBudget computes costs accurately', () => {
  const result = calculateRelocationBudget({
    flightCostRub: 20000,
    rentCostUsd: 500,
    usdToRubRate: 100,
    adultCount: 2,
    monthsBuffer: 2,
    depositMonths: 1,
    legalizationCostUsd: 200,
    includePets: true,
    lifestyle: 'comfortable',
  });

  assert.equal(result.flightsTotalRub, 40000);
  assert.equal(result.petsCostUsd, 350);
  assert.ok(result.totalUsd > 1000);
  assert.ok(result.totalRub > 100000);
  assert.ok(result.breakdown.length >= 5);
});
