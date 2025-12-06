require('dotenv').config();
const { Telegraf, Markup } = require('telegraf');

const bot = new Telegraf(process.env.TG_BOT_TOKEN);
const CREATOR_ID = Number(process.env.CREATOR_CHAT_ID);

const MODEL_LINKS = {
  image_generation: {
    label: '🎨 Генерация изображений / дизайн',
    url: 'https://www.midjourney.com/',
    description:
      'Midjourney — одна из самых популярных нейросетей для генерации изображений и визуальных концептов по текстовому описанию. Подходит для дизайна, иллюстраций, обложек и креативных визуалов.',
  },
  speech_synthesis: {
    label: '🔊 Генерация / синтез речи',
    url: 'https://www.elevenlabs.io/',
    description:
      'ElevenLabs — мощный сервис для синтеза речи: создание реалистичных голосов, дубляжа и аудиоозвучки на разных языках.',
  },
  audio_music: {
    label: '🎵 Аудиогенерация и музыка',
    url: 'https://www.beatoven.ai/',
    description:
      'Beatoven.ai — инструмент для генерации музыки под настроение и сценарий: фоновые треки, музыка для видео, игр и контента.',
  },
  life_science: {
    label: '🔬 Исследования / поиск / работа с текстом',
    url: 'https://www.perplexity.ai/',
    description:
      'Perplexity.ai — ИИ-поисковик и ассистент для работы с информацией: поиск, анализ источников, краткие ответы и разбор сложных тем.',
  },
  nlp_multimodal: {
    label: '🧠 Текст и диалог',
    url: 'https://chatgpt.com',
    description:
      'ChatGPT — универсальный текстовый ИИ: общение, написание и редактирование текстов, помощь с обучением, кодом и идеями.',
  },
  aggregators: {
    label: '⚡ Универсальные помощники (мультизадачные)',
    url: 'https://gemini.google.com',
    description:
      'Gemini — ассистент от Google: работа с текстами, кодом, изображениями и интеграция с экосистемой Google.',
  },
};

const BUTTON_LABELS = {
  image_generation: '🎨 Генерация изображений / дизайн',
  speech_synthesis: '🔊 Генерация / синтез речи',
  audio_music: '🎵 Аудиогенерация и музыка',
  life_science: '🔬 Исследования / поиск / текст',
  nlp_multimodal: '🧠 Текст и диалог',
  aggregators: '⚡ Универсальные помощники',
};

const SUPPORT_BUTTON_LABEL = '🆘 Поддержка';

const LABEL_TO_KEY = {};
for (const [key, label] of Object.entries(BUTTON_LABELS)) {
  LABEL_TO_KEY[label] = key;
}

const supportMode = {};
const activeSupportTarget = {};

bot.start((ctx) => {
  const welcomeText = `Добро пожаловать в AI-Навигатор!

Ваш личный проводник по миру лучших нейросетей. Не нужно искать — я собрал самые мощные AI-инструменты в одном месте.

Выберите категорию:
1. 🧠 *Текст и диалог* — для общения, написания и анализа
2. 🎨 *Генерация изображений* — создание картинок по описанию
3. 🔊 *Голос и аудио* — синтез речи и создание музыки
4. 🔬 *Наука и исследования* — специализированные инструменты
5. ⚡ *Универсальные помощники* — сравнение и агрегаторы

👇 Нажмите на кнопку с нужной категорией ниже, и я дам вам прямую ссылку на лучший сервис в этой области.`;

  const keyboard = [
    [
      { text: BUTTON_LABELS.image_generation },
      { text: BUTTON_LABELS.speech_synthesis },
    ],
    [
      { text: BUTTON_LABELS.audio_music },
      { text: BUTTON_LABELS.life_science },
    ],
    [
      { text: BUTTON_LABELS.nlp_multimodal },
      { text: BUTTON_LABELS.aggregators },
    ],
    [{ text: SUPPORT_BUTTON_LABEL }],
  ];

  if (supportMode[ctx.from.id]) {
    delete supportMode[ctx.from.id];
  }

  return ctx.reply(welcomeText, {
    parse_mode: 'Markdown',
    reply_markup: {
      keyboard,
      resize_keyboard: true,
      one_time_keyboard: false,
    },
  });
});

bot.command('exit', (ctx) => {
  if (supportMode[ctx.from.id]) {
    delete supportMode[ctx.from.id];
    return ctx.reply(
      'Режим поддержки завершён. Чтобы снова обратиться, нажмите кнопку 🆘 Поддержка.'
    );
  } else {
    return ctx.reply(
      'Сейчас режим поддержки не активен. Нажмите /start, чтобы открыть меню.'
    );
  }
});

bot.on('text', async (ctx) => {
  const userId = ctx.from.id;
  const text = ctx.message.text;

  if (CREATOR_ID && userId === CREATOR_ID) {
    if (text === '/skip') {
      if (activeSupportTarget[CREATOR_ID]) {
        delete activeSupportTarget[CREATOR_ID];
        return ctx.reply(
          'Ну и праивльно, лучше не отвечать'
        );
      } else {
        return ctx.reply(
          'Да куда, пусто же'
        );
      }
    }

    const targetId = activeSupportTarget[CREATOR_ID];
    if (!targetId) {
      return ctx.reply(
        'Все довольны, никто не ждет послание на Гаити'
      );
    }

    await bot.telegram.sendMessage(targetId, `✉️ Ответ поддержки:\n${text}`);
    return ctx.reply('Еще один посланный далеко на Гаити ✅');
  }

  if (text === SUPPORT_BUTTON_LABEL) {
    supportMode[userId] = true;

    return ctx.reply(
      '🆘 Режим поддержки\n\n' +
        'Опишите вашу проблему, вопрос или предложение одним или несколькими сообщениями.\n' +
        'Я передам их создателю бота.\n\n' +
        'Чтобы выйти из режима поддержки, отправьте /exit или /start.'
    );
  }

  if (supportMode[userId]) {
    if (CREATOR_ID) {
      const username = ctx.from.username
        ? `@${ctx.from.username}`
        : '(без username)';

      const supportMessage =
        `📩 Новое обращение в поддержку\n\n` +
        `От: ${username}\n` +
        `ID: ${userId}\n\n` +
        `Текст:\n${text}\n\n` +
        `👉 Так уж и быть, просто напиши сюда и оно отправится\n` +
        `❌ Скипни этот бред /skip.`;

      await bot.telegram.sendMessage(CREATOR_ID, supportMessage);
      activeSupportTarget[CREATOR_ID] = userId;
    } else {
      console.warn(
        'Сообщение поддержки не отправлено, поддержка спит'
      );
    }

    return ctx.reply('Я передал ваше сообщение в поддержку бота. 💌');
  }

  const key = LABEL_TO_KEY[text];

  if (!key) {
    return ctx.reply(
      'Такого варианта ответа нет.\n' +
        'Если клавиатура пропала — нажмите кнопку в правом нижнем углу.'
    );
  }

  const model = MODEL_LINKS[key];

  const responseText =
    `*${model.label}*\n\n` +
    `${model.description}\n\n`;

  await ctx.reply(responseText, {
    parse_mode: 'Markdown',
    reply_markup: {
      inline_keyboard: [[Markup.button.url('Открыть сервис', model.url)]],
    },
  });
});

bot.launch().then(() => {
  console.log('Бот-навигатор по ИИ запущен 🚀');
});

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
