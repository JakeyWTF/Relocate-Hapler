import React from 'react';
import { Compass, Moon, Sun, Sparkles, Scale, Heart, MapPin, Car, RefreshCw } from 'lucide-react';

interface NavbarProps {
  darkMode: boolean;
  setDarkMode: (value: boolean | ((prev: boolean) => boolean)) => void;
  favoritesCount: number;
  compareCount: number;
  onOpenAiChat: () => void;
  onOpenCompare: () => void;
  onOpenFavorites: () => void;
  onOpenPlanner: () => void;
  onOpenDriveGuide: () => void;
  onOpenVisaRunMap: () => void;
  onOpenSyncModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  darkMode,
  setDarkMode,
  favoritesCount,
  compareCount,
  onOpenAiChat,
  onOpenCompare,
  onOpenFavorites,
  onOpenPlanner,
  onOpenDriveGuide,
  onOpenVisaRunMap,
  onOpenSyncModal,
}) => {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-white/90 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 space-y-2.5">
        {/* Top Row: Brand Logo on Left, Theme Toggle on Right */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-sky-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <Compass className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl sm:text-2xl tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-300 bg-clip-text text-transparent">
                  RelocateHelper
                </span>
                <span className="text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 border border-blue-200 dark:border-blue-700/50">
                  РФ 2026
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Гид по релокации, визам и легализации
              </p>
            </div>
          </div>

          {/* Dark / Light Toggle */}
          <button
            onClick={() => setDarkMode((prev) => !prev)}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition cursor-pointer"
            aria-label="Переключить тему"
            title={darkMode ? 'Светлая тема' : 'Темная тема'}
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400 transition-transform rotate-0 hover:rotate-90" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700 transition-transform hover:-rotate-12" />
            )}
          </button>
        </div>

        {/* Action Buttons Row: Neatly Placed BELOW RelocateHelper and Aligned to the LEFT */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2 sm:gap-2.5 overflow-x-auto pb-1 scrollbar-none justify-start">
          {/* Visa-Run Map Button */}
          <button
            onClick={onOpenVisaRunMap}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-xl text-indigo-700 dark:text-indigo-300 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 transition cursor-pointer whitespace-nowrap shadow-2xs"
            title="Интерактивная карта соседних стран для визаранов"
          >
            <Compass className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-spin-slow" />
            <span>Карта визаранов</span>
          </button>

          {/* Drive From Russia Guide Button */}
          <button
            onClick={onOpenDriveGuide}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-xl text-blue-700 dark:text-blue-300 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 transition cursor-pointer whitespace-nowrap shadow-2xs"
            title="Сухопутный навигатор из РФ на машине"
          >
            <Car className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>На машине из РФ</span>
          </button>

          {/* AI Roadmap Planner Button */}
          <button
            onClick={onOpenPlanner}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-xl text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 transition cursor-pointer whitespace-nowrap shadow-2xs"
            title="Индивидуальный план релокации"
          >
            <MapPin className="w-4 h-4 text-emerald-500" />
            <span>План релокации</span>
          </button>

          {/* Compare Button */}
          <button
            onClick={onOpenCompare}
            className="relative flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-xl text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 transition cursor-pointer whitespace-nowrap shadow-2xs"
            title="Сравнение стран"
          >
            <Scale className="w-4 h-4 text-indigo-500" />
            <span>Сравнение</span>
            {compareCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] flex items-center justify-center font-bold">
                {compareCount}
              </span>
            )}
          </button>

          {/* Favorites Button */}
          <button
            onClick={onOpenFavorites}
            className="relative flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-xl text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 transition cursor-pointer whitespace-nowrap shadow-2xs"
            title="Избранные страны"
            aria-label="Избранные страны"
          >
            <Heart className={`w-4 h-4 ${favoritesCount > 0 ? 'text-rose-500 fill-rose-500' : 'text-slate-500'}`} />
            <span>Избранное</span>
            {favoritesCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center font-bold">
                {favoritesCount}
              </span>
            )}
          </button>

          {/* AI Migration Assistant Button */}
          <button
            onClick={onOpenAiChat}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 shadow-sm shadow-indigo-500/25 transition active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            <span>ИИ-Ассистент</span>
          </button>

          {/* AI Auto-Sync Button */}
          <button
            onClick={onOpenSyncModal}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-xl text-blue-700 dark:text-blue-300 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 transition cursor-pointer whitespace-nowrap shadow-2xs"
            title="Авто-обновление данных с ИИ"
          >
            <RefreshCw className="w-3.5 h-3.5 text-blue-600 animate-spin-slow" />
            <span>Обновить с ИИ</span>
          </button>
        </div>
      </div>
    </header>
  );
};
