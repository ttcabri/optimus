import { EXTRA } from './catalog';
import { DETAILS } from './details';
import { DETAILS2 } from './details2';
import { DETAILS3 } from './details3';
export type CatId = 'dates' | 'home' | 'trips' | 'distance' | 'challenge' | 'people' | 'season' | 'adult' | 'secret'
  | 'food' | 'adventure' | 'skills' | 'care' | 'talks' | 'milestones' | 'holidays' | 'country' | 'dreams';

export const CATS: { id: CatId; name: string; color: string }[] = [
  { id: 'dates', name: 'Свидания', color: '#FF2D55' },
  { id: 'home', name: 'Дом и уют', color: '#AF52DE' },
  { id: 'trips', name: 'Вылазки', color: '#FF9500' },
  { id: 'distance', name: 'На расстоянии', color: '#32ADE6' },
  { id: 'challenge', name: 'Вызовы', color: '#34C759' },
  { id: 'people', name: 'Люди', color: '#007AFF' },
  { id: 'season', name: 'Сезонные', color: '#FF6B00' },
  { id: 'food', name: 'Кухни мира', color: '#E8590C' },
  { id: 'adventure', name: 'Приключения', color: '#2F9E44' },
  { id: 'skills', name: 'Навыки', color: '#5856D6' },
  { id: 'care', name: 'Забота', color: '#FF6482' },
  { id: 'talks', name: 'Разговоры', color: '#0A84FF' },
  { id: 'milestones', name: 'Вехи', color: '#B8860B' },
  { id: 'holidays', name: 'Праздники', color: '#D63384' },
  { id: 'country', name: 'Своя страна', color: '#0CA678' },
  { id: 'dreams', name: 'Мечты', color: '#7048E8' },
  { id: 'adult', name: '18+', color: '#1C1C1E' },
  { id: 'secret', name: 'Секретные', color: '#FFB800' },
];

export type Tier = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
export const TIERS: Record<Tier, { name: string; xp: number; sparks: number; color: string }> = {
  common: { name: 'Обычная', xp: 20, sparks: 10, color: '#8E8E93' },
  rare: { name: 'Редкая', xp: 50, sparks: 25, color: '#007AFF' },
  epic: { name: 'Эпическая', xp: 120, sparks: 60, color: '#AF52DE' },
  legendary: { name: 'Легендарная', xp: 400, sparks: 200, color: '#FF9500' },
  mythic: { name: 'Мифическая', xp: 1000, sparks: 500, color: '#FF2D55' },
};
// Три способа провести. Награда одинаковая, бюджет на неё не влияет.
export type Variants = [cheap: string, normal: string, big: string];

export type Achievement = {
  id: string;
  tier: Tier;
  tips?: string;
  variants?: Variants;
  steps?: string[];     // как пройти: 3 шага, свои у каждой ачивки
  challenge?: string;   // мини-вызов внутри, +15
  cat: CatId;
  name: string;
  desc: string;
  icon: string;
  xp: number;
  sparks: number;
  search?: string; // what kind of place to look for
  bonuses: string[];
  auto?: 'days100' | 'days182' | 'streak10';
};

type Row = [string, CatId, string, string, string, number, string | null, string[]?, Achievement['auto']?];

