import React from 'react';
import { X, Sparkles, ShieldCheck, Info, Plane, CreditCard, FileCheck, Compass } from 'lucide-react';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-900 text-white flex items-start justify-between relative overflow-hidden">
          <div className="relative z-10 space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-blue-200">
              <Sparkles className="w-3.5 h-3.5 text-blue-300" />
              <span>Актуально для граждан РФ на 2026 год • Поддержка Gemini AI</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
              Спланируйте релокацию{' '}
              <span className="bg-gradient-to-r from-blue-200 via-sky-300 to-indigo-200 bg-clip-text text-transparent">
                без стресса и сюрпризов
              </span>
            </h3>

            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed font-normal">
              Все актуальные направления с фильтрацией по типу въезда и паспортам (внутренний РФ, 5-летний или биометрический), пошаговые чек-листы документов, цены на авиабилеты, аренда жилья, банковские счета и вакансии.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition cursor-pointer relative z-20 flex-shrink-0 ml-2"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Glow effects */}
          <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 rounded-full bg-blue-500/20 blur-2xl pointer-events-none" />
        </div>

        {/* Content Badges & Features */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-sky-50 dark:bg-sky-950/30 border border-sky-100 dark:border-sky-900/50 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
                <Plane className="w-4 h-4" />
              </div>
              <div>
                <strong className="block text-slate-900 dark:text-white font-bold text-xs mb-0.5">
                  Авиабилеты в рублях
                </strong>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  Ориентировочная стоимость перелетов из городов РФ и удобные маршруты со стыковками.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <strong className="block text-slate-900 dark:text-white font-bold text-xs mb-0.5">
                  Проверка через Gemini AI
                </strong>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  Мгновенный аудит миграционных законов, изменений визаранов и правил въезда в реальном времени.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <strong className="block text-slate-900 dark:text-white font-bold text-xs mb-0.5">
                  Банки для нерезидентов
                </strong>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  Условия открытия счетов с паспортом РФ, валюты, депозиты и обход ограничений платежных систем.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <FileCheck className="w-4 h-4" />
              </div>
              <div>
                <strong className="block text-slate-900 dark:text-white font-bold text-xs mb-0.5">
                  Интерактивные чек-листы
                </strong>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  Пошаговый контроль подготовки документов (справки о несудимости, апостили, переводы).
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <Compass className="w-4 h-4 text-blue-600" />
              <span>О платформе RelocateHelper</span>
            </div>
            <p className="leading-relaxed">
              Сервис создан для граждан РФ, планирующих временную или долгосрочную релокацию. База данных содержит подробные профили 44 стран мира, включая интерактивную карту визаранов, сухопутный навигатор на автомобиле и калькулятор бюджета.
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition cursor-pointer"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
};
