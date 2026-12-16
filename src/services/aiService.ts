import { Country } from '../types/country';
import { COUNTRIES_DATA } from '../data/countries';

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

interface AskAiParams {
  message: string;
  country: Country | null;
  history: ChatHistoryItem[];
}

// Optional client-side Groq key if explicitly injected via VITE_GROQ_API_KEY at build time
const GROQ_CLIENT_KEY: string =
  ((import.meta as any).env?.VITE_GROQ_API_KEY as string | undefined)?.trim() || '';

/**
 * Finds a country mentioned in free-form Russian text (handles basic case endings).
 */
function detectCountryInMessage(q: string): Country | null {
  const normalized = q.toLowerCase();
  for (const c of COUNTRIES_DATA) {
    const nameLower = c.name.toLowerCase();
    const stem = nameLower.length > 4 ? nameLower.slice(0, -1) : nameLower;
    if (normalized.includes(nameLower) || normalized.includes(stem) || normalized.includes(c.nameEn.toLowerCase())) {
      return c;
    }
  }
  return null;
}

/**
 * Intelligent client-side migration knowledge engine.
 * Generates accurate, structured answers from the verified 44-country database.
 */
function generateLocalKnowledgeReply(message: string, selectedCountry: Country | null): string {
  const q = message.toLowerCase().trim();
  const country = selectedCountry || detectCountryInMessage(q);

  // If a specific country is active in context or mentioned in the message
  if (country) {
    if (q.includes('визаран') || q.includes('выезд') || q.includes('обнул')) {
      return (
        `📌 **Визараны в ${country.name} (${country.flagEmoji}):**\n\n` +
        `• **Статус:** ${country.visaRunPerspective.status} (${country.visaRunPerspective.allowed ? 'разрешен' : 'ограничен/запрещен'})\n` +
        `• **Условия:** ${country.visaRunPerspective.description}\n` +
        `• **⚠️ Риски:** ${country.visaRunPerspective.risks}\n` +
        `• **💡 Рекомендация:** ${country.visaRunPerspective.recommendations}`
      );
    }

    if (q.includes('банк') || q.includes('карт') || q.includes('счет') || q.includes('деньг')) {
      const banksList = country.banks
        .slice(0, 5)
        .map(
          (b, i) =>
            `${i + 1}. **${b.bankName}** — ${b.supportsNonResidents ? '✅ Открывает нерезидентам из РФ' : '⚠️ Требуется ВНЖ'}\n   • Валюты: ${b.currencies.join(', ')}\n   • Требования: ${b.openRequirements}\n   • Депозит: ${b.depositRequired}`
        )
        .join('\n\n');

      return (
        `🏦 **Банки и карты в ${country.name}:**\n\n` +
        banksList +
        `\n\n💡 *Совет:* Карты МИР, Visa и Mastercard, выпущенные в РФ, за рубежом не работают. Берите наличные доллары/евро нового образца для первоначальных расчетов.`
      );
    }

    if (q.includes('жиль') || q.includes('аренд') || q.includes('квартир') || q.includes('цен')) {
      return (
        `🏠 **Аренда жилья в ${country.name} (${country.capital}):**\n\n` +
        `• **Эконом-сегмент (студия/1-кк):** от $${country.housing.minEconomyRentUsd}/мес\n` +
        `• **Средняя цена:** ~$${country.housing.averageRentUsd}/мес\n` +
        `• **Популярные районы:** ${country.housing.popularDistricts.join(', ')}\n` +
        `• **💡 Советы по аренде:** ${country.housing.tips}\n\n` +
        `• **Площадки для поиска:** ${country.housing.platforms.map((p) => `[${p.name}](${p.url}) (${p.description})`).join(', ')}`
      );
    }

    if (q.includes('внж') || q.includes('легализ') || q.includes('гражданств') || q.includes('паспорт') || q.includes('пмж')) {
      const legalList = country.legalizationMethods
        .slice(0, 3)
        .map(
          (m, i) =>
            `${i + 1}. **${m.title}** (Сложность: *${m.difficulty}*)\n   • Срок действия: ${m.stayPeriod}\n   • Требования: ${m.keyRequirements.slice(0, 3).join('; ')}`
        )
        .join('\n\n');

      return (
        `🏛️ **Способы легализации и ВНЖ в ${country.name}:**\n\n` +
        legalList +
        (country.citizenshipSummary
          ? `\n\n**Путь к паспорту:** ${country.citizenshipSummary.yearsToCitizenship} легального проживания. Двойное гражданство: ${country.citizenshipSummary.dualCitizenshipAllowed ? '✅ Разрешено' : '⚠️ Требуется отказ от первого'}.`
          : '')
      );
    }

    // Default detailed response for selected country
    return (
      `📍 **Информация по релокации в ${country.name} (${country.flagEmoji}):**\n\n` +
      `• **Тип въезда:** ${country.entryTypeLabel} (без визы: **${country.stayDaysWithoutVisa}**)\n` +
      `• **Паспорт:** ${country.passportLabel}\n` +
      `• **Авиаперелет из РФ:** от ${country.minFlightCostRub.toLocaleString('ru-RU')} ₽ (${country.flightRouteInfo})\n` +
      `• **Аренда жилья:** от $${country.housing.minEconomyRentUsd} (эконом) до ~$${country.housing.averageRentUsd} в месяц\n` +
      `• **Валюта и язык:** ${country.currency}, язык: ${country.language}\n` +
      (country.isEaeuMember ? `• **ЕАЭС:** ✅ Свободная работа без патента, сохранение пенсионного стажа, ОМС.\n` : '') +
      `\n⚠️ **Ключевые примечания:**\n` +
      country.importantNotesForRf.slice(0, 3).map((n) => `• ${n}`).join('\n')
    );
  }

  // General Questions (no specific country selected)

  // 1. Budget questions: "бюджет 1000", "500 долларов", "сколько нужно"
  if (q.includes('бюджет') || q.includes('доллар') || q.includes('денег') || q.includes('хватит') || q.includes('тысяч') || q.includes('1000')) {
    const cheapCountries = COUNTRIES_DATA
      .filter((c) => c.housing.minEconomyRentUsd <= 350)
      .slice(0, 5)
      .map(
        (c) =>
          `• **${c.name}** ${c.flagEmoji}: билет от ${c.minFlightCostRub.toLocaleString('ru-RU')} ₽, аренда от $${c.housing.minEconomyRentUsd}/мес. (${c.stayDaysWithoutVisa})`
      )
      .join('\n');

    return (
      `💰 **Куда можно уехать с бюджетом $800 – $1500:**\n\n` +
      `С таким стартовым капиталом комфортнее всего рассматривать страны с доступной арендой и простыми правилами въезда:\n\n` +
      cheapCountries +
      `\n\n📋 **Рекомендация по распределению бюджета на 1-й месяц:**\n` +
      `1. Авиабилет или наземный переезд: ~$150–$300\n` +
      `2. Аренда жилья + страховой депозит: ~$400–$700\n` +
      `3. Питание, связь и транспорт: ~$250–$350\n` +
      `4. Резервный фонд на непредвиденные расходы: ~$200`
    );
  }

  // 2. Passport questions: "без загранпаспорта", "внутренний паспорт"
  if (q.includes('без загран') || q.includes('внутренн') || q.includes('паспорт рф') || q.includes('нет загран')) {
    const rfPassportCountries = COUNTRIES_DATA.filter((c) => c.passportRequirement === 'internal');
    const list = rfPassportCountries
      .map(
        (c) =>
          `• **${c.name}** ${c.flagEmoji}: ${c.stayDaysWithoutVisa}. ${
            c.id === 'armenia' ? '*(Только при прямом авиаперелете из РФ)*' : '*(Сухопутно или на самолете)*'
          }`
      )
      .join('\n');

    return (
      `🇷🇺 **Страны, куда граждане РФ могут въехать по внутреннему паспорту РФ:**\n\n` +
      list +
      `\n\n💡 **Важные нюансы:**\n` +
      `• **Армения:** въезд по паспорту РФ возможен только прямыми авиарейсами в аэропорты Еревана (Звартноц) или Гюмри (Ширак).\n` +
      `• **Казахстан и Кыргызстан:** въезд свободный как самолетом, так и по суше (поезд/авто).\n` +
      `• **Беларусь:** пограничный контроль отсутствует, въезд возможен на авто, ласточке или самолете.`
    );
  }

  // 3. Visa-run questions
  if (q.includes('визаран') || q.includes('виза ран') || q.includes('обнулен')) {
    return (
      `🧭 **Где для граждан РФ актуален визаран (обнуление безвизового срока):**\n\n` +
      `• **Грузия 🇬🇪:** Самый удобный визаран — 365 дней без визы. Выезд в Армению или Турцию на 15 минут полностью обнуляет год.\n` +
      `• **Сербия 🇷🇸:** 30 дней без визы. Выезд в Черногорию или Боснию на автобусе/поезде обнуляет 30 дней (нужна новая регистрация - белый картон).\n` +
      `• **Таиланд 🇹🇭:** До 60 дней безвиза, но сухопутные бордер-раны ограничены строго 2 раза в календарный год.\n` +
      `• **Аргентина 🇦🇷:** 90 дней без визы. Паром в Уругвай (Колония-дель-Сакраменто) за 1 час обновляет штамп.\n` +
      `• ⚠️ **Казахстан 🇰🇿:** Визаран **отменен**! Действует правило 90/180. Находиться дольше 90 дней без РВП/ВНЖ запрещено.`
    );
  }

  // 4. Taxes & Remote work
  if (q.includes('налог') || q.includes('ип') || q.includes('удален') || q.includes('самозанят') || q.includes('it')) {
    return (
      `📉 **Лучшие страны для IT-специалистов и удаленщиков по налогам:**\n\n` +
      `1. **Грузия 🇬🇪:** Статус Малого Бизнеса для ИП — налог всего **1% с оборота** (до 500,000 лари / ~$185,000 в год).\n` +
      `2. **Казахстан 🇰🇿:** Технопарк Astana Hub — освобождение от корпоративного и индивидуального подоходного налога (0%).\n` +
      `3. **Армения 🇦🇲:** IT-сертификат для стартапов — налог на прибыль 0%, подоходный налог 10%.\n` +
      `4. **Сербия 🇷🇸:** Статус Паушала (фиксированный ежемесячный налог ~$300-$400 без сложной отчетности).\n` +
      `5. **ОАЭ 🇦🇪:** 0% подоходного налога для физлиц, удобная Freelance / Green Visa.`
    );
  }

  // 5. Default migration recommendations
  return (
    `🌍 **Главные направления для переезда из РФ в 2026 году:**\n\n` +
    `1. **Без загранпаспорта и визы:** Казахстан, Армения, Беларусь, Кыргызстан.\n` +
    `2. **Максимальный безвиз:** Грузия (365 дней), Сербия (30 дней с визараном), Турция (60 дней).\n` +
    `3. **Азия и тепло:** Таиланд (до 60 дней, виза DTV на 5 лет), Вьетнам (45 дней или E-Visa 90 дней).\n` +
    `4. **Европа (визы D/Nomad):** Испания (Digital Nomad), Сербия, Черногория, Кипр.\n\n` +
    `💬 *Вы можете выбрать конкретную страну в выпадающем списке сверху, чтобы получить детальный разбор по ценам, банкам и документам!*`
  );
}

