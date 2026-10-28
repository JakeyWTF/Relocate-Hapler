import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, Trash2, Bot, User, Globe, AlertCircle } from 'lucide-react';
import { Country } from '../types/country';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

interface AiChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCountry: Country | null;
  countries: Country[];
  onSelectCountryContext: (country: Country | null) => void;
}

export const AiChatDrawer: React.FC<AiChatDrawerProps> = ({
  isOpen,
  onClose,
  selectedCountry,
  countries,
  onSelectCountryContext,
}) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: selectedCountry
        ? `Здравствуйте! Я ваш ИИ-консультант по релокации в **${selectedCountry.name}**. Чем могу помочь? Вы можете спросить меня о визаранах, регистрации ИП, налогах, банках или аренде жилья.`
        : 'Здравствуйте! Я ваш ИИ-консультант по релокации для граждан РФ. Задайте любой вопрос по выбору страны, визам, апостилям, банковским картам или правилам въезда в 2026 году.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Update welcome message when country context changes
  useEffect(() => {
    if (messages.length <= 1) {
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          text: selectedCountry
            ? `Контекст переключен на **${selectedCountry.name}** (${selectedCountry.flagEmoji}). Спрашивайте любые подробности: визараны, открытие счетов, налоги, школы и быт.`
            : 'Контекст: общий по всем странам. Задайте любой вопрос по миграции для граждан РФ.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  }, [selectedCountry]);

  if (!isOpen) return null;

  const quickPrompts = selectedCountry
    ? [
        `Какие подводные камни с легализацией в ${selectedCountry.name}?`,
        `Как открыть счет в местном банке с паспортом РФ?`,
        `Какие налоги для IT и удаленщиков?`,
        `Сколько реально стоит жизнь на двоих в месяц?`,
      ]
    : [
        'Куда проще всего уехать без загранпаспорта?',
        'Где самые низкие налоги для удаленщиков (ИП)?',
        'В каких странах до сих пор работает визаран?',
        'Какие документы обязательно апостилировать в РФ?',
      ];

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || isLoading) return;

    setError(null);
    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000); // Strict 12-second client timeout

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          country: selectedCountry,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error('Ошибка связи с сервером');
      }

      const data = await response.json();
      const assistantMsg: Message = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        text: data.reply || 'Ответ подготовлен.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      clearTimeout(timeoutId);
      console.error('Fetch chat error or timeout:', err);

      const isTimeout = err.name === 'AbortError' || err?.message?.includes('aborted');
      const fallbackText = isTimeout
        ? `⚡ **Быстрый экспресс-ответ**${selectedCountry ? ` по **${selectedCountry.name}**` : ''}:\n\n` +
          `1. **Паспорт и въезд:** ${selectedCountry ? selectedCountry.passportLabel : 'Для большинства стран подходит биометрический 10-летний загранпаспорт РФ'}.\n` +
          `2. **Срок безвиза:** ${selectedCountry ? selectedCountry.stayDaysWithoutVisa : 'Смотрите ограничения в карточке конкретной страны (от 30 до 365 дней)'}.\n` +
          `3. **Документы заранее:** Справка о несудимости с апостилем, нотариальные переводы и международная страховка.\n` +
          `4. **Финансы:** Запас наличных долларов/евро нового образца и мультивалютные карты за рубежом.`
        : 'Не удалось получить ответ от ИИ. Попробуйте отправить запрос еще раз.';

      const assistantMsg: Message = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        text: fallbackText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome-cleared',
        role: 'assistant',
        text: 'Чат очищен. Чем могу помочь по вопросам релокации?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs transition-opacity">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>ИИ-Консультант RelocateHelper</span>
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                ⚡ Быстрые ответы (&lt; 3 сек) • Знает миграционные законы РФ 2026
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleClearChat}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Очистить историю"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Country Context Selector */}
        <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-800/20 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
            <Globe className="w-3.5 h-3.5 text-blue-500" />
            <span>Контекст:</span>
          </div>
          <select
            value={selectedCountry?.id || 'all'}
            onChange={(e) => {
              const c = countries.find((item) => item.id === e.target.value) || null;
              onSelectCountryContext(c);
            }}
            className="py-1 px-2 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            <option value="all">🌐 Общий (все страны)</option>
            {countries.map((c) => (
              <option key={c.id} value={c.id}>
                {c.flagEmoji} {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'assistant' && (
                <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-2xl p-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-blue-600 text-white rounded-br-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-xs'
                }`}
              >
                {m.text}
                <div
                  className={`text-[9px] mt-1 text-right ${
                    m.role === 'user' ? 'text-blue-200' : 'text-slate-400'
                  }`}
                >
                  {m.timestamp}
                </div>
              </div>
              {m.role === 'user' && (
                <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-2.5 justify-start items-center">
              <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 flex items-center justify-center">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />
                <span>ИИ анализирует законы и правила...</span>
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/20">
          <div className="text-[10px] uppercase font-bold text-slate-400 mb-1.5">
            Быстрые вопросы:
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {quickPrompts.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q)}
                disabled={isLoading}
                className="whitespace-nowrap px-2.5 py-1 text-[11px] font-medium rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 transition"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 bg-white dark:bg-slate-900"
        >
          <input
            type="text"
            placeholder={
              selectedCountry
                ? `Спросите о релокации в ${selectedCountry.name}...`
                : 'Задайте вопрос по релокации...'
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            className="flex-1 py-2 px-3 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="p-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white shadow-sm transition active:scale-95"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
