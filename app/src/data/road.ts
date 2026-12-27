// Путь пары в стиле Duolingo: темы по порядку, в каждой кружки вперемешку.
// Кружок закрывается, когда свою часть сделали оба. В конце темы сундук.
export type NodeKind = 'q' | 'guess' | 'pairs' | 'truths' | 'deed' | 'date';
export type RoadNode = {
  id: string; kind: NodeKind; title: string;
  text?: string;            // вопрос / задание
  options?: string[];       // guess: варианты
  pairs?: [string, string][]; // pairs: «это или то»
  tip?: string;             // deed/date: подсказка
  achId?: string;           // date: момент из каталога (квест с чеклистом и фото)
};
export type Theme = { id: string; title: string; sub: string; color: string; badge: string; badgeName: string; minDays: number; side: string[]; nodes: RoadNode[] };

export const KIND_META: Record<NodeKind, { icon: string; name: string }> = {
  q: { icon: '💬', name: 'Вопрос' },
  guess: { icon: '🎯', name: 'Угадайка' },
  pairs: { icon: '⚖️', name: 'Это или то' },
  truths: { icon: '🎭', name: 'Две правды, одна ложь' },
  deed: { icon: '🤝', name: 'Дело вместе' },
  date: { icon: '❤️', name: 'Свидание' },
};

const TRUTHS = 'Напиши три факта о себе: два правдивых и один выдуманный. Партнёр попробует найти ложь.';