/**
 * Universal AI service for chat completion.
 * Tries server proxy -> direct Groq client API -> local knowledge engine.
 */
export async function fetchAiChatReply({ message, country, history }: AskAiParams): Promise<string> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  // Strategy 1: Try backend Express server proxy (/api/gemini/chat)
  try {
    const res = await fetch('/api/gemini/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        message,
        country,
        history: history.slice(-6),
      }),
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data?.reply) {
        return data.reply;
      }
    }
  } catch (backendErr) {
    clearTimeout(timeoutId);
    console.warn('Backend proxy /api/gemini/chat unavailable (e.g. static hosting like Netlify):', backendErr);
  }

  // Strategy 2: Direct Groq API call from browser if API key exists
  if (GROQ_CLIENT_KEY) {
    try {
      const countryContext = country
        ? `Контекст выбранной страны: ${country.name} (${country.nameEn}). Въезд: ${country.entryTypeLabel}. Безвиз: ${country.stayDaysWithoutVisa}. Паспорт: ${country.passportLabel}. Аренда: $${country.housing.minEconomyRentUsd}-$${country.housing.averageRentUsd}. Билеты: от ${country.minFlightCostRub} руб.`
        : 'Страна не выбрана, отвечай по общим направлениям релокации из РФ.';

      const systemPrompt = `Ты — профессиональный эксперт-юрист по релокации для граждан РФ "RelocateHelper AI" (актуально на 2026 год).
Отвечай емко, структурированно, без воды (150-250 слов). Используй списки и понятные практические советы.
${countryContext}`;

      const messages: any[] = [
        { role: 'system', content: systemPrompt },
        ...history.slice(-4).map((h) => ({
          role: h.role === 'assistant' ? 'assistant' : 'user',
          content: h.text,
        })),
        { role: 'user', content: message },
      ];

      const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${GROQ_CLIENT_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages,
          max_tokens: 650,
          temperature: 0.6,
        }),
      });

      if (groqRes.ok) {
        const groqData = await groqRes.json();
        const text = groqData.choices?.[0]?.message?.content;
        if (text) return text;
      }
    } catch (groqClientErr) {
      console.warn('Direct client Groq call failed or blocked:', groqClientErr);
    }
  }

  // Strategy 3: Guaranteed local knowledge fallback from COUNTRIES_DATA
  return generateLocalKnowledgeReply(message, country);
}
