import { Country, FilterState, SortOption, BudgetCalculationParams, BudgetCalculationResult } from '../types/country';

/**
 * Filter countries based on user search query and categorical filters.
 */
export function filterCountries(countries: Country[], filters: FilterState): Country[] {
  const query = filters.searchQuery.trim().toLowerCase();

  return countries.filter((country) => {
    // Search query matching against Russian name, English name, capital, tags
    if (query) {
      const matchName = country.name.toLowerCase().includes(query);
      const matchNameEn = country.nameEn.toLowerCase().includes(query);
      const matchCapital = country.capital.toLowerCase().includes(query);
      const matchTags = country.tags.some((tag) => tag.toLowerCase().includes(query));
      if (!matchName && !matchNameEn && !matchCapital && !matchTags) {
        return false;
      }
    }

    // Entry type filter
    if (filters.entryType !== 'all') {
      if (country.entryType !== filters.entryType) {
        return false;
      }
    }

    // Passport requirement filter
    if (filters.passportRequirement !== 'all') {
      if (filters.passportRequirement === 'internal') {
        if (country.passportRequirement !== 'internal') return false;
      } else if (filters.passportRequirement === 'five-year') {
        if (country.passportRequirement !== 'five-year' && country.passportRequirement !== 'internal') return false;
      } else if (filters.passportRequirement === 'biometric-ten-year') {
        if (country.passportRequirement !== 'biometric-ten-year') {
          return false;
        }
      }
    }

    // Region filter
    if (filters.region !== 'all') {
      if (country.region !== filters.region) {
        return false;
      }
    }

    // Tag filter
    if (filters.selectedTag && filters.selectedTag !== 'all') {
      if (filters.selectedTag === 'thai-medicine') {
        const isThaiMedicineOk =
          country.tags.includes('thai-medicine') ||
          country.plantMedicinePolicy?.status === 'legal' ||
          country.plantMedicinePolicy?.status === 'decriminalized';
        if (!isThaiMedicineOk) {
          return false;
        }
      } else if (!country.tags.includes(filters.selectedTag)) {
        return false;
      }
    }

    // Only developed countries filter
    if (filters.onlyDeveloped) {
      if (!country.tags.includes('developed')) {
        return false;
      }
    }

    // Max flight cost
    if (filters.maxFlightCostRub && filters.maxFlightCostRub > 0) {
      if (country.minFlightCostRub > filters.maxFlightCostRub) {
        return false;
      }
    }

    // Max rent cost
    if (filters.maxRentUsd && filters.maxRentUsd > 0) {
      if (country.housing.averageRentUsd > filters.maxRentUsd) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Sort countries list by selected criteria.
 */
export function sortCountries(countries: Country[], sortBy: SortOption): Country[] {
  const sorted = [...countries];

  switch (sortBy) {
    case 'popular':
      return sorted.sort((a, b) => a.popularRank - b.popularRank);
    case 'name-asc':
      return sorted.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    case 'flight-asc':
      return sorted.sort((a, b) => a.minFlightCostRub - b.minFlightCostRub);
    case 'rent-asc':
      return sorted.sort((a, b) => a.housing.averageRentUsd - b.housing.averageRentUsd);
    case 'min-budget-asc':
      return sorted.sort((a, b) => {
        const budgetA = a.minFlightCostRub + (a.housing.minEconomyRentUsd + 350) * 95;
        const budgetB = b.minFlightCostRub + (b.housing.minEconomyRentUsd + 350) * 95;
        return budgetA - budgetB;
      });
    case 'stay-desc':
      return sorted.sort((a, b) => {
        const getStayScore = (c: Country) => {
          if (c.stayDaysWithoutVisa.includes('365')) return 365;
          if (c.stayDaysWithoutVisa.includes('180')) return 180;
          if (c.stayDaysWithoutVisa.includes('90')) return 90;
          if (c.stayDaysWithoutVisa.includes('60')) return 60;
          if (c.stayDaysWithoutVisa.includes('30')) return 30;
          return 0;
        };
        return getStayScore(b) - getStayScore(a);
      });
    default:
      return sorted;
  }
}

/**
 * Calculate estimated relocation budget for the first N months.
 */
export function calculateRelocationBudget(params: BudgetCalculationParams): BudgetCalculationResult {
  const rate = params.usdToRubRate || 95;
  const adults = Math.max(1, params.adultCount);
  const months = Math.max(1, params.monthsBuffer);
  const depositRatio = params.depositMonths >= 0 ? params.depositMonths : 1;

  // Multiplier based on lifestyle
  const lifestyleMultiplier = params.lifestyle === 'budget' ? 0.85 : params.lifestyle === 'comfortable' ? 1.0 : 1.45;

  const flightsTotalRub = params.flightCostRub * adults;
  const flightsTotalUsd = Math.round(flightsTotalRub / rate);

  const rentPerMonthUsd = Math.round(params.rentCostUsd * (adults > 1 ? 1.25 : 1.0));
  const rentTotalUsd = rentPerMonthUsd * months;
  const depositTotalUsd = Math.round(rentPerMonthUsd * depositRatio);

  // Living buffer per adult per month (food, transit, mobile, misc)
  const baseLivingCostUsdPerAdult = 450 * lifestyleMultiplier;
  const livingBufferUsd = Math.round(baseLivingCostUsdPerAdult * adults * months);

  const legalizationTotalUsd = params.legalizationCostUsd * adults;
  const petsCostUsd = params.includePets ? 350 : 0;

  const totalUsd = flightsTotalUsd + rentTotalUsd + depositTotalUsd + livingBufferUsd + legalizationTotalUsd + petsCostUsd;
  const totalRub = Math.round(totalUsd * rate);

  const breakdown = [
    { label: `Авиабилеты (${adults} чел.)`, amountRub: flightsTotalRub, amountUsd: flightsTotalUsd },
    { label: `Аренда жилья (${months} мес.)`, amountRub: rentTotalUsd * rate, amountUsd: rentTotalUsd },
    { label: `Залог за жилье (${depositRatio} мес.)`, amountRub: depositTotalUsd * rate, amountUsd: depositTotalUsd },
    { label: `Подушка на жизнь (${months} мес.)`, amountRub: livingBufferUsd * rate, amountUsd: livingBufferUsd },
    { label: `Оформление документов и ВНЖ`, amountRub: legalizationTotalUsd * rate, amountUsd: legalizationTotalUsd },
  ];

  if (params.includePets) {
    breakdown.push({
      label: 'Перевозка и документы питомца',
      amountRub: petsCostUsd * rate,
      amountUsd: petsCostUsd,
    });
  }

  return {
    totalRub,
    totalUsd,
    flightsTotalRub,
    rentTotalUsd,
    depositTotalUsd,
    livingBufferUsd,
    legalizationTotalUsd,
    petsCostUsd,
    breakdown,
  };
}
