import React from 'react';
import { X, Briefcase, Award, ShieldCheck, Heart, PawPrint, CheckCircle2, FileText, AlertCircle, Sparkles } from 'lucide-react';
import { Country } from '../types/country';

export type EaeuTopic = 'workWithoutPermit' | 'pensionTransfer' | 'medicalCare' | 'simplifiedPets' | 'all';

interface EaeuDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  country: Country;
  initialTopic?: EaeuTopic;
}

export const EaeuDetailModal: React.FC<EaeuDetailModalProps> = ({
  isOpen,
  onClose,
  country,
  initialTopic = 'all',
}) => {
  const [activeTopic, setActiveTopic] = React.useState<EaeuTopic>(initialTopic);

  React.useEffect(() => {
    setActiveTopic(initialTopic);
  }, [initialTopic]);

  if (!isOpen || !country) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-4xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-all">
        {/* Header */}
        <div className="p-4 sm:p-6 pb-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white flex-shrink-0">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/20">
                <Award className="w-6 h-6 text-indigo-300 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{country.flagEmoji}</span>
                  <h3 className="font-extrabold text-xl sm:text-2xl">
                    ЕАЭС в {country.name}: Полное руководство для граждан РФ
                  </h3>
                </div>
                <p className="text-xs text-indigo-200/90 mt-0.5">
                  Договор о Евразийском экономическом союзе • Равные трудовые, медицинские и пенсионные права
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Topic selector tabs */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {[
              { id: 'workWithoutPermit', label: '💼 Работа без патентов', icon: Briefcase },
              { id: 'pensionTransfer', label: '💰 Пенсии в ЕАЭС', icon: Award },
              { id: 'medicalCare', label: '🏥 ОМС и медицина', icon: Heart },
              { id: 'simplifiedPets', label: '🐾 Ввоз животных', icon: PawPrint },
            ].map((t) => {
              const Icon = t.icon;
              const isActive = activeTopic === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTopic(t.id as EaeuTopic)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap transition cursor-pointer ${
                    isActive
                      ? 'bg-white text-indigo-900 shadow-md'
                      : 'bg-white/10 text-white/90 hover:bg-white/20'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">

          {/* TOPIC 1: WORK WITHOUT PERMIT */}
          {(activeTopic === 'workWithoutPermit' || activeTopic === 'all') && (
            <div className="p-5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 space-y-4">
              <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-200 font-extrabold text-lg">
                <Briefcase className="w-5 h-5 text-indigo-600" />
                <h4>1. Работа по найму без патентов и разрешений</h4>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                Согласно Договору о ЕАЭС (ст. 97), гражданам России <strong>не требуется патент или разрешение на работу</strong> в {country.name}. Трудоустройство происходит на тех же основаниях, что и для местных граждан.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/60 space-y-2">
                  <h5 className="font-bold text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Ключевые льготы:</span>
                  </h5>
                  <ul className="space-y-1.5 list-disc list-inside text-slate-700 dark:text-slate-300">
                    <li>Нет квот на иностранную рабочую силу.</li>
                    <li>Отсутствие экзаменов по языку и истории.</li>
                    <li>Налоговое резидентство (13%) применяется с 1-го дня работы при наличии долгосрочного договора.</li>
                    <li>Члены семьи (супруг, дети) получают право пребывания на срок трудового договора.</li>
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/60 space-y-2">
                  <h5 className="font-bold text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-indigo-500" />
                    <span>Пошаговое оформление:</span>
                  </h5>
                  <ol className="space-y-1.5 list-decimal list-inside text-slate-700 dark:text-slate-300">
                    <li>Заключение официального трудового или ГПХ договора.</li>
                    <li>Получение местного ИНН / ИИН / ПИН.</li>
                    <li>Уведомление МВД / миграционной службы в течение 30 дней.</li>
                    <li>Оформление рабочей регистрации / ВНЖ ЕАЭС на срок договора.</li>
                  </ol>
                </div>
              </div>
            </div>
          )}

          {/* TOPIC 2: PENSION TRANSFER */}
          {(activeTopic === 'pensionTransfer' || activeTopic === 'all') && (
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-4">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-extrabold text-lg">
                <Award className="w-5 h-5 text-indigo-600" />
                <h4>2. Соглашение о пенсионном обеспечении трудящихся ЕАЭС</h4>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                С 1 января 2021 года действует Соглашение ЕАЭС о пенсиях. Трудовой стаж, полученный в РФ и в {country.name}, <strong>суммируется</strong> при назначении пенсии. Каждая страна выплачивает часть пенсии за стаж, выработанный на ее территории.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
                  <h5 className="font-bold text-slate-900 dark:text-white">
                    📊 Как рассчитывается стаж:
                  </h5>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    За периоды стажа до 1 января 2021г пенсию назначает страна постоянного проживания, а за стаж после 2021 года — страна, где отчислялись страховые взносы.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
                  <h5 className="font-bold text-slate-900 dark:text-white">
                    📝 Как оформить получение:
                  </h5>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    Заявление подается в уполномоченный орган (в РФ — Социальный фонд России, в {country.name} — Пенсионный фонд / Соцфонд). Лично или через консульство.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TOPIC 3: MEDICAL CARE */}
          {(activeTopic === 'medicalCare' || activeTopic === 'all') && (
            <div className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-4">
              <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-200 font-extrabold text-lg">
                <Heart className="w-5 h-5 text-emerald-600" />
                <h4>3. Бесплатное медицинское обслуживание и ОМС</h4>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                Трудящиеся граждане РФ и члены их семей, официально работающие в {country.name}, получают <strong>полный объем медицинской помощи (ОМС)</strong> наравне с гражданами {country.name}.
              </p>

              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-100 dark:border-emerald-900/60 space-y-2 text-xs">
                <h5 className="font-bold text-emerald-900 dark:text-emerald-300">
                  🚑 Бесплатные медицинские услуги включают:
                </h5>
                <ul className="space-y-1.5 list-disc list-inside text-slate-700 dark:text-slate-300">
                  <li>Скорая и неотложная медицинская помощь (доступна абсолютно всем, даже без договора).</li>
                  <li>Первичная медико-санитарная помощь в государственных поликлиниках.</li>
                  <li>Стационарное лечение и плановые операции при наличии трудового договора.</li>
                  <li>Медицинское обслуживание несовершеннолетних детей.</li>
                </ul>
              </div>
            </div>
          )}

          {/* TOPIC 4: SIMPLIFIED PETS */}
          {(activeTopic === 'simplifiedPets' || activeTopic === 'all') && (
            <div className="p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-4">
              <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-extrabold text-lg">
                <PawPrint className="w-5 h-5 text-amber-600" />
                <h4>4. Упрощенный ввоз домашних животных (собаки, кошки)</h4>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                По Единым ветеринарным требованиям Таможенного союза (Решение ЕЭК №317), перевозка домашних животных между РФ и {country.name} осуществляется <strong>без таможенного досмотра, растаможки и карантина</strong>.
              </p>

              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-100 dark:border-amber-900/60 space-y-2 text-xs">
                <h5 className="font-bold text-amber-900 dark:text-amber-300">
                  📋 Документы для ввоза питомца:
                </h5>
                <ul className="space-y-1.5 list-disc list-inside text-slate-700 dark:text-slate-300">
                  <li>Международный ветеринарный паспорт с отметкой о микрочипе (ISO 11784/11785).</li>
                  <li>Прививка от бешенства (сделана не ранее 21 дня и не позднее 12 месяцев).</li>
                  <li>Ветеринарное свидетельство Форма №1 (получается в СББЖ в РФ за 3-5 дней до выезда).</li>
                  <li><strong>Титры антител к бешенству НЕ требуются.</strong></li>
                </ul>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
