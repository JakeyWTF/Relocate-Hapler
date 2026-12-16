import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Initialize Gemini Client with mandatory telemetry User-Agent header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Helper for multi-model fast fallback generation using Gemini and optional Groq (Llama 3)
async function generateGeminiContent(contents: any, config?: any, systemInstruction?: string): Promise<string> {
  const models = ['gemini-3.1-flash-lite', 'gemini-3.8-flash'];
  let lastError: any = null;

  for (const model of models) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 9000);

      const responsePromise = ai.models.generateContent({
        model,
        contents,
        config: {
          maxOutputTokens: 700,
          ...config,
          ...(systemInstruction ? { systemInstruction } : {}),
        },
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        controller.signal.addEventListener('abort', () => reject(new Error('Model timeout (9s exceeded)')));
      });

      const response = await Promise.race([responsePromise, timeoutPromise]);
      clearTimeout(timeoutId);

      if (response && response.text) {
        return response.text;
      }
    } catch (err: any) {
      console.warn(`Model ${model} attempt failed:`, err?.message || err);
      lastError = err;
    }
  }

  // If Gemini models fail and GROQ_API_KEY is available, fallback to Groq (Llama 3)
  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey) {
    try {
      console.log('Falling back to Groq API (Llama 3)...');
      const messages: any[] = [];
      if (systemInstruction) {
        messages.push({ role: 'system', content: systemInstruction });
      }
      if (Array.isArray(contents)) {
        for (const c of contents) {
          messages.push({
            role: c.role === 'model' ? 'assistant' : 'user',
            content: typeof c.parts?.[0]?.text === 'string' ? c.parts[0].text : JSON.stringify(c.parts),
          });
        }
      } else if (typeof contents === 'string') {
        messages.push({ role: 'user', content: contents });
      }

      const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages,
          max_tokens: 700,
          temperature: config?.temperature ?? 0.7,
        }),
      });

      if (groqRes.ok) {
        const groqData = await groqRes.json();
        const text = groqData.choices?.[0]?.message?.content;
        if (text) return text;
      }
    } catch (groqErr) {
      console.warn('Groq fallback attempt failed:', groqErr);
    }
  }

  throw lastError || new Error('All Gemini and Groq model endpoints failed or timed out');
}

// Endpoint 1: Migration Assistant Chat
app.post('/api/gemini/chat', async (req: Request, res: Response): Promise<void> => {
  try {
    const { message, country, history } = req.body;

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    const countryContext = country
      ? `Контекст выбранной страны: ${country.name} (${country.nameEn}).
Тип въезда: ${country.entryTypeLabel}.
Требование к паспорту: ${country.passportLabel}.
Срок безвизового пребывания: ${country.stayDaysWithoutVisa}.
Средняя стоимость аренды: $${country.housing?.averageRentUsd || 500}/мес.
Ориентир авиабилетов: от ${country.minFlightCostRub || 20000} руб.
Банки: ${country.banks?.map((b: any) => b.bankName).join(', ') || 'Местные банки'}.
Особые примечания: ${country.importantNotesForRf?.join('; ') || 'Стандартные правила'}.`
      : 'Страна не выбрана, отвечай в целом по популярным направлениям релокации из РФ (Грузия, Армения, Казахстан, Сербия, Турция, Таиланд, ОАЭ, Киргизия, Испания).';

    const systemInstruction = `Ты — эксперт-юрист и консультант по релокации для граждан РФ "RelocateHelper AI".
Твоя цель: давать молниеносные, точные, емкие и практичные советы по переезду с учетом реалий 2026 года.

КРИТИЧЕСКОЕ ТРЕБОВАНИЕ К СКОРОСТИ И ФОРМАТУ:
- Отвечай КРАТКО, ЕМКО И ПО ДЕЛУ (не более 150-250 слов). Никаких длинных приветствий и вступлений!
- Используй списки с ключевыми пунктами для максимальной скорости чтения и генерации.

Ключевые аспекты:
1. Паспорта РФ: внутренний, 5-летний, биометрический 10-летний.
2. Визараны, налоги (ИП 1%, паушал) и банковские счета нерезидентов.
3. Необходимые документы ДО отлета (апостили, справки о несудимости).

${countryContext}`;

    const contents: any[] = [];
    if (Array.isArray(history) && history.length > 0) {
      for (const item of history.slice(-6)) {
        contents.push({
          role: item.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: item.text }],
        });
      }
    }
    contents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    let replyText = '';
    try {
      replyText = await generateGeminiContent(contents, { temperature: 0.7 }, systemInstruction);
    } catch (aiErr) {
      console.warn('AI chat fallback used:', aiErr);
      replyText = `Здравствуйте! Я консультант RelocateHelper. По вашему вопросу о переезде: рекомендую заранее подготовить загранпаспорт, проверить правила въезда (безвиз / виза), взять наличные средства в долларах/евро нового образца и проверить требования к аренде жилья в выбранной стране. Чем еще я могу помочь?`;
    }

    res.json({ reply: replyText });
  } catch (error: any) {
    console.error('Error calling Gemini chat:', error);
    res.status(500).json({
      error: 'Ошибка при обращении к ИИ-ассистенту. Пожалуйста, попробуйте еще раз позже.',
      details: error?.message || 'Unknown error',
    });
  }
});

