import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, BookOpen, Check, ChevronRight, LockKeyhole, Sparkles } from 'lucide-react';
import './gamified-path.css';

type LearningName = {
  id: number;
  arabic: string;
  transliteration: string;
  translation: string;
};

type UiLanguage = 'ru' | 'ky' | 'kk' | 'en' | 'ar';

type PathState = {
  passedStages: number[];
  bestScores: Record<number, number>;
};

const messages: Record<Exclude<UiLanguage, 'ru'>, Record<string, string>> = {
  "en": {
    "ОБУЧЕНИЕ ПО ЭТАПАМ": "LEARNING PATH",
    "Твой путь изучения": "Your learning journey",
    "Изучи 3 имени — откроется следующий шаг. Заверши 9 имён, чтобы открыть новый этап.": "Learn three Names at a time. Finish nine to unlock the next stage.",
    "Всего баллов: {xp}": "Total points: {xp}",
    "Всего баллов": "TOTAL POINTS",
    "ТЕКУЩИЙ ЭТАП": "CURRENT STAGE",
    "{count} из 9 имён изучено": "{count} of 9 names learned",
    "Открыто {count} из 11 этапов": "{count} of 11 stages unlocked",
    "Открыто этапов: {count} из 11": "Stages unlocked: {count} of 11",
    "ЭТАП ЗАВЕРШЁН": "STAGE COMPLETED",
    "ТВОЙ ТЕКУЩИЙ ЭТАП": "YOUR CURRENT STAGE",
    "ЭТАП ДОСТУПЕН": "STAGE AVAILABLE",
    "ПОКА ЗАКРЫТ": "LOCKED FOR NOW",
    "Этап {id}": "Stage {id}",
    "Урок {id}": "Lesson {id}",
    "Урок {id}, {status}": "Lesson {id}, {status}",
    "пройден": "completed",
    "открыть": "open",
    "закрыт": "locked",
    "Завершён · 3 имени": "Completed · 3 names",
    "{count}/3 изучено": "{count}/3 learned",
    "Сначала заверши предыдущий": "Complete the previous lesson first",
    "Экзамен пройден · лучший результат {score}/10": "Exam passed · best score {score}/10",
    "Начать итоговый экзамен": "Start final exam",
    "До экзамена: изучи ещё {count}": "Before the exam: learn {count} more",
    "Пройди экзамен предыдущего этапа, чтобы открыть этот раздел.": "Pass the previous stage exam to unlock this section.",
    "Этапы — только удобная структура обучения. Они не обозначают степень достоинства имён или духовный ранг человека. Прогресс этой версии игрового пути пока сохраняется на устройстве.": "Stages are simply a learning structure. They do not indicate the rank of the Names or a person's spiritual standing. Progress in this version is saved on this device.",
    "Закрыть экзамен": "Close exam",
    "ИТОГОВАЯ ПРОВЕРКА · ЭТАП {id}": "FINAL CHECK · STAGE {id}",
    "Проверь, что запомнил": "Test what you remember",
    "10 вопросов по изученным именам. Для открытия следующего этапа нужно ответить правильно минимум на 8.": "10 questions about the names you studied. Answer at least 8 correctly to unlock the next stage.",
    "ВОПРОС {current} ИЗ 10": "QUESTION {current} OF 10",
    "{count} правильных": "{count} correct",
    "Какое значение соответствует этому имени?": "Which meaning matches this Name?",
    "Верно! Продолжай.": "Correct! Keep going.",
    "Правильный ответ: {answer}.": "Correct answer: {answer}.",
    "Завершить экзамен": "Finish exam",
    "Следующий вопрос": "Next question",
    "Проверить ответ": "Check answer",
    "РЕЗУЛЬТАТ ЭКЗАМЕНА": "EXAM RESULT",
    "Этап пройден!": "Stage passed!",
    "Попробуй ещё раз": "Try again",
    "{score} из 10": "{score} out of 10",
    "Ты завершил все 11 этапов обучения.": "You have completed all 11 learning stages.",
    "Отличная работа. Следующий этап теперь открыт.": "Well done. The next stage is now unlocked.",
    "Для открытия следующего этапа нужно набрать не менее 8 правильных ответов. Прогресс уроков сохранён.": "You need at least 8 correct answers to unlock the next stage. Your lesson progress has been saved.",
    "Все этапы завершены · +20 XP": "All stages completed · +20 XP",
    "Следующий этап открыт · +20 XP": "Next stage unlocked · +20 XP",
    "Продолжить обучение": "Continue learning",
    "Пересдать экзамен": "Retake exam"
  },
  "ky": {
    "ОБУЧЕНИЕ ПО ЭТАПАМ": "ЭТАПТАР БОЮНЧА ҮЙРӨНҮҮ",
    "Твой путь изучения": "Үйрөнүү жолуң",
    "Изучи 3 имени — откроется следующий шаг. Заверши 9 имён, чтобы открыть новый этап.": "Бир учурда үч ысымды үйрөн. Тогуз ысымды бүтүрүп, кийинки этапты ач.",
    "Всего баллов: {xp}": "Жалпы упай: {xp}",
    "Всего баллов": "ЖАЛПЫ УПАЙ",
    "ТЕКУЩИЙ ЭТАП": "УЧУРДАГЫ ЭТАП",
    "{count} из 9 имён изучено": "9 ысымдын {count} үйрөнүлдү",
    "Открыто {count} из 11 этапов": "11 этаптын {count} ачылды",
    "Открыто этапов: {count} из 11": "Ачылган этаптар: {count}/11",
    "ЭТАП ЗАВЕРШЁН": "ЭТАП АЯКТАДЫ",
    "ТВОЙ ТЕКУЩИЙ ЭТАП": "УЧУРДАГЫ ЭТАБЫҢ",
    "ЭТАП ДОСТУПЕН": "ЭТАП АЧЫК",
    "ПОКА ЗАКРЫТ": "АЗЫРЫНЧА ЖАБЫК",
    "Этап {id}": "{id}-этап",
    "Урок {id}": "{id}-сабак",
    "Урок {id}, {status}": "{id}-сабак, {status}",
    "пройден": "аяктады",
    "открыть": "ачуу",
    "закрыт": "жабык",
    "Завершён · 3 имени": "Аяктады · 3 ысым",
    "{count}/3 изучено": "{count}/3 үйрөнүлдү",
    "Сначала заверши предыдущий": "Адегенде мурунку сабакты аякта",
    "Экзамен пройден · лучший результат {score}/10": "Сынак өттү · эң жакшы жыйынтык {score}/10",
    "Начать итоговый экзамен": "Жыйынтыктоочу сынакты баштоо",
    "До экзамена: изучи ещё {count}": "Сынакка чейин дагы {count} ысымды үйрөн",
    "Пройди экзамен предыдущего этапа, чтобы открыть этот раздел.": "Бул бөлүмдү ачуу үчүн мурунку этаптын сынагынан өт.",
    "Этапы — только удобная структура обучения. Они не обозначают степень достоинства имён или духовный ранг человека. Прогресс этой версии игрового пути пока сохраняется на устройстве.": "Этаптар — үйрөнүүнү жеңилдеткен түзүм гана. Алар ысымдардын даражасын же адамдын руханий деңгээлин билдирбейт. Бул версиядагы жетишкендик түзмөктө сакталат.",
    "Закрыть экзамен": "Сынакты жабуу",
    "ИТОГОВАЯ ПРОВЕРКА · ЭТАП {id}": "ЖЫЙЫНТЫК ТЕКШЕРҮҮ · {id}-ЭТАП",
    "Проверь, что запомнил": "Эмнени эстеп калганыңды текшер",
    "10 вопросов по изученным именам. Для открытия следующего этапа нужно ответить правильно минимум на 8.": "Үйрөнгөн ысымдар боюнча 10 суроо. Кийинки этапты ачуу үчүн кеминде 8 суроого туура жооп бер.",
    "ВОПРОС {current} ИЗ 10": "10 СУРООНУН {current}-СУРООСУ",
    "{count} правильных": "{count} туура жооп",
    "Какое значение соответствует этому имени?": "Бул ысымдын мааниси кайсы?",
    "Верно! Продолжай.": "Туура! Уланта бер.",
    "Правильный ответ: {answer}.": "Туура жооп: {answer}.",
    "Завершить экзамен": "Сынакты аяктоо",
    "Следующий вопрос": "Кийинки суроо",
    "Проверить ответ": "Жоопту текшерүү",
    "РЕЗУЛЬТАТ ЭКЗАМЕНА": "СЫНАКТЫН ЖЫЙЫНТЫГЫ",
    "Этап пройден!": "Этаптан өттүң!",
    "Попробуй ещё раз": "Кайра аракет кыл",
    "{score} из 10": "10 суроодон {score}",
    "Ты завершил все 11 этапов обучения.": "Сен үйрөнүүнүн бардык 11 этабын аяктадың.",
    "Отличная работа. Следующий этап теперь открыт.": "Азаматсың! Кийинки этап ачылды.",
    "Для открытия следующего этапа нужно набрать не менее 8 правильных ответов. Прогресс уроков сохранён.": "Кийинки этапты ачуу үчүн кеминде 8 туура жооп керек. Сабактардагы жетишкендигиң сакталды.",
    "Все этапы завершены · +20 XP": "Бардык этаптар аяктады · +20 XP",
    "Следующий этап открыт · +20 XP": "Кийинки этап ачылды · +20 XP",
    "Продолжить обучение": "Үйрөнүүнү улантуу",
    "Пересдать экзамен": "Сынакты кайра тапшыруу"
  },
  "kk": {
    "ОБУЧЕНИЕ ПО ЭТАПАМ": "КЕЗЕҢДЕР БОЙЫНША ОҚУ",
    "Твой путь изучения": "Сенің оқу жолың",
    "Изучи 3 имени — откроется следующий шаг. Заверши 9 имён, чтобы открыть новый этап.": "Бір уақытта үш есімді үйрен. Тоғыз есімді аяқтап, келесі кезеңді аш.",
    "Всего баллов: {xp}": "Жалпы ұпай: {xp}",
    "Всего баллов": "ЖАЛПЫ ҰПАЙ",
    "ТЕКУЩИЙ ЭТАП": "АҒЫМДАҒЫ КЕЗЕҢ",
    "{count} из 9 имён изучено": "9 есімнің {count} үйренілді",
    "Открыто {count} из 11 этапов": "11 кезеңнің {count} ашық",
    "Открыто этапов: {count} из 11": "Ашылған кезеңдер: {count}/11",
    "ЭТАП ЗАВЕРШЁН": "КЕЗЕҢ АЯҚТАЛДЫ",
    "ТВОЙ ТЕКУЩИЙ ЭТАП": "СЕНІҢ ҚАЗІРГІ КЕЗЕҢІҢ",
    "ЭТАП ДОСТУПЕН": "КЕЗЕҢ ҚОЛЖЕТІМДІ",
    "ПОКА ЗАКРЫТ": "ӘЗІРГЕ ЖАБЫҚ",
    "Этап {id}": "{id}-кезең",
    "Урок {id}": "{id}-сабақ",
    "Урок {id}, {status}": "{id}-сабақ, {status}",
    "пройден": "аяқталды",
    "открыть": "ашу",
    "закрыт": "жабық",
    "Завершён · 3 имени": "Аяқталды · 3 есім",
    "{count}/3 изучено": "{count}/3 үйренілді",
    "Сначала заверши предыдущий": "Алдымен алдыңғы сабақты аяқта",
    "Экзамен пройден · лучший результат {score}/10": "Емтихан тапсырылды · үздік нәтиже {score}/10",
    "Начать итоговый экзамен": "Қорытынды емтиханды бастау",
    "До экзамена: изучи ещё {count}": "Емтиханға дейін тағы {count} есімді үйрен",
    "Пройди экзамен предыдущего этапа, чтобы открыть этот раздел.": "Бұл бөлімді ашу үшін алдыңғы кезеңнің емтиханынан өт.",
    "Этапы — только удобная структура обучения. Они не обозначают степень достоинства имён или духовный ранг человека. Прогресс этой версии игрового пути пока сохраняется на устройстве.": "Кезеңдер — оқуды жеңілдететін құрылым ғана. Олар есімдердің дәрежесін немесе адамның рухани деңгейін білдірмейді. Бұл нұсқадағы жетістік осы құрылғыда сақталады.",
    "Закрыть экзамен": "Емтиханды жабу",
    "ИТОГОВАЯ ПРОВЕРКА · ЭТАП {id}": "ҚОРЫТЫНДЫ ТЕКСЕРУ · {id}-КЕЗЕҢ",
    "Проверь, что запомнил": "Нені есте сақтағаныңды тексер",
    "10 вопросов по изученным именам. Для открытия следующего этапа нужно ответить правильно минимум на 8.": "Үйренген есімдер бойынша 10 сұрақ. Келесі кезеңді ашу үшін кемінде 8 сұраққа дұрыс жауап бер.",
    "ВОПРОС {current} ИЗ 10": "10 СҰРАҚТЫҢ {current}-СҰРАҒЫ",
    "{count} правильных": "{count} дұрыс жауап",
    "Какое значение соответствует этому имени?": "Бұл есімнің мағынасы қандай?",
    "Верно! Продолжай.": "Дұрыс! Жалғастыр.",
    "Правильный ответ: {answer}.": "Дұрыс жауап: {answer}.",
    "Завершить экзамен": "Емтиханды аяқтау",
    "Следующий вопрос": "Келесі сұрақ",
    "Проверить ответ": "Жауапты тексеру",
    "РЕЗУЛЬТАТ ЭКЗАМЕНА": "ЕМТИХАН НӘТИЖЕСІ",
    "Этап пройден!": "Кезең аяқталды!",
    "Попробуй ещё раз": "Қайта байқап көр",
    "{score} из 10": "10 сұрақтың {score}",
    "Ты завершил все 11 этапов обучения.": "Оқудың барлық 11 кезеңін аяқтадың.",
    "Отличная работа. Следующий этап теперь открыт.": "Жарайсың! Келесі кезең ашылды.",
    "Для открытия следующего этапа нужно набрать не менее 8 правильных ответов. Прогресс уроков сохранён.": "Келесі кезеңді ашу үшін кемінде 8 дұрыс жауап қажет. Сабақтардағы жетістігің сақталды.",
    "Все этапы завершены · +20 XP": "Барлық кезең аяқталды · +20 XP",
    "Следующий этап открыт · +20 XP": "Келесі кезең ашылды · +20 XP",
    "Продолжить обучение": "Оқуды жалғастыру",
    "Пересдать экзамен": "Емтиханды қайта тапсыру"
  },
  "ar": {
    "ОБУЧЕНИЕ ПО ЭТАПАМ": "مسار التعلّم",
    "Твой путь изучения": "رحلتك في التعلّم",
    "Изучи 3 имени — откроется следующий шаг. Заверши 9 имён, чтобы открыть новый этап.": "تعلّم ثلاثة أسماء في كل خطوة، وأكمل تسعة أسماء لفتح المرحلة التالية.",
    "Всего баллов: {xp}": "إجمالي النقاط: {xp}",
    "Всего баллов": "إجمالي النقاط",
    "Набрано {xp} игровых очков опыта": "تم جمع {xp} من نقاط الخبرة",
    "опыт": "نقاط خبرة",
    "ТЕКУЩИЙ ЭТАП": "المرحلة الحالية",
    "{count} из 9 имён изучено": "تم تعلّم {count} من 9 أسماء",
    "Открыто {count} из 11 этапов": "تم فتح {count} من 11 مرحلة",
    "Открыто этапов: {count} из 11": "المراحل المفتوحة: {count} من 11",
    "ЭТАП ЗАВЕРШЁН": "اكتملت المرحلة",
    "ТВОЙ ТЕКУЩИЙ ЭТАП": "مرحلتك الحالية",
    "ЭТАП ДОСТУПЕН": "المرحلة متاحة",
    "ПОКА ЗАКРЫТ": "مغلقة حاليًا",
    "Этап {id}": "المرحلة {id}",
    "Урок {id}": "الدرس {id}",
    "Урок {id}, {status}": "الدرس {id}، {status}",
    "пройден": "مكتمل",
    "открыть": "افتح",
    "закрыт": "مغلق",
    "Завершён · 3 имени": "مكتمل · 3 أسماء",
    "{count}/3 изучено": "تم تعلّم {count}/3",
    "Сначала заверши предыдущий": "أكمل الدرس السابق أولًا",
    "Экзамен пройден · лучший результат {score}/10": "تم اجتياز الاختبار · أفضل نتيجة {score}/10",
    "Начать итоговый экзамен": "ابدأ الاختبار النهائي",
    "До экзамена: изучи ещё {count}": "تعلّم {count} أسماء أخرى قبل الاختبار",
    "Пройди экзамен предыдущего этапа, чтобы открыть этот раздел.": "اجتز اختبار المرحلة السابقة لفتح هذا القسم.",
    "Этапы — только удобная структура обучения. Они не обозначают степень достоинства имён или духовный ранг человека. Прогресс этой версии игрового пути пока сохраняется на устройстве.": "المراحل مجرد تنظيم للتعلّم، ولا تعبّر عن منزلة الأسماء أو المرتبة الروحية للإنسان. يُحفظ التقدّم في هذه النسخة على هذا الجهاز.",
    "Закрыть экзамен": "إغلاق الاختبار",
    "ИТОГОВАЯ ПРОВЕРКА · ЭТАП {id}": "الاختبار النهائي · المرحلة {id}",
    "Проверь, что запомнил": "اختبر ما تذكّرته",
    "10 вопросов по изученным именам. Для открытия следующего этапа нужно ответить правильно минимум на 8.": "10 أسئلة حول الأسماء التي تعلمتها. أجب عن 8 أسئلة على الأقل بشكل صحيح لفتح المرحلة التالية.",
    "ВОПРОС {current} ИЗ 10": "السؤال {current} من 10",
    "{count} правильных": "{count} إجابات صحيحة",
    "Какое значение соответствует этому имени?": "ما المعنى الموافق لهذا الاسم؟",
    "Верно! Продолжай.": "صحيح! واصل.",
    "Правильный ответ: {answer}.": "الإجابة الصحيحة: {answer}.",
    "Завершить экзамен": "إنهاء الاختبار",
    "Следующий вопрос": "السؤال التالي",
    "Проверить ответ": "تحقّق من الإجابة",
    "РЕЗУЛЬТАТ ЭКЗАМЕНА": "نتيجة الاختبار",
    "Этап пройден!": "اجتزت المرحلة!",
    "Попробуй ещё раз": "حاول مرة أخرى",
    "{score} из 10": "{score} من 10",
    "Ты завершил все 11 этапов обучения.": "لقد أكملت مراحل التعلّم الإحدى عشرة.",
    "Отличная работа. Следующий этап теперь открыт.": "أحسنت. أصبحت المرحلة التالية متاحة.",
    "Для открытия следующего этапа нужно набрать не менее 8 правильных ответов. Прогресс уроков сохранён.": "تحتاج إلى 8 إجابات صحيحة على الأقل لفتح المرحلة التالية. تم حفظ تقدّم الدروس.",
    "Все этапы завершены · +20 XP": "اكتملت جميع المراحل · +20 XP",
    "Следующий этап открыт · +20 XP": "المرحلة التالية متاحة · +20 XP",
    "Продолжить обучение": "متابعة التعلّم",
    "Пересдать экзамен": "إعادة الاختبار"
  }
};