export const ROAD: Theme[] = [
  {
    id: 'r1', title: 'Знакомимся ближе', sub: 'Детство, вкусы и первые впечатления', color: '#FF6B4A', badge: '🌱', badgeName: 'Росток', minDays: 0, side: ['kino', 'popcorn', 'dt-ferris', 'dt-bookstore', 'dt-arcade', 'dt-minigolf', 'karaoke', 't-36', 't-childhood', 'f-italy'],
    nodes: [
      { id: 'r1-1', kind: 'q', title: 'Тёплое детство', text: 'Какое у тебя самое тёплое воспоминание из детства?' },
      { id: 'r1-2', kind: 'guess', title: 'Ужин мечты', text: 'Что ты выберешь на ужин, если можно что угодно?', options: ['Пицца', 'Суши', 'Домашняя еда', 'Бургер', 'Паста', 'Шаурма'] },
      { id: 'r1-3', kind: 'truths', title: 'Найди ложь', text: TRUTHS },
      { id: 'r1-4', kind: 'q', title: 'Первый взгляд', text: 'Что ты подумал(а), когда впервые увидел(а) меня?' },
      { id: 'r1-5', kind: 'pairs', title: 'Это или то', pairs: [['Море', 'Горы'], ['Кошки', 'Собаки'], ['Утро', 'Ночь'], ['Сладкое', 'Солёное'], ['Кино дома', 'Кино в зале']] },
      { id: 'r1-6', kind: 'deed', title: 'Детские фото', text: 'Покажите друг другу по три детские фотографии и расскажите, что на них.', tip: 'Попросите родных прислать фото, если своих под рукой нет.' },
      { id: 'r1-7', kind: 'date', title: 'Кофе вдвоём', achId: 'coffee' },
      { id: 'r1-8', kind: 'q', title: 'Песня детства', text: 'Какая песня у тебя связана с детством и почему?' },
      { id: 'r1-9', kind: 'deed', title: 'Прогулка без телефонов', text: 'Погуляйте 30 минут, убрав телефоны. Только разговоры.', tip: 'Если тишина, спросите друг друга о самом смешном случае из школы.' },
      { id: 'r1-10', kind: 'guess', title: 'Суперсила', text: 'Какую суперсилу ты бы выбрал(а)?', options: ['Летать', 'Читать мысли', 'Невидимость', 'Телепортация', 'Останавливать время'] },
      { id: 'r1-11', kind: 'q', title: 'Счастливый момент', text: 'Какой момент за последний месяц был для тебя самым счастливым?' },
      { id: 'r1-12', kind: 'date', title: 'Пикник', achId: 'picnic' },
    ],
  },
  {
    id: 'r2', title: 'Первые приключения', sub: 'Немного смелости и новых мест', color: '#FF9500', badge: '🧭', badgeName: 'Компас', minDays: 7, side: ['a-karting', 'a-ropes', 'a-climb', 'a-kayak', 'dt-vr', 'a-night-hike', 'sunrise', 'tr-nowhere', 'a-haunted', 'f-street'],
    nodes: [
      { id: 'r2-1', kind: 'q', title: 'Место мечты', text: 'Какое место в мире ты мечтаешь увидеть и почему?' },
      { id: 'r2-2', kind: 'guess', title: 'Идеальный отпуск', text: 'Какой отдых ты выберешь?', options: ['Пляж', 'Большой город', 'Горы', 'Природа и тишина', 'Активный тур'] },
      { id: 'r2-3', kind: 'date', title: 'Прыгаем', achId: 'a-trampoline' },
      { id: 'r2-4', kind: 'pairs', title: 'Как путешествуем', pairs: [['Самолёт', 'Поезд'], ['Палатка', 'Отель'], ['По плану', 'Спонтанно'], ['Экскурсия', 'Гуляем сами'], ['Фото', 'Видео']] },
      { id: 'r2-5', kind: 'q', title: 'Безумство', text: 'Что самое безумное ты делал(а) в жизни?' },
      { id: 'r2-6', kind: 'deed', title: 'Новое место', text: 'Сходите туда, где ни один из вас ещё не был: новая улица, парк или кафе.', tip: 'Откройте карту и выберите точку наугад в пределах получаса.' },
      { id: 'r2-7', kind: 'date', title: 'Квест-комната', achId: 'escape' },
      { id: 'r2-8', kind: 'guess', title: 'Страшно попробовать', text: 'Чего тебе страшнее всего попробовать?', options: ['Высота', 'Глубина', 'Скорость', 'Выступать перед людьми', 'Очень острая еда'] },
      { id: 'r2-9', kind: 'deed', title: 'Вечер новых вкусов', text: 'Купите три продукта, которые ни один из вас никогда не пробовал, и устройте дегустацию.', tip: 'Загляните в отдел азиатских или мексиканских продуктов.' },
      { id: 'r2-10', kind: 'q', title: 'Наше приключение', text: 'Какое приключение ты хочешь, чтобы мы пережили вместе в этом году?' },
      { id: 'r2-11', kind: 'truths', title: 'Найди ложь', text: TRUTHS },
      { id: 'r2-12', kind: 'date', title: 'Боулинг', achId: 'bowling' },
    ],
  },
  {
    id: 'r3', title: 'Забота и быт', sub: 'Как мы живём и поддерживаем друг друга', color: '#34C759', badge: '🏡', badgeName: 'Уют', minDays: 21, side: ['pyjama', 'boardgame', 'hm-tasting-home', 'hm-dance-kitchen', 'hm-photo-shoot', 's-bake', 'c-chores', 'c-spa', 'hm-plant', 'fort'],
    nodes: [
      { id: 'r3-1', kind: 'guess', title: 'Поддержка', text: 'Как ты любишь, чтобы тебя поддерживали?', options: ['Обнять молча', 'Выслушать', 'Дать совет', 'Отвлечь', 'Дать побыть одному'] },
      { id: 'r3-2', kind: 'q', title: 'Забота', text: 'Вспомни момент, когда я о тебе позаботился(лась). Что это было?' },
      { id: 'r3-3', kind: 'date', title: 'Новое блюдо', achId: 'hm-cook-new' },
      { id: 'r3-4', kind: 'pairs', title: 'Дома', pairs: [['Убраться сразу', 'Потом'], ['Готовить', 'Мыть посуду'], ['Тишина', 'Музыка'], ['Лечь рано', 'Лечь поздно'], ['Тепло в спальне', 'Прохладно']] },
      { id: 'r3-5', kind: 'truths', title: 'Найди ложь', text: TRUTHS },
      { id: 'r3-6', kind: 'q', title: 'Привычки', text: 'Какая моя привычка тебя умиляет, а какая чуть-чуть бесит?' },
      { id: 'r3-7', kind: 'date', title: 'Завтрак в постель', achId: 'c-breakfast' },
      { id: 'r3-8', kind: 'deed', title: 'Обмен делами', text: 'На один день поменяйтесь домашними делами.', tip: 'Договоритесь заранее, кто что делает обычно.' },
      { id: 'r3-9', kind: 'guess', title: 'Идеальное воскресенье', text: 'Идеальное воскресенье для тебя — это…', options: ['Спать до обеда', 'Прогулка', 'Кино и плед', 'Гости', 'Переделать дела'] },
      { id: 'r3-10', kind: 'q', title: 'Уют', text: 'Что для тебя значит уют? Опиши свой идеальный вечер дома.' },
      { id: 'r3-11', kind: 'deed', title: 'Наш уголок', text: 'Выберите вместе 5 общих фото и сделайте из них уголок: распечатайте или поставьте на заставку.', tip: 'Подойдут фото из альбома в приложении.' },
      { id: 'r3-12', kind: 'date', title: 'Шеф-пара', achId: 'chef' },
    ],
  },
  {
    id: 'r4', title: 'Чувства', sub: 'То, что обычно не говорят вслух', color: '#FF2D55', badge: '💞', badgeName: 'Сердце', minDays: 30, side: ['candles', 'c-letter', 'c-note', 'dt-sunset-boat', 't-love-langs', 'c-ritual-evening', 's-salsa', 'c-playlist-care', 'dt-dinner-dark', 'c-memory-box'],
    nodes: [
      { id: 'r4-1', kind: 'guess', title: 'Язык любви', text: 'Что тебе важнее всего, чтобы чувствовать любовь?', options: ['Слова', 'Время вместе', 'Подарки', 'Помощь делом', 'Прикосновения'] },
      { id: 'r4-2', kind: 'q', title: 'Тот момент', text: 'В какой момент ты понял(а), что я тебе по-настоящему нравлюсь?' },
      { id: 'r4-3', kind: 'deed', title: 'Письмо от руки', text: 'Напишите друг другу короткое письмо от руки и обменяйтесь.', tip: 'Пять-шесть строк хватит. Главное честно.' },
      { id: 'r4-4', kind: 'pairs', title: 'Как любим', pairs: [['Сказать', 'Показать'], ['Сюрприз', 'Знать заранее'], ['Цветы', 'Впечатление'], ['Обнимашки', 'Своё пространство'], ['Решить ссору сразу', 'Сначала остыть']] },
      { id: 'r4-5', kind: 'q', title: 'Страх', text: 'Чего ты немного боишься в отношениях?' },
      { id: 'r4-6', kind: 'date', title: 'Звёзды', achId: 'dt-stargaze' },
      { id: 'r4-7', kind: 'q', title: 'Спасибо', text: 'За что ты мне благодарен(на) прямо сейчас?' },
      { id: 'r4-8', kind: 'deed', title: '20 секунд', text: 'Обнимитесь на 20 секунд без слов. Можно делать каждый день.', tip: 'Именно столько нужно, чтобы стало спокойнее.' },
      { id: 'r4-9', kind: 'guess', title: 'После ссоры', text: 'Что тебя быстрее всего успокаивает после ссоры?', options: ['Побыть одному', 'Объятия', 'Разговор', 'Прогулка', 'Шутка'] },
      { id: 'r4-10', kind: 'q', title: 'Любимый(ая)', text: 'Что я делаю такого, отчего ты чувствуешь себя любимым(ой)?' },
      { id: 'r4-11', kind: 'truths', title: 'Найди ложь', text: TRUTHS },
      { id: 'r4-12', kind: 'date', title: '10 причин', achId: 'c-10-reasons' },
    ],
  },
  {
    id: 'r5', title: 'Мечты', sub: 'Куда мы хотим прийти', color: '#AF52DE', badge: '✨', badgeName: 'Звезда', minDays: 60, side: ['c-future-letter', 's-pottery', 's-lang', 'tr-weekend', 'city', 'd-savings-goal', 's-photo', 'tr-cabin', 'dt-planetarium', 'd-dream-board'],
    nodes: [
      { id: 'r5-1', kind: 'q', title: 'Через 5 лет', text: 'Какой будет твоя жизнь через 5 лет, если всё получится?' },
      { id: 'r5-2', kind: 'guess', title: 'Где жить', text: 'Где бы ты хотел(а) жить?', options: ['В большом городе', 'У моря', 'В маленьком городке', 'В доме за городом', 'Путешествовать без дома'] },
      { id: 'r5-3', kind: 'truths', title: 'Найди ложь', text: TRUTHS },
      { id: 'r5-4', kind: 'deed', title: 'Список 10', text: 'Составьте вместе список из 10 вещей, которые хотите сделать вдвоём.', tip: 'Добавьте их на доску «Хотим вместе», чтобы не забыть.' },
      { id: 'r5-5', kind: 'pairs', title: 'Жизнь', pairs: [['Дом', 'Квартира'], ['Своё дело', 'Работа'], ['Копить', 'Тратить'], ['Город', 'Природа'], ['Много друзей', 'Узкий круг']] },
      { id: 'r5-6', kind: 'q', title: 'Тайная мечта', text: 'Какая у тебя мечта, о которой ты почти никому не говорил(а)?' },
      { id: 'r5-7', kind: 'date', title: 'Разговор о мечтах', achId: 't-dreams' },
      { id: 'r5-8', kind: 'guess', title: 'Новый навык', text: 'Какой навык ты мечтаешь освоить?', options: ['Язык', 'Музыка', 'Танцы', 'Спорт', 'Готовка', 'Рисование'] },
      { id: 'r5-9', kind: 'q', title: 'Без страха', text: 'Что бы ты сделал(а), если бы точно знал(а), что не провалишься?' },
      { id: 'r5-10', kind: 'deed', title: 'Доска мечты', text: 'Соберите доску мечты: картинки ваших общих целей на бумаге или в телефоне.', tip: 'По 5 картинок от каждого, потом выберите 3 общие.' },
      { id: 'r5-11', kind: 'pairs', title: 'Что важнее', pairs: [['Путешествия', 'Свой дом'], ['Карьера', 'Свободное время'], ['Большой город', 'Тишина'], ['Экстрим', 'Комфорт'], ['Мечтать', 'Планировать']] },
      { id: 'r5-12', kind: 'date', title: 'Список 100', achId: 't-bucket' },
    ],
  },
  {
    id: 'r6', title: 'Свои люди', sub: 'Друзья, семьи и традиции', color: '#007AFF', badge: '🤗', badgeName: 'Свои', minDays: 90, side: ['my-friends', 'her-friends', 'p-host-dinner', 'p-game-night-friends', 'm-meet-parents', 't-family', 'p-help-stranger', 't-parents-q', 'm-holidays-family', 'p-new-friends'],
    nodes: [
      { id: 'r6-1', kind: 'q', title: 'Важный человек', text: 'Расскажи о человеке, который больше всего на тебя повлиял.' },
      { id: 'r6-2', kind: 'guess', title: 'Праздники', text: 'Как ты любишь отмечать праздники?', options: ['Шумно с семьёй', 'С друзьями', 'Вдвоём', 'Тихо дома', 'Уехать куда-то'] },
      { id: 'r6-3', kind: 'date', title: 'Мои друзья', achId: 'm-meet-friends' },
      { id: 'r6-4', kind: 'q', title: 'Традиции', text: 'Какие традиции из твоей семьи ты хотел(а) бы сохранить у нас?' },
      { id: 'r6-5', kind: 'pairs', title: 'Компании', pairs: [['Гости у нас', 'Мы в гостях'], ['Большая компания', 'Пара друзей'], ['Созвон', 'Встреча'], ['Новый год с семьёй', 'Новый год вдвоём'], ['Дарить вместе', 'Дарить отдельно']] },
      { id: 'r6-6', kind: 'deed', title: 'Звонок родным', text: 'Позвоните вместе кому-то из родных одного из вас и просто поболтайте.', tip: 'Можно по видео, чтобы все друг друга увидели.' },
      { id: 'r6-7', kind: 'date', title: 'Двойное свидание', achId: 'p-double-date' },
      { id: 'r6-8', kind: 'guess', title: 'В компании', text: 'Какой ты в компании?', options: ['Душа компании', 'Слушатель', 'Организатор', 'Шутник', 'Тихоня'] },
      { id: 'r6-9', kind: 'q', title: 'Мои близкие', text: 'Кто из моих близких тебе нравится больше всех и почему?' },
      { id: 'r6-10', kind: 'deed', title: 'Семейный рецепт', text: 'Приготовьте вместе блюдо по рецепту кого-то из родных.', tip: 'Позвоните и спросите рецепт прямо во время готовки.' },
      { id: 'r6-11', kind: 'truths', title: 'Найди ложь', text: TRUTHS },
      { id: 'r6-12', kind: 'date', title: 'Семья по видео', achId: 'family-call' },
    ],
  },
  {
    id: 'r7', title: 'Будущее вместе', sub: 'Семья, дом и одно важное «да»', color: '#5856D6', badge: '💍', badgeName: 'Кольцо', minDays: 180, side: ['m-keys', 'm-move-in', 'm-shared-account', 'm-pet', 'm-first-trip', 't-values', 't-money', 'm-1year', 'm-engaged', 'm-wedding'],
    nodes: [
      { id: 'r7-1', kind: 'q', title: 'Наша семья', text: 'Какой ты видишь нашу будущую семью?' },
      { id: 'r7-2', kind: 'guess', title: 'Дети', text: 'Сколько детей ты хотел(а) бы?', options: ['Пока не думал(а)', 'Ни одного', 'Одного', 'Двоих', 'Троих и больше'] },
      { id: 'r7-3', kind: 'pairs', title: 'Свадьба', pairs: [['Большая свадьба', 'Только самые близкие'], ['Дома', 'За границей'], ['Классика', 'Необычно'], ['Медовый месяц у моря', 'В путешествии'], ['Купить жильё', 'Снимать']] },
      { id: 'r7-4', kind: 'deed', title: 'План на год', text: 'Сядьте и составьте план на следующий год: три цели для каждого и три общих.', tip: 'Запишите и повесьте на видное место.' },
      { id: 'r7-5', kind: 'q', title: 'Предложение', text: 'Каким, по-твоему, должно быть идеальное предложение?' },
      { id: 'r7-6', kind: 'date', title: 'Наш дом', achId: 't-future-house' },
      { id: 'r7-7', kind: 'date', title: 'Наше будущее', achId: 't-proposal-talk' },
      { id: 'r7-8', kind: 'guess', title: 'Главный праздник', text: 'Какой праздник важнее всего проводить вместе?', options: ['Новый год', 'День рождения', 'Годовщина', 'Рождество', 'Отпуск'] },
      { id: 'r7-9', kind: 'q', title: 'Чему научим', text: 'Чему мы научим наших детей в первую очередь?' },
      { id: 'r7-10', kind: 'deed', title: 'Письмо через 5 лет', text: 'Напишите вместе письмо себе через 5 лет и спрячьте его.', tip: 'Поставьте напоминание в календаре на эту дату.' },
      { id: 'r7-11', kind: 'truths', title: 'Найди ложь', text: TRUTHS },
      { id: 'r7-12', kind: 'q', title: 'Обещание', text: 'Что ты обещаешь мне на будущее?' },
    ],
  },
];