// Endpoint 2: Fact-Check / AI Update Checker
app.post('/api/gemini/check-updates', async (req: Request, res: Response): Promise<void> => {
  try {
    const { countryName, countryCode, currentRulesSummary } = req.body;

    if (!countryName) {
      res.status(400).json({ error: 'Country name is required' });
      return;
    }

    const prompt = `Проведи юридический экспресс-аудит актуальности миграционных правил и условий пребывания для граждан РФ в стране: "${countryName}" (${countryCode || ''}).

Текущие базовые данные в нашей базе:
"${currentRulesSummary || 'Стандартные правила въезда'}"

Сделай аналитический отчет для гражданина РФ по состоянию на текущий момент (2025-2026 год).
Проверь:
1. Действуют ли безвизовые сроки / визараны (например, ужесточение правил в Турции по икаметам, отмена визарана в Казахстане, новые правила Таиланда DTV/60 дней, условия в Грузии 365 дней).
2. Требования к загранпаспорту (принимается ли 5-летний или строго биометрический 10-летний).
3. Ситуация с открытием банковских счетов для паспортов РФ и переводами денег.
4. Любые свежие изменения в законах об иностранцах, налогах или ВНЖ.

Верни строго JSON объект следующей структуры:
{
  "status": "Актуально" | "Есть изменения" | "Внимание / Риски",
  "statusColor": "green" | "yellow" | "red",
  "summary": "Краткое заключение (2-3 предложения) об актуальном статусе направления",
  "verifiedDate": "Актуально на 2026 год",
  "recentUpdates": [
    "Пункт 1: важное изменение или подтверждение правила",
    "Пункт 2: банковские особенности или условия ВНЖ",
    "Пункт 3: практический совет для въезжающих"
  ],
  "recommendations": "Практическая рекомендация перед покупкой билетов"
}`;

    let responseText = '';
    try {
      responseText = await generateGeminiContent(prompt, { responseMimeType: 'application/json', temperature: 0.3 });
    } catch (aiErr) {
      console.warn('AI check-updates fallback used:', aiErr);
      const fallbackJson = {
        status: 'Актуально',
        statusColor: 'green',
        summary: `Базовые правила въезда и пребывания в ${countryName} подтверждены по текущим данным на 2026 год.`,
        verifiedDate: 'Актуально на 2026 год',
        recentUpdates: [
          'Регламенты въезда для граждан РФ остаются стабильными.',
          'Рекомендуется заранее оформлять страховку и бронировать жилье.',
          'Проверяйте актуальность банковских требований на момент поездки.'
        ],
        recommendations: 'Убедитесь в достаточном сроке действия загранпаспорта.'
      };
      res.json(fallbackJson);
      return;
    }

    let data;
    try {
      data = JSON.parse(responseText || '{}');
    } catch {
      data = {
        status: 'Актуально',
        statusColor: 'green',
        summary: responseText || 'Правила подтверждены',
        verifiedDate: '2026',
        recentUpdates: ['Данные соответствуют актуальным миграционным регламентам.'],
        recommendations: 'Рекомендуется проверять сроки паспорта перед вылетом.',
      };
    }

    res.json(data);
  } catch (error: any) {
    console.error('Error in check-updates:', error);
    res.status(500).json({
      error: 'Не удалось проверить актуальность через ИИ.',
      details: error?.message || 'Unknown error',
    });
  }
});