// id, cat, name, desc, icon, xp, search
const rows: Row[] = [
  ['kino', 'dates', 'Первый сеанс', 'Сходите вместе в кино. Фильм выбирает тот, кто реже выбирает.', 'film', 50, 'Кинотеатр'],
  ['popcorn', 'dates', 'Попкорн-марафон', 'Два фильма подряд в один вечер. Можно в кино, можно дома.', 'film', 50, 'Кинотеатр'],
  ['ice', 'dates', 'На льду', 'Сходите на каток и продержитесь на льду хотя бы час.', 'snow', 80, 'Каток'],
  ['bowling', 'dates', 'Страйк!', 'Сыграйте минимум две партии в боулинг. Проигравший выполняет желание.', 'bowling', 60, 'Боулинг'],
  ['escape', 'dates', 'Побег', 'Пройдите квест-рум вдвоём и выберитесь до конца таймера.', 'key', 80, 'Квест-рум'],
  ['loud', 'dates', 'Громко', 'Сходите на живой концерт.', 'music', 80, 'Концерт'],
  ['picnic', 'dates', 'Пикник', 'Соберите корзинку и устройте пикник на природе.', 'sun', 40, 'Парк'],
  ['candles', 'dates', 'Свечи', 'Ужин при свечах. Дома или в ресторане.', 'candle', 60, 'Ресторан'],
  ['coffee', 'dates', 'Кофе-тур', 'Три разных кафе за один день. Оцените каждое.', 'coffee', 50, 'Кафе'],
  ['karaoke', 'dates', 'Звёзды караоке', 'Спойте дуэтом хотя бы одну песню.', 'mic', 60, 'Караоке'],

  ['chef', 'home', 'Шеф-пара', 'Приготовьте вместе блюдо, которое ни один из вас раньше не готовил.', 'pan', 40, null],
  ['childhood', 'home', 'Вкус детства', 'Приготовьте блюдо из детства одного из вас.', 'pan', 40, null],
  ['fear', 'home', 'Ночь страха', 'Три ужастика за один вечер. Кто первый уснул, тот проиграл.', 'ghost', 50, null],
  ['fort', 'home', 'Крепость', 'Постройте форт из подушек и одеял и проведите в нём вечер.', 'home', 30, null],
  ['pyjama', 'home', 'Пижамный день', 'Целый день дома в пижамах. Никаких дел.', 'home', 30, null],
  ['puzzle', 'home', '1000 деталей', 'Соберите пазл вместе. Можно за несколько вечеров.', 'puzzle', 60, null],
  ['boardgame', 'home', 'Настолка', 'Сыграйте в настольную игру. Победитель выбирает ужин.', 'dice', 30, null],

  ['city', 'trips', 'Чужой город', 'Съездите на день в город, где вы оба ещё не были.', 'city', 100, 'Достопримечательности'],
  ['winter-sea', 'trips', 'Море зимой', 'Доберитесь до моря в холодный сезон и прогуляйтесь по пляжу.', 'wave', 100, 'Пляж'],
  ['sunrise', 'trips', 'Рассвет вместе', 'Встретьте рассвет вместе. Не спать или проснуться рано, решать вам.', 'sun', 80, 'Смотровая площадка'],
  ['sunset', 'trips', 'Закат на берегу', 'Посмотрите закат у воды.', 'wave', 60, 'Набережная'],
  ['bike', 'trips', 'Велодень', 'Проедьте вместе на велосипедах хотя бы 20 км.', 'bike', 80, 'Прокат велосипедов'],
  ['amsterdam', 'trips', 'Столица за день', 'Проведите целый день в столице своей страны по своему маршруту.', 'city', 80, 'Что посмотреть в столице'],
  ['museum', 'trips', 'Музейная ночь', 'Сходите в музей. Каждый выбирает по одному любимому экспонату.', 'museum', 60, 'Музей'],
  ['passport', 'trips', 'Паспорт', 'Первая поездка вместе за границу.', 'plane', 200, null],

  ['online-movie', 'distance', 'Онлайн-сеанс', 'Посмотрите фильм синхронно по видеосвязи.', 'film', 30, null],
  ['voice', 'distance', 'Голос на ночь', 'Запишите друг другу голосовые перед сном.', 'mic', 20, null],
  ['postman', 'distance', 'Почтальон', 'Отправьте партнёру посылку или открытку по почте.', 'mail', 50, null],
  ['coop', 'distance', 'Кооп', 'Пройдите онлайн-игру вдвоём или сыграйте хотя бы час.', 'game', 30, null],
  ['playlist', 'distance', 'Плейлист пары', 'Соберите общий плейлист минимум из 20 песен.', 'music', 30, null],
  ['till-morning', 'distance', 'До утра', 'Проговорите по телефону до рассвета.', 'phone', 40, null],

  ['offline', 'challenge', 'Офлайн', 'Целые сутки вместе без телефонов.', 'phone-off', 100, null],
  ['spontaneous', 'challenge', 'Спонтан', 'Поездка, которую вы решили сделать меньше чем за час до выезда.', 'bolt', 80, null],
  ['hobby', 'challenge', 'Новичок', 'Попробуйте вместе новое хобби: мастер-класс, танцы, керамика.', 'star', 60, 'Мастер-класс'],
  ['dance', 'challenge', 'Танцпол', 'Станцуйте вместе. Хоть дома под любимую песню.', 'music', 40, null],
  ['surprise', 'challenge', 'Без повода', 'Сделайте партнёру сюрприз просто так.', 'gift', 40, null],
  ['yes-day', 'challenge', 'День «да»', 'Весь день соглашайтесь на предложения друг друга.', 'check', 60, null],

  ['my-friends', 'people', 'Мои друзья', 'Познакомь партнёра со своими друзьями.', 'users', 60, null],
  ['her-friends', 'people', 'Её друзья', 'Познакомьтесь с друзьями второго партнёра.', 'users', 60, null],
  ['family-call', 'people', 'Семья по видеосвязи', 'Поздоровайтесь с семьёй партнёра по видеосвязи.', 'phone', 80, null],

  ['xmas-market', 'season', 'Рождественский рынок', 'Сходите на рождественский рынок и попробуйте что-то новое.', 'tree', 60, 'Рождественский рынок'],
  ['first-snow', 'season', 'Первый снег', 'Сделайте фото вдвоём под первым снегом.', 'snow', 40, null],
  ['new-year', 'season', 'Новый год вместе', 'Встретьте Новый год вдвоём.', 'star', 100, null],
  ['halloween', 'season', 'Хэллоуин в костюмах', 'Наденьте парные костюмы на Хэллоуин.', 'ghost', 60, null],
  ['tulips', 'season', 'Цветочные поля', 'Сфотографируйтесь среди цветущего поля в сезон цветения.', 'flower', 60, 'Цветочные поля'],
  ['koningsdag', 'season', 'Национальный праздник', 'Отпразднуйте главный праздник вашей страны так, как его празднуют местные.', 'crown', 60, null],

  ['hotel', 'adult', 'Номер с видом', 'Проведите ночь в отеле.', 'bed', 100, 'Отель'],
  ['new-place', 'adult', 'Не дома', 'Новое место. Подробности знаете только вы.', 'flame', 80, null],
  ['secret-date', 'adult', 'Тайное свидание', 'Один готовит вечер-сюрприз, второй узнаёт всё на месте.', 'flame', 80, null],
  ['her-fantasy', 'adult', 'Её фантазия', 'Исполните фантазию партнёрши.', 'flame', 80, null],
  ['his-fantasy', 'adult', 'Его фантазия', 'Исполните фантазию партнёра.', 'flame', 80, null],

  ['d100', 'secret', '100 дней', 'Вы вместе 100 дней.', 'heart', 150, null, [], 'days100'],
  ['d182', 'secret', 'Полгода', 'Вы вместе полгода.', 'heart', 250, null, [], 'days182'],
  ['peace', 'secret', 'Мир', 'Первая ссора и примирение.', 'peace', 100, null, []],
  ['iron', 'secret', 'Железные', '10 недель подряд хотя бы с одним свиданием.', 'flame', 200, null, [], 'streak10'],
  ['km', 'secret', '1000 км', 'Вместе наездили друг к другу тысячу километров.', 'car', 150, null, []],
  ['three-words', 'secret', 'Три слова', 'Первое «люблю».', 'heart', 150, null, []],
];

