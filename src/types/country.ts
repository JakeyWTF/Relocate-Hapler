export type EntryType = 'visa-free' | 'visa-on-arrival' | 'visa-required' | 'rf-passport';
export type PassportRequirement = 'internal' | 'five-year' | 'biometric-ten-year' | 'six-months';
export type Region = 'all' | 'CIS' | 'Europe' | 'Asia' | 'MiddleEast' | 'Americas';
export type SortOption = 'popular' | 'name-asc' | 'flight-asc' | 'rent-asc' | 'stay-desc' | 'min-budget-asc';

export interface DocumentChecklistItem {
  id: string;
  title: string;
  description: string;
  critical: boolean;
  category: 'docs' | 'finance' | 'medical' | 'property' | 'pets';
}

export interface LegalizationMethod {
  title: string;
  type: 'visa-free-run' | 'digital-nomad' | 'business-sole-proprietor' | 'employment' | 'study' | 'residence-investment' | 'naturalization' | 'marriage' | 'repatriation';
  stayPeriod: string;
  description: string;
  difficulty: 'Легко' | 'Средне' | 'Сложно';
  keyRequirements: string[];
  detailedSteps?: string[];
  requiredDocuments?: string[];
  costsUsd?: string;
  processingTime?: string;
  renewalInfo?: string;
  citizenshipPath?: string;
}

export interface BankCardInfo {
  bankName: string;
  openRequirements: string;
  supportsNonResidents: boolean;
  currencies: string[];
  depositRequired: string;
  sanctionsNote?: string;
}

export interface HousingInfo {
  averageRentUsd: number;
  minEconomyRentUsd: number;
  standardRentUsd?: number;
  comfortRentUsd?: number;
  currencyLocal: string;
  popularDistricts: string[];
  tips: string;
  platforms: { name: string; url: string; description: string }[];
}

export interface TelegramChat {
  category: 'Общий / Экспаты' | 'Жилье / Аренда' | 'ВНЖ и документы' | 'IT / Работа' | 'IT & Работа' | 'Барахолка';
  name: string;
  link: string;
  description: string;
}

export interface Vacancy {
  id: string;
  countryId: string;
  title: string;
  company: string;
  salary: string;
  city: string;
  type: 'Удаленно' | 'Офис' | 'Гибрид';
  category: 'IT & Разработка' | 'Маркетинг & Продажи' | 'Дизайн' | 'Клиентский сервис' | 'Сфера услуг / Другое';
  description: string;
  contact: string;
  postedDate: string;
  isUserCreated?: boolean;
}

export interface VisaRunPerspective {
  allowed: boolean;
  status: string;
  description: string;
  risks: string;
  recommendations: string;
}

export interface PetTransportInfo {
  microchipRequired: boolean;
  rabiesVaccine: string;
  titersRequired: boolean;
  certificateType: string;
  notes: string;
}

export interface EaeuPrivileges {
  isEaeu: boolean;
  pensionTransfer: string;
  workWithoutPermit: string;
  medicalCare: string;
  simplifiedPets: string;
}

export interface LandBorderRoute {
  id: string;
  name: string;
  fromCountry: string;
  toCountry: string;
  crossingType: 'auto' | 'bus' | 'train' | 'pedestrian';
  crossingTypeLabel: string;
  status: 'open' | 'restricted' | 'closed';
  statusLabel: string;
  requirements: string[];
  queueNotes?: string;
  description: string;
}

export interface MultiCountryCorridor {
  id: string;
  title: string;
  countriesChain: string[];
  flagChain: string;
  totalDistanceKm?: number;
  estimatedHours: string;
  transitVisasRequired: string[];
  keyCheckpoints: string[];
  vehicleRules: string;
  description: string;
}

export interface PlantMedicinePolicy {
  status: 'legal' | 'decriminalized' | 'medical_only' | 'strict_illegal';
  statusLabel: string;
  badgeColor: string;
  summary: string;
  details: string;
}

export interface Country {
  id: string;
  name: string;
  nameEn: string;
  code: string;
  flagEmoji: string;
  capital: string;
  region: 'CIS' | 'Europe' | 'Asia' | 'MiddleEast' | 'Americas';
  entryType: EntryType;
  entryTypeLabel: string;
  stayDaysWithoutVisa: string;
  passportRequirement: PassportRequirement;
  passportLabel: string;
  minFlightCostRub: number;
  flightRouteInfo: string;
  currency: string;
  language: string;
  popularRank: number;
  tags: string[];
  overview: string;
  importantNotesForRf: string[];
  visaRunPerspective: VisaRunPerspective;
  petTransport: PetTransportInfo;
  isEaeuMember: boolean;
  eaeuPrivileges?: EaeuPrivileges;
  qualityOfLifeRating: number; // 1 to 5 stars
  freedomRating: number; // 1 to 5 stars (1 = North Korea, 5 = USA/EU)
  citizenshipSummary?: {
    yearsToCitizenship: string;
    dualCitizenshipAllowed: boolean;
    keyRequirements: string;
  };
  landBorderRoutes?: LandBorderRoute[];
  multiCountryCorridors?: MultiCountryCorridor[];
  plantMedicinePolicy?: PlantMedicinePolicy;
  checklist: DocumentChecklistItem[];
  legalizationMethods: LegalizationMethod[];
  banks: BankCardInfo[];
  housing: HousingInfo;
  telegramChats: TelegramChat[];
  vacancies: Vacancy[];
}

export interface FilterState {
  searchQuery: string;
  entryType: 'all' | EntryType;
  passportRequirement: 'all' | PassportRequirement;
  region: Region;
  selectedTag: string;
  onlyDeveloped?: boolean;
  maxFlightCostRub?: number;
  maxRentUsd?: number;
}

export interface BudgetCalculationParams {
  flightCostRub: number;
  rentCostUsd: number;
  usdToRubRate?: number;
  adultCount: number;
  monthsBuffer: number;
  depositMonths: number;
  legalizationCostUsd: number;
  includePets: boolean;
  lifestyle: 'budget' | 'comfortable' | 'premium';
}

export interface BudgetCalculationResult {
  totalRub: number;
  totalUsd: number;
  flightsTotalRub: number;
  rentTotalUsd: number;
  depositTotalUsd: number;
  livingBufferUsd: number;
  legalizationTotalUsd: number;
  petsCostUsd: number;
  breakdown: { label: string; amountRub: number; amountUsd: number }[];
}