function translate(language: UiLanguage, key: string, values: Record<string, string | number> = {}): string {
  const template = language === 'ru' ? key : messages[language]?.[key] ?? key;
  return Object.entries(values).reduce((result, [name, value]) => result.replaceAll(`{${name}}`, String(value)), template);
}

const STORAGE_KEY = '99-names-learning-path-v1';
const STAGE_SIZE = 9;
const LESSON_SIZE = 3;

function readPathState(): PathState {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') as Partial<PathState>;
    return {
      passedStages: (() => {
        const saved = Array.isArray(raw.passedStages)
          ? [...new Set(raw.passedStages.filter((id): id is number => Number.isInteger(id) && id >= 1 && id <= 11))].sort((a, b) => a - b)
          : [];
        const contiguous: number[] = [];
        for (let stage = 1; stage <= 11 && saved.includes(stage); stage += 1) contiguous.push(stage);
        return contiguous;
      })(),
      bestScores: raw.bestScores && typeof raw.bestScores === 'object' && !Array.isArray(raw.bestScores)
        ? Object.fromEntries(Object.entries(raw.bestScores).filter(([id, score]) => Number.isInteger(Number(id)) && Number(id) >= 1 && Number(id) <= 11 && Number.isInteger(score) && score >= 0 && score <= 10))
        : {},
    };
  } catch {
    return { passedStages: [], bestScores: {} };
  }
}