const defaultBonuses = (cat: CatId): string[] => {
  void cat; return [];
};

const tierOfXp = (xp: number): Tier => (xp <= 40 ? 'common' : xp <= 80 ? 'rare' : xp <= 150 ? 'epic' : 'legendary');

const base: Achievement[] = rows.map(([id, cat, name, desc, icon, xp, search, bonuses, auto]) => {
  const tier = tierOfXp(xp);
  return { id, tier, cat, name, desc, icon, xp: TIERS[tier].xp, sparks: TIERS[tier].sparks, search: search ?? undefined, bonuses: bonuses ?? defaultBonuses(cat), auto };
});

const T: Record<string, Tier> = { О: 'common', Р: 'rare', Э: 'epic', Л: 'legendary', М: 'mythic' };
// Строка каталога: id|cat|tier|icon|name|task|tip|дёшево;нормально;с размахом|что искать на карте
export function parseCatalog(text: string): Achievement[] {
  return text.trim().split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => {
    // Новый формат (10 полей): id|cat|tier|icon|name|desc|tip|шаг1;шаг2;шаг3|search|мини-вызов
    const f = l.split('|').map(x => x.trim());
    const [id, cat, t, icon, name, desc, tips, vars, search] = f;
    const isNew = f.length >= 10;
    const tier = T[t] ?? 'common';
    const v = vars ? vars.split(';').map(x => x.trim()) : [];
    return {
      id, tier, cat: cat as CatId, name, desc, icon, tips: tips || undefined,
      variants: !isNew && v.length === 3 ? (v as Variants) : undefined,
      steps: isNew && v.length ? v : undefined,
      challenge: isNew && f[9] ? f[9] : undefined,
      xp: TIERS[tier].xp, sparks: TIERS[tier].sparks, search: search || undefined,
      bonuses: defaultBonuses(cat as CatId),
    };
  });
}

const seen = new Set(base.map(a => a.id));
const ALL: Achievement[] = [...base, ...EXTRA.flatMap(parseCatalog).filter(a => !seen.has(a.id) && (seen.add(a.id), true))];

// Подмешиваем шаги и советы из DETAILS.
for (const line of [DETAILS, DETAILS2, DETAILS3].map(x => x.trim()).join('\n').split('\n')) {
  const [id, tips, steps] = line.split('|').map(x => x.trim());
  const a = ALL.find(x => x.id === id);
  if (a) { if (tips) a.tips = tips; if (steps) a.steps = steps.split(';').map(x => x.trim()); }
}
export const ACHIEVEMENTS: Achievement[] = ALL;
const BY_ID: Record<string, Achievement> = Object.fromEntries(ACHIEVEMENTS.map(a => [a.id, a]));
// Задание могли убрать из каталога, а в сохранённых данных пары оно осталось. Чтобы ничего не падало, отдаём заглушку.
const placeholder = (id: string): Achievement => ({ id, tier: 'common', cat: 'secret', name: id === 'free' ? 'Свидание' : 'Старый момент', desc: id === 'free' ? 'Просто были вместе.' : 'Этого момента больше нет в каталоге.', icon: 'star', xp: 20, sparks: 10, bonuses: [] });
export const ACH_BY_ID: Record<string, Achievement> = new Proxy(BY_ID, { get: (t, k: string) => t[k] ?? (typeof k === 'string' ? placeholder(k) : undefined) });
export const achExists = (id: string) => id in BY_ID;
export const catColor = (c: CatId) => CATS.find(x => x.id === c)!.color;