export const NODE_BY_ID: Record<string, RoadNode> = Object.fromEntries(ROAD.flatMap(t => t.nodes.map(n => [n.id, n])));
export const THEME_OF: Record<string, Theme> = Object.fromEntries(ROAD.flatMap(t => t.nodes.map(n => [n.id, t])));
export const THEME_BY_ID: Record<string, Theme> = Object.fromEntries(ROAD.map(t => [t.id, t]));

// ---------- Сезонные события ----------
// from/to: 'MM-DD'. Окно может переходить через Новый год.
export type SeasonEvent = { id: string; title: string; sub: string; icon: string; color: string; from: string; to: string; nodes: Omit<RoadNode, 'id'>[] };
export const EVENTS: SeasonEvent[] = [
  { id: 'ny', title: 'Новогодние каникулы', sub: 'Три праздничных квеста', icon: '🎄', color: '#34A853', from: '12-18', to: '01-10', nodes: [
    { kind: 'deed', title: 'Праздничный дом', text: 'Нарядите вместе ёлку или украсьте дом гирляндами.', tip: 'Включите новогодний плейлист.' },
    { kind: 'q', title: 'Наш новый год', text: 'Чего ты хочешь от нашего следующего года? Одно главное желание.' },
    { kind: 'deed', title: 'Рождественский вечер', text: 'Сходите на рождественский рынок или устройте дома вечер какао и праздничного фильма.' },
  ] },
  { id: 'winter', title: 'Зимние вечера', sub: 'Тепло, плед и какао', icon: '❄️', color: '#5AC8FA', from: '01-11', to: '02-06', nodes: [
    { kind: 'deed', title: 'Термос и мороз', text: 'Прогулка по холодному городу с термосом горячего.' },
    { kind: 'q', title: 'Зимнее воспоминание', text: 'Какое твоё самое уютное зимнее воспоминание?' },
    { kind: 'deed', title: 'Плед и фильм', text: 'Вечер под пледом. Фильм выбирает другой, без права вето.' },
  ] },
  { id: 'val', title: 'Неделя влюблённых', sub: 'Немного романтики', icon: '💘', color: '#FF2D55', from: '02-07', to: '02-15', nodes: [
    { kind: 'deed', title: 'Валентинки', text: 'Сделайте друг другу валентинки от руки и обменяйтесь.' },
    { kind: 'q', title: 'За что', text: 'За что ты меня полюбил(а)? Три вещи.' },
    { kind: 'deed', title: 'Первое свидание 2.0', text: 'Повторите ваше первое свидание: то же место или та же идея.' },
  ] },
  { id: 'spring', title: 'Весна', sub: 'Всё начинается заново', icon: '🌷', color: '#FF9FBF', from: '03-01', to: '04-30', nodes: [
    { kind: 'deed', title: 'Цветы', text: 'Подарите друг другу по маленькому букету или цветку в горшке.' },
    { kind: 'deed', title: 'Первый пикник', text: 'Первый пикник года: плед, термос, что-то вкусное.' },
    { kind: 'q', title: 'Новое', text: 'Что ты хочешь начать этой весной?' },
  ] },
  { id: 'summer', title: 'Лето', sub: 'Длинные вечера', icon: '☀️', color: '#FFB800', from: '06-15', to: '08-31', nodes: [
    { kind: 'deed', title: 'Закат у воды', text: 'Встретьте вместе закат у воды.' },
    { kind: 'deed', title: 'Ночная прогулка', text: 'Прогулка после полуночи по тёплому городу.' },
    { kind: 'q', title: 'Лучший день', text: 'Каким должен быть наш лучший день этого лета?' },
  ] },
  { id: 'autumn', title: 'Осень', sub: 'Листья и уют', icon: '🍂', color: '#E8772E', from: '10-01', to: '11-15', nodes: [
    { kind: 'deed', title: 'Листопад', text: 'Прогулка в парке и фото в листьях.' },
    { kind: 'deed', title: 'Страшилки', text: 'Вечер какао и страшных историй с выключенным светом.' },
    { kind: 'q', title: 'Смешной страх', text: 'Чего ты боишься больше всего, но это скорее смешно?' },
  ] },
];
export const ANNIV: SeasonEvent = { id: 'anniv', title: 'Наша годовщина', sub: 'Ещё один год вместе', icon: '💍', color: '#AF52DE', from: '', to: '', nodes: [
  { kind: 'deed', title: 'Как в начале', text: 'Повторите что-то из вашего первого месяца вместе.' },
  { kind: 'q', title: 'Что изменилось', text: 'Что изменилось в нас за этот год?' },
  { kind: 'deed', title: 'То же место', text: 'Сделайте фото там, где вы были вместе год назад.' },
] };

