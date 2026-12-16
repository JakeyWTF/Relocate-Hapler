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
    <header className="sticky top-0 z-30 backdrop-blur-md bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/80 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 space-y-2.5">
        {/* Top Row: Brand & Theme Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg sm:text-xl tracking-tight text-slate-900 dark:text-white">
                  RelocateHelper
                </span>
                <span className="text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  РФ 2026
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Интерактивный гид по релокации, визам и легализации
              </p>
            </div>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={() => setDarkMode((prev) => !prev)}
            className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 transition cursor-pointer"
            aria-label="Переключить тему"
            title={darkMode ? 'Светлая тема' : 'Темная тема'}
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>
        </div>

        {/* Action Buttons Row */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none justify-start text-xs sm:text-sm">
          {/* AI Migration Assistant Button */}
          <button
            onClick={onOpenAiChat}
            className="flex items-center gap-1.5 px-3.5 py-1.5 font-semibold rounded-xl text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>ИИ-Ассистент</span>
          </button>

          {/* AI Auto-Sync Button */}
          <button
            onClick={onOpenSyncModal}
            className="flex items-center gap-1.5 px-3 py-1.5 font-semibold rounded-xl text-blue-700 dark:text-blue-300 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 transition cursor-pointer whitespace-nowrap shadow-2xs"
            title="Авто-обновление данных с ИИ"
          >
            <RefreshCw className="w-3.5 h-3.5 text-blue-600" />
            <span>Обновить с ИИ</span>
          </button>

          {/* Visa-Run Map Button */}
          <button
            onClick={onOpenVisaRunMap}
            className="flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-xl text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition cursor-pointer whitespace-nowrap"
            title="Интерактивная карта соседних стран для визаранов"
          >
            <Compass className="w-3.5 h-3.5 text-blue-600" />
            <span>Карта визаранов</span>
          </button>

          {/* Drive From Russia Guide Button */}
          <button
            onClick={onOpenDriveGuide}
            className="flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-xl text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition cursor-pointer whitespace-nowrap"
            title="Сухопутный навигатор из РФ на машине"
          >
            <Car className="w-3.5 h-3.5 text-blue-600" />
            <span>На машине из РФ</span>
          </button>

          {/* AI Roadmap Planner Button */}
          <button
            onClick={onOpenPlanner}
            className="flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-xl text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition cursor-pointer whitespace-nowrap"
            title="Индивидуальный план релокации"
          >
            <MapPin className="w-3.5 h-3.5 text-blue-600" />
            <span>План релокации</span>
          </button>

          {/* Compare Button */}
          <button
            onClick={onOpenCompare}
            className="relative flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-xl text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition cursor-pointer whitespace-nowrap"
            title="Сравнение стран"
          >
            <Scale className="w-3.5 h-3.5 text-slate-500" />
            <span>Сравнение</span>
            {compareCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center font-bold">
                {compareCount}
              </span>
            )}
          </button>

          {/* Favorites Button */}
          <button
            onClick={onOpenFavorites}
            className="relative flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-xl text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition cursor-pointer whitespace-nowrap"
            title="Избранные страны"
            aria-label="Избранные страны"
          >
            <Heart className={`w-3.5 h-3.5 ${favoritesCount > 0 ? 'text-blue-600 fill-blue-600' : 'text-slate-400'}`} />
            <span>Избранное</span>
            {favoritesCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center font-bold">
                {favoritesCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
