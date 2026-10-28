import { useState, useEffect, useMemo } from 'react';
import {
  Compass,
  Sparkles,
  Heart,
  Plane,
  ShieldCheck,
  CreditCard,
  FileCheck,
  Scale,
  MapPin,
} from 'lucide-react';
import { COUNTRIES_DATA } from './data/countries';
import { Country, FilterState, SortOption, Vacancy } from './types/country';
import { filterCountries, sortCountries } from './utils/filterCountries';
import { Navbar } from './components/Navbar';
import { FiltersBar } from './components/FiltersBar';
import { CountryCard } from './components/CountryCard';
import { CountryDetailModal } from './components/CountryDetailModal';
import { AiChatDrawer } from './components/AiChatDrawer';
import { AiUpdateModal } from './components/AiUpdateModal';
import { RelocationPlannerModal } from './components/RelocationPlannerModal';
import { CompareModal } from './components/CompareModal';
import { AddVacancyModal } from './components/AddVacancyModal';
import { DriveFromRussiaModal } from './components/DriveFromRussiaModal';
import { VisaRunMapModal } from './components/VisaRunMapModal';

export default function App() {
  // Theme state with local storage
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('relocate_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('relocate_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('relocate_theme', 'light');
    }
  }, [darkMode]);

  // Checklist state
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('relocate_checked_docs');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem('relocate_checked_docs', JSON.stringify(checkedDocs));
  }, [checkedDocs]);

  // Favorites state
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('relocate_favorites');
      return saved ? JSON.parse(saved) : ['georgia', 'armenia'];
    } catch {
      return ['georgia', 'armenia'];
    }
  });

  useEffect(() => {
    localStorage.setItem('relocate_favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Compare state
  const [compareList, setCompareList] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('relocate_compare');
      return saved ? JSON.parse(saved) : ['georgia', 'kazakhstan'];
    } catch {
      return ['georgia', 'kazakhstan'];
    }
  });

  useEffect(() => {
    localStorage.setItem('relocate_compare', JSON.stringify(compareList));
  }, [compareList]);

  // Vacancies state (seed data + user created)
  const [vacancies, setVacancies] = useState<Vacancy[]>(() => {
    const defaultVacancies = COUNTRIES_DATA.flatMap((c) => c.vacancies);
    try {
      const saved = localStorage.getItem('relocate_custom_vacancies');
      const custom: Vacancy[] = saved ? JSON.parse(saved) : [];
      return [...custom, ...defaultVacancies];
    } catch {
      return defaultVacancies;
    }
  });

  // Filters & Sorting state
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    entryType: 'all',
    passportRequirement: 'all',
    region: 'all',
    selectedTag: 'all',
  });
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');

  // Modal states
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [aiUpdateCountry, setAiUpdateCountry] = useState<Country | null>(null);
  const [isAiChatOpen, setIsAiChatOpen] = useState(false);
  const [chatCountryContext, setChatCountryContext] = useState<Country | null>(null);
  const [isPlannerOpen, setIsPlannerOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isDriveGuideOpen, setIsDriveGuideOpen] = useState(false);
  const [isVisaRunMapOpen, setIsVisaRunMapOpen] = useState(false);
  const [isAddVacancyOpen, setIsAddVacancyOpen] = useState(false);
  const [addVacancyCountry, setAddVacancyCountry] = useState<Country | null>(null);

  // Filtered and sorted countries
  const filteredCountries = useMemo(() => {
    let list = COUNTRIES_DATA;
    if (activeTab === 'favorites') {
      list = list.filter((c) => favorites.includes(c.id));
    }
    const filtered = filterCountries(list, filters);
    return sortCountries(filtered, sortBy);
  }, [filters, sortBy, activeTab, favorites]);

  // Compared countries
  const comparedCountries = useMemo(() => {
    return COUNTRIES_DATA.filter((c) => compareList.includes(c.id));
  }, [compareList]);

  // Handlers
  const handleToggleFavorite = (countryId: string) => {
    setFavorites((prev) =>
      prev.includes(countryId) ? prev.filter((id) => id !== countryId) : [...prev, countryId]
    );
  };

  const handleToggleCompare = (countryId: string) => {
    setCompareList((prev) => {
      if (prev.includes(countryId)) {
        return prev.filter((id) => id !== countryId);
      }
      if (prev.length >= 4) {
        alert('Можно сравнить не более 4 стран одновременно.');
        return prev;
      }
      return [...prev, countryId];
    });
  };

  const handleToggleDoc = (docId: string) => {
    setCheckedDocs((prev) => ({
      ...prev,
      [docId]: !prev[docId],
    }));
  };

  const handleResetDocs = (countryId: string) => {
    const country = COUNTRIES_DATA.find((c) => c.id === countryId);
    if (!country) return;
    setCheckedDocs((prev) => {
      const copy = { ...prev };
      country.checklist.forEach((item) => delete copy[item.id]);
      return copy;
    });
  };

  const handleAddVacancy = (newVacancy: Vacancy) => {
    setVacancies((prev) => [newVacancy, ...prev]);
    try {
      const saved = localStorage.getItem('relocate_custom_vacancies');
      const custom: Vacancy[] = saved ? JSON.parse(saved) : [];
      localStorage.setItem('relocate_custom_vacancies', JSON.stringify([newVacancy, ...custom]));
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenAiChat = (country?: Country) => {
    if (country) {
      setChatCountryContext(country);
    }
    setIsAiChatOpen(true);
  };

  const handleCheckAiUpdates = (country: Country) => {
    setAiUpdateCountry(country);
  };

  const handleResetFilters = () => {
    setFilters({
      searchQuery: '',
      entryType: 'all',
      passportRequirement: 'all',
      region: 'all',
      selectedTag: 'all',
    });
    setSortBy('popular');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-300">
      {/* Sticky Navigation */}
      <Navbar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        favoritesCount={favorites.length}
        compareCount={compareList.length}
        onOpenAiChat={() => handleOpenAiChat()}
        onOpenCompare={() => setIsCompareOpen(true)}
        onOpenFavorites={() => setActiveTab(activeTab === 'favorites' ? 'all' : 'favorites')}
        onOpenPlanner={() => setIsPlannerOpen(true)}
        onOpenDriveGuide={() => setIsDriveGuideOpen(true)}
        onOpenVisaRunMap={() => setIsVisaRunMapOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Hero Section */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-900 text-white p-6 sm:p-10 shadow-xl shadow-indigo-900/10">
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-blue-200">
              <Sparkles className="w-3.5 h-3.5 text-blue-300" />
              <span>Актуально для граждан РФ на 2026 год • Поддержка Gemini AI</span>
            </div>

            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight">
              Спланируйте релокацию{' '}
              <span className="bg-gradient-to-r from-blue-200 via-sky-300 to-indigo-200 bg-clip-text text-transparent">
                без стресса и сюрпризов
              </span>
            </h1>

            <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed font-normal">
              Все актуальные направления с фильтрацией по типу въезда и паспортам (внутренний РФ, 5-летний или биометрический), пошаговые чек-листы документов, цены на авиабилеты, аренда жилья, банковские счета и вакансии.
            </p>

            {/* Quick Hero Badges */}
            <div className="pt-2 flex flex-wrap gap-2.5 text-xs">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-xs border border-white/10">
                <Plane className="w-3.5 h-3.5 text-sky-300" />
                <span>Ориентир авиабилетов в рублях</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-xs border border-white/10">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                <span>Проверка правил через Gemini</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-xs border border-white/10">
                <CreditCard className="w-3.5 h-3.5 text-indigo-300" />
                <span>Карты и банки для нерезидентов</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-xs border border-white/10">
                <FileCheck className="w-3.5 h-3.5 text-amber-300" />
                <span>Интерактивные чек-листы</span>
              </div>
            </div>
          </div>

          {/* Decorative Background Glows */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-1/4 w-60 h-60 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        </div>

        {/* View Switcher: All Countries vs Favorites */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Все страны ({COUNTRIES_DATA.length})
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition cursor-pointer ${
                activeTab === 'favorites'
                  ? 'bg-rose-600 text-white shadow-sm shadow-rose-500/20'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-rose-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${favorites.length > 0 ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span>Избранное ({favorites.length})</span>
            </button>
          </div>

          {compareList.length > 0 && (
            <button
              onClick={() => setIsCompareOpen(true)}
              className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              <Scale className="w-4 h-4" />
              <span>Сравнить выбранные ({compareList.length})</span>
            </button>
          )}
        </div>

        {/* Filters and Search Bar */}
        <FiltersBar
          filters={filters}
          setFilters={setFilters}
          sortBy={sortBy}
          setSortBy={setSortBy}
          totalFilteredCount={filteredCountries.length}
          totalCount={COUNTRIES_DATA.length}
          onReset={handleResetFilters}
        />

        {/* Countries Catalog Grid */}
        {filteredCountries.length === 0 ? (
          <div className="py-20 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 space-y-3">
            <Compass className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto animate-bounce" />
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              По вашим фильтрам ничего не найдено
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Попробуйте смягчить критерии поиска (например, выбрать «Все типы въезда» или «Любой паспорт»).
            </p>
            <button
              onClick={handleResetFilters}
              className="mt-2 px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition"
            >
              Сбросить все фильтры
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCountries.map((country) => (
              <CountryCard
                key={country.id}
                country={country}
                isFavorite={favorites.includes(country.id)}
                isCompared={compareList.includes(country.id)}
                onSelect={(c) => setSelectedCountry(c)}
                onToggleFavorite={handleToggleFavorite}
                onToggleCompare={handleToggleCompare}
                onCheckAiUpdates={handleCheckAiUpdates}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/60 py-8 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-blue-600" />
            <span className="font-bold text-slate-700 dark:text-slate-300">RelocateHelper</span>
            <span>— интерактивный гид по релокации и легализации для граждан РФ.</span>
          </div>
          <div>
            Данные носят информационный характер. Рекомендуется проверять условия перед покупкой билетов.
          </div>
        </div>
      </footer>

      {/* Floating Action AI Button */}
      <div className="fixed bottom-6 right-6 z-30">
        <button
          onClick={() => handleOpenAiChat()}
          className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm shadow-xl shadow-blue-600/30 active:scale-95 transition cursor-pointer"
          title="Открыть ИИ-консультант по релокации"
        >
          <Sparkles className="w-5 h-5 animate-pulse" />
          <span className="hidden sm:inline">Спросить ИИ о переезде</span>
          <span className="sm:hidden">ИИ-Гид</span>
        </button>
      </div>

      {/* Modals & Drawers */}
      <CountryDetailModal
        country={selectedCountry}
        isOpen={Boolean(selectedCountry)}
        onClose={() => setSelectedCountry(null)}
        onOpenAiChat={(c) => handleOpenAiChat(c)}
        onCheckAiUpdates={(c) => handleCheckAiUpdates(c)}
        checkedDocs={checkedDocs}
        onToggleDoc={handleToggleDoc}
        onResetDocs={handleResetDocs}
        onOpenAddVacancy={(c) => {
          setAddVacancyCountry(c);
          setIsAddVacancyOpen(true);
        }}
        vacancies={vacancies}
        onOpenVisaRunMap={() => setIsVisaRunMapOpen(true)}
      />

      <AiChatDrawer
        isOpen={isAiChatOpen}
        onClose={() => setIsAiChatOpen(false)}
        selectedCountry={chatCountryContext}
        countries={COUNTRIES_DATA}
        onSelectCountryContext={(c) => setChatCountryContext(c)}
      />

      <AiUpdateModal
        country={aiUpdateCountry}
        isOpen={Boolean(aiUpdateCountry)}
        onClose={() => setAiUpdateCountry(null)}
        onOpenChatWithCountry={(c) => handleOpenAiChat(c)}
      />

      <RelocationPlannerModal
        isOpen={isPlannerOpen}
        onClose={() => setIsPlannerOpen(false)}
        countries={COUNTRIES_DATA}
      />

      <CompareModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        comparedCountries={comparedCountries}
        onRemoveFromCompare={handleToggleCompare}
        onSelectCountry={(c) => setSelectedCountry(c)}
        onClearCompare={() => setCompareList([])}
      />

      <AddVacancyModal
        countryId={addVacancyCountry?.id || ''}
        countryName={addVacancyCountry?.name || ''}
        isOpen={isAddVacancyOpen}
        onClose={() => {
          setIsAddVacancyOpen(false);
          setAddVacancyCountry(null);
        }}
        onAddVacancy={handleAddVacancy}
      />

      <DriveFromRussiaModal
        isOpen={isDriveGuideOpen}
        onClose={() => setIsDriveGuideOpen(false)}
      />

      <VisaRunMapModal
        isOpen={isVisaRunMapOpen}
        onClose={() => setIsVisaRunMapOpen(false)}
        countries={COUNTRIES_DATA}
      />
    </div>
  );
}