const md = (d: Date) => `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// Какое событие идёт сейчас. key уникален для года, чтобы ответы прошлого года не мешали.
export function activeEvent(now: Date, startDate: string | null): { ev: SeasonEvent; key: string; endsIn: number } | null {
  if (startDate) {
    const st = new Date(startDate);
    const days = (now.getTime() - st.getTime()) / 86400000;
    const ann = new Date(now.getFullYear(), st.getMonth(), st.getDate());
    const diff = (now.getTime() - ann.getTime()) / 86400000;
    if (days > 300 && diff >= -3 && diff <= 4) return { ev: ANNIV, key: 'anniv' + now.getFullYear(), endsIn: Math.ceil(4 - diff) };
  }
  const m = md(now);
  for (const ev of EVENTS) {
    const wrap = ev.from > ev.to;
    const inside = wrap ? (m >= ev.from || m <= ev.to) : (m >= ev.from && m <= ev.to);
    if (!inside) continue;
    const yr = wrap && m <= ev.to ? now.getFullYear() - 1 : now.getFullYear();
    const [tm, td] = ev.to.split('-').map(Number);
    const end = new Date(wrap && m >= ev.from ? now.getFullYear() + 1 : now.getFullYear(), tm - 1, td, 23, 59);
    return { ev, key: ev.id + yr, endsIn: Math.max(1, Math.ceil((end.getTime() - now.getTime()) / 86400000)) };
  }
  return null;
}
export const eventNodeIds = (key: string, ev: SeasonEvent) => ev.nodes.map((_, i) => `ev-${key}-${i}`);

// Любой кружок по id: путь или событие.
export function nodeOf(id: string): RoadNode | undefined {
  if (NODE_BY_ID[id]) return NODE_BY_ID[id];
  const m = /^ev-([a-z]+)(\d{4})-(\d)$/.exec(id); if (!m) return undefined;
  const ev = m[1] === 'anniv' ? ANNIV : EVENTS.find(e => e.id === m[1]);
  const n = ev?.nodes[Number(m[3])]; if (!n) return undefined;
  return { ...n, id };
}
export function eventOfNode(id: string): SeasonEvent | undefined {
  const m = /^ev-([a-z]+)\d{4}-\d$/.exec(id); if (!m) return undefined;
  return m[1] === 'anniv' ? ANNIV : EVENTS.find(e => e.id === m[1]);
}

// ---------- Секретные миссии ----------
export const MISSIONS: string[] = [
  'Спрячь записку с комплиментом там, где партнёр найдёт её позже.',
  'Купи любимую сладость партнёра без всякого повода.',
  'Собери плейлист из 5 песен про вас и отправь его.',
  'Тихо сделай за партнёра его нелюбимое домашнее дело и ничего не говори.',
  'Устрой маленький сюрприз к приходу партнёра домой.',
  'Отправь голосовое о том, что ты в партнёре ценишь.',
  'Напиши 3 причины, почему тебе повезло, и оставь на видном месте.',
  'Приготовь или закажи любимую еду партнёра.',
  'Сделай партнёру комплимент при друзьях или родных.',
  'Найди ваше старое фото и сделай из него открытку.',
  'Тайно спланируй мини-свидание на выходные.',
  'Незаметно узнай, чего партнёру сейчас не хватает, и дай это.',
  'Напиши тёплое сообщение до того, как партнёр проснётся.',
  'Сделай массаж плеч без просьбы.',
  'Подложи маленький подарок в сумку или карман куртки.',
  'Удиви партнёра завтраком.',
  'Встреть партнёра после работы без предупреждения.',
  'Напомни партнёру шутку или фразу из вашей первой переписки.',
  'Выучи кусочек любимой песни партнёра и напой.',
  'Сделай то, о чём партнёр давно просил(а).',
];
export const weekKeyOf = (d: Date) => { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const hash = (str: string) => { let h = 7; for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
export const missionFor = (week: string, uid: string, code: string) => hash(week + uid + code) % MISSIONS.length;
export const pickBy = <T,>(arr: T[], seed: string, n: number) => [...arr].sort((a, b) => hash(seed + JSON.stringify(a)) - hash(seed + JSON.stringify(b))).slice(0, n);

// ---------- Челленджи на 7 дней ----------
export const CHALLENGES = [
  { title: 'Комплимент в день', text: 'Каждый день один искренний комплимент партнёру.', icon: '💬' },
  { title: 'Фото дня', text: 'Каждый день отправляй партнёру одно фото своего дня.', icon: '📸' },
  { title: 'Голос перед сном', text: 'Каждый вечер короткое голосовое: как прошёл день.', icon: '🎙️' },
  { title: 'Спасибо за мелочь', text: 'Каждый день благодари партнёра за какую-то мелочь.', icon: '🙏' },
  { title: 'Объятия 20 секунд', text: 'Каждый день одно долгое объятие.', icon: '🤗' },
  { title: 'Без телефона за едой', text: 'Хотя бы один приём пищи в день без телефонов.', icon: '📵' },
  { title: 'Вопрос за ужином', text: 'Каждый день задай партнёру один новый вопрос о нём.', icon: '❓' },
];