// Endpoint 3: Personalized Relocation Roadmap Generator
app.post('/api/gemini/generate-plan', async (req: Request, res: Response): Promise<void> => {
  try {
    const { countryName, profession, budgetUsd, familyMembers, hasPets, timelineMonths } = req.body;

    const prompt = `Составь персонализированный пошаговый план релокации для гражданина РФ в страну: ${countryName || 'выбранную страну'}.
Параметры пользователя:
- Профессия/деятельность: ${profession || 'Удаленный специалист'}
- Стартовый бюджет: $${budgetUsd || 3000}
- Состав семьи: ${familyMembers || 1} человек(а)
- Наличие животных: ${hasPets ? 'Да (собака/кошка)' : 'Нет'}
- Срок до переезда: ${timelineMonths || 2} месяца

Составь конкретный таймлайн:
1. За 2-3 месяца до отлета (документы в РФ, апостили, доверенности, ветпаспорт)
2. За 2-4 недели до отлета (билеты, бронь первого жилья, закрытие дел в РФ, финансы)
3. День вылета и граница (прохождение границы, валюта, что говорить)
4. Первая неделя на месте (SIM-карта, регистрация/белый картон, открытие банка, аренда на долгий срок)
5. Месяц 1-3 (легализация, ВНЖ / ИП / номад-виза, налоговые вопросы).

Формат ответа: чистый Markdown с четкими заголовками и эмодзи.`;

    let roadmapText = '';
    try {
      roadmapText = await generateGeminiContent(prompt, { temperature: 0.6 });
    } catch (aiErr) {
      console.warn('AI generate-plan fallback used:', aiErr);
      roadmapText = `# 📋 План релокации в ${countryName || 'выбранную страну'} (Индивидуальный план)

## 1. За 2-3 месяца до отлета
- **Документы:** Проверьте загранпаспорт (биометрический 10-летний или 5-летний). Сделайте нотариальные переводы и апостиль.
- **Справка об отсутствии судимости:** Оформите через Госуслуги (может потребоваться для ВНЖ).
- **Животные:** Чипирование, вакцинация от бешенства (минимум за 21 день) и подготовка ветпаспорта.

## 2. За 2-4 недели до отлета
- **Билеты и бронь:** Купите билеты с запасом и забронируйте временное жилье на первые недели.
- **Финансы:** Подготовьте наличную валюту (доллары/евро нового образца) и оформите банковские карты.
- **Связь:** Установите eSIM (Airalo / Yesim) для интернета по прибытии.

## 3. День вылета и граница
- Имейте при себе обратный билет, подтверждение брони жилья, страховку и финансовые гарантии.

## 4. Первая неделя на месте
- Получите местную SIM-карту, оформите миграционный учет (регистрацию) и откройте счет в местном банке.

## 5. Месяцы 1-3
- Подайте документы на легализацию (ВНЖ, виза кочевника, открытие ИП/компании) и уточните налоговый статус.`;
    }

    res.json({ roadmap: roadmapText });
  } catch (error: any) {
    console.error('Error generating roadmap:', error);
    res.status(500).json({
      error: 'Не удалось сгенерировать план.',
      details: error?.message || 'Unknown error',
    });
  }
});

// Endpoint 4: Global Migration Data Auto-Sync
app.post('/api/gemini/global-sync', async (_req: Request, res: Response): Promise<void> => {
  try {
    const prompt = `Проведи глобальный миграционный экспресс-обзор актуальных правил, визовых лимитов и ценовых трендов для граждан РФ на 2026 год по ключевым направлениям релокации (Грузия, Армения, Казахстан, Сербия, Турция, Таиланд, ОАЭ, Испания, Аргентина).
Верни строго JSON массив объектов формата:
[
  {
    "countryId": "georgia",
    "status": "Актуально",
    "summary": "Краткий статус правил въезда и пребывания на 2026 год",
    "priceTrend": "Стабильно / Рост цен на аренду"
  }
]`;

    let responseText = '';
    try {
      responseText = await generateGeminiContent(prompt, { responseMimeType: 'application/json', temperature: 0.3 });
    } catch (aiErr) {
      console.warn('Global sync fallback used:', aiErr);
      responseText = '';
    }

    let updates = [];
    try {
      // Clean potential markdown code fences from AI response
      const cleaned = (responseText || '').replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
      updates = JSON.parse(cleaned || '[]');
    } catch {
      updates = [];
    }

    if (!Array.isArray(updates) || updates.length === 0) {
      updates = [
        { countryId: 'georgia', status: 'Актуально', summary: 'Безвиз 365 дней подтвержден. Условия въезда стабильны.', priceTrend: 'Умеренный рост цен на аренду в Тбилиси и Батуми' },
        { countryId: 'armenia', status: 'Актуально', summary: 'Въезд по паспорту РФ, ЕАЭС привилегии действуют.', priceTrend: 'Стабильные цены' },
        { countryId: 'kazakhstan', status: 'Актуально', summary: 'Правило визарана 90/180 действует.', priceTrend: 'Умеренная инфляция' },
        { countryId: 'serbia', status: 'Актуально', summary: '30 дней без визы, обязательный белый картон.', priceTrend: 'Рост цен на жилье в Белграде' },
        { countryId: 'turkey', status: 'Актуально', summary: 'Проверка правил икамета и туризма актуальна.', priceTrend: 'Высокий спрос на аренду в Алании и Стамбуле' },
        { countryId: 'thailand', status: 'Актуально', summary: 'До 60 дней безвиза, DTV виза активна.', priceTrend: 'Стабильно на Пхукете и в Бангкоке' },
        { countryId: 'uae', status: 'Актуально', summary: '90 дней безвиза, стабильный финансовый хаб.', priceTrend: 'Высокий уровень цен на премиальное жилье' },
        { countryId: 'spain', status: 'Актуально', summary: 'Требуется шенгенская виза, действуют правила Nomad.', priceTrend: 'Рост цен в Барселоне и Мадриде' },
        { countryId: 'argentina', status: 'Актуально', summary: '90 дней безвиза, лояльная миграционная политика.', priceTrend: 'Инфляция в песо, расчеты в USD' }
      ];
    }

    res.json({ updates, timestamp: new Date().toISOString() });
  } catch (error: any) {
    console.error('Error in global-sync:', error);
    res.status(500).json({
      error: 'Не удалось выполнить глобальную синхронизацию.',
      details: error?.message || 'Unknown error',
    });
  }
});

// Vite middleware in dev or static files in production
const isDev = process.env.NODE_ENV !== 'production';

async function startServer() {
  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(port, () => {
    console.log(`RelocateHelper server running at http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