export function GamifiedPath({ names, progress, onOpenName, onUnlockedNameLimit, onAnalyticsEvent, language }: {
  names: LearningName[];
  progress: number[];
  onOpenName: (name: LearningName) => void;
  onUnlockedNameLimit: (limit: number) => void;
  onAnalyticsEvent: (event: string, properties?: Record<string, string | number | boolean>) => void;
  getTransliteration: (nameId: number) => string;
  language: UiLanguage;
}) {
  const t = (key: string, values: Record<string, string | number> = {}) => translate(language, key, values);
  const [pathState, setPathState] = useState<PathState>(readPathState);

  const stages = useMemo(() => Array.from({ length: 11 }, (_, index) => {
    const id = index + 1;
    const stageNames = names.filter(name => name.id > index * STAGE_SIZE && name.id <= (index + 1) * STAGE_SIZE);
    const lessons = Array.from({ length: 3 }, (_, lessonIndex) => stageNames.slice(lessonIndex * LESSON_SIZE, (lessonIndex + 1) * LESSON_SIZE));
    return { id, names: stageNames, lessons };
  }), [names]);

  const learnedCount = names.filter(name => progress.includes(name.id)).length;
  const completedStageCount = useMemo(() => {
    let count = 0;
    for (const stage of stages) {
      if (stage.names.length === STAGE_SIZE && stage.names.every(name => progress.includes(name.id))) count += 1;
      else break;
    }
    return count;
  }, [stages, progress]);
  const completedStageCountForDisplay = Math.max(completedStageCount, pathState.passedStages.length);
  const unlockedStageCount = Math.min(11, Math.max(1, completedStageCountForDisplay + 1));
  const completedLessons = stages.reduce((total, stage) =>
    total + stage.lessons.filter(lesson => lesson.length === LESSON_SIZE && lesson.every(name => progress.includes(name.id))).length, 0);
  const xp = completedLessons * 5 + completedStageCountForDisplay * 20;
  const previousCompletedRef = useRef(completedStageCount);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(pathState)); } catch { /* Local progress remains usable for this session. */ }
  }, [pathState]);

  useEffect(() => {
    if (completedStageCount <= pathState.passedStages.length) return;
    setPathState(current => {
      const completed = Math.max(current.passedStages.length, completedStageCount);
      return {
        ...current,
        passedStages: Array.from({ length: completed }, (_, index) => index + 1),
      };
    });
  }, [completedStageCount, pathState.passedStages.length]);

  useEffect(() => {
    onUnlockedNameLimit(unlockedStageCount * STAGE_SIZE);
  }, [unlockedStageCount, onUnlockedNameLimit]);

  useEffect(() => {
    if (completedStageCount > previousCompletedRef.current) {
      for (let stage = previousCompletedRef.current + 1; stage <= completedStageCount; stage += 1) {
        onAnalyticsEvent('stage_unlocked', { stage: stage + 1 });
      }
    }
    previousCompletedRef.current = completedStageCount;
  }, [completedStageCount, onAnalyticsEvent]);

  const totalLabel: Record<UiLanguage, string> = {
    ru: 'ИЗ 99 ИМЁН',
    en: 'OF 99 NAMES',
    ky: '99 ЫСЫМДЫН ИЧИНЕН',
    kk: '99 ЕСІМНІҢ ІШІНЕН',
    ar: 'من ٩٩ اسمًا',
  };
  const courseComplete = learnedCount === names.length && names.length === 99;
  const openLesson = (stageId: number, lessonIndex: number, lesson: LearningName[]) => {
    const nextName = lesson.find(name => !progress.includes(name.id)) ?? lesson[0];
    if (!nextName) return;
    onAnalyticsEvent('learning_step_opened', { stage: stageId, lesson: lessonIndex + 1 });
    onOpenName(nextName);
  };

  return (
    <section className="learning-path reveal" lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'} id="learning-path" aria-labelledby="learning-path-title">
      <div className="learning-path-heading">
        <div>
          <span className="muted-label">{t('ОБУЧЕНИЕ ПО ЭТАПАМ')}</span>
          <h2 id="learning-path-title">{t('Твой путь изучения')}</h2>
          <p>{t('Изучи 3 имени — откроется следующий шаг. Заверши 9 имён, чтобы открыть новый этап.')}</p>
        </div>
      </div>

      <div className="path-game-summary">
        <div className="path-game-total">
          <strong>{learnedCount}<span> / {names.length}</span></strong>
          <small>{totalLabel[language]}</small>
          <div className="path-game-total-track" aria-hidden="true"><span style={{ width: (learnedCount / Math.max(1, names.length)) * 100 + '%' }} /></div>
        </div>
        <div className="path-xp" aria-label={t('Всего баллов: {xp}', { xp })}>
          <Sparkles size={17} />
          <b>{xp}</b>
          <small>{t('Всего баллов')}</small>
        </div>
      </div>

      {completedStageCountForDisplay > 0 && !courseComplete && (
        <div className="path-unlocked-banner" role="status">
          <Award size={18} />
          <span>{t('Отличная работа. Следующий этап теперь открыт.')}</span>
        </div>
      )}
      {courseComplete && (
        <div className="path-unlocked-banner path-course-complete" role="status">
          <Award size={20} />
          <span>{t('Ты завершил все 11 этапов обучения.')}</span>
        </div>
      )}

      <div className="path-map" aria-label={t('Твой путь изучения')}>
        {stages.map(stage => {
          const stageLearned = stage.names.filter(name => progress.includes(name.id)).length;
          const isComplete = stage.id <= completedStageCountForDisplay;
          const isCurrent = stage.id === unlockedStageCount && !isComplete;
          const isLocked = !isComplete && !isCurrent;
          const firstId = stage.names[0]?.id ?? ((stage.id - 1) * STAGE_SIZE + 1);
          const lastId = stage.names[stage.names.length - 1]?.id ?? (stage.id * STAGE_SIZE);
          return (
            <article
              key={stage.id}
              data-stage={stage.id}
              className={'path-map-stage' + (isComplete ? ' is-complete' : isCurrent ? ' is-current' : ' is-locked')}
            >
              <div className="path-map-marker" aria-hidden="true">
                {isComplete ? <Check size={18} /> : isCurrent ? String(stage.id).padStart(2, '0') : <LockKeyhole size={15} />}
              </div>
              <div className="path-map-card">
                <div className="path-map-stage-top">
                  <div className="path-map-stage-heading">
                    <span className="path-map-kicker">{isComplete ? t('ЭТАП ЗАВЕРШЁН') : isCurrent ? t('ТВОЙ ТЕКУЩИЙ ЭТАП') : t('ПОКА ЗАКРЫТ')}</span>
                    <h3>{t('Этап {id}', { id: stage.id })}</h3>
                  </div>
                  <span className="path-map-range">{firstId}–{lastId}</span>
                  <span className="path-map-count">{stageLearned}/9</span>
                </div>

                {isCurrent ? (
                  <div className="path-map-lessons">
                    {stage.lessons.map((lesson, lessonIndex) => {
                      const done = lesson.length === LESSON_SIZE && lesson.every(name => progress.includes(name.id));
                      const previousDone = lessonIndex === 0 || stage.lessons[lessonIndex - 1].every(name => progress.includes(name.id));
                      const available = previousDone && lesson.length > 0;
                      const status = done ? 'пройден' : available ? 'открыть' : 'закрыт';
                      return (
                        <button
                          type="button"
                          key={lessonIndex}
                          className={'path-lesson' + (done ? ' is-done' : '')}
                          disabled={!available}
                          onClick={() => available && openLesson(stage.id, lessonIndex, lesson)}
                          aria-label={t('Урок {id}, {status}', { id: lessonIndex + 1, status })}
                        >
                          <span className="path-lesson-icon">{done ? <Check size={16} /> : available ? <BookOpen size={16} /> : <LockKeyhole size={14} />}</span>
                          <span className="path-lesson-copy">
                            <b>{t('Урок {id}', { id: lessonIndex + 1 })}</b>
                            <small>{done ? t('Завершён · 3 имени') : available ? t('{count}/3 изучено', { count: lesson.filter(name => progress.includes(name.id)).length }) : t('Сначала заверши предыдущий')}</small>
                          </span>
                          {available && <ChevronRight className="path-lesson-arrow" size={17} />}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="path-map-stage-state">
                    {isComplete ? t('Завершён · 3 имени').replace('3', '9') : t('Сначала заверши предыдущий')}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
