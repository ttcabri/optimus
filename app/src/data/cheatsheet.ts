// «Шпаргалка для подарков»: размеры, замеры и вкусы. Видит только партнёр. Искры за заполнение.
export type Field = { key: string; label: string; hint?: string; ph?: string; options?: string[]; num?: boolean; unit?: string };
export type Section = { id: string; title: string; icon: string; color: string; fields: Field[] };

export const FIELD_SPARKS = 5;
export const SECTION_SPARKS = 50;

export const SHEET: Section[] = [
  { id: 'clothes', title: 'Размеры одежды', icon: 'gift', color: '#007AFF', fields: [
    { key: 'top', label: 'Верх: футболки, свитеры', options: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'] },
    { key: 'bottom', label: 'Низ: брюки, юбки', ph: 'Например, M или 38' },
    { key: 'jeans', label: 'Джинсы', hint: 'Обхват талии и длина в дюймах, как на бирке', ph: '30/32' },
    { key: 'shoes', label: 'Обувь, европейский размер', num: true, ph: '42' },
    { key: 'underwear', label: 'Бельё', hint: 'Размер как на бирке любимого белья', ph: 'Например, 75B или M' },
    { key: 'head', label: 'Обхват головы для шапки', hint: 'Сантиметр по лбу над бровями', num: true, unit: 'см' },
  ]},
  { id: 'body', title: 'Замеры тела', icon: 'list', color: '#AF52DE', fields: [
    { key: 'height', label: 'Рост', num: true, unit: 'см' },
    { key: 'chest', label: 'Обхват груди', hint: 'По самой выступающей части, сантиметр не затягивать', num: true, unit: 'см' },
    { key: 'waist', label: 'Обхват талии', hint: 'По самой узкой части, не затягивая', num: true, unit: 'см' },
    { key: 'hips', label: 'Обхват бёдер', hint: 'По самой широкой части', num: true, unit: 'см' },
    { key: 'sleeve', label: 'Длина рукава', hint: 'От плеча до запястья, рука чуть согнута', num: true, unit: 'см' },
    { key: 'neck', label: 'Обхват шеи', hint: 'Нужен для рубашки. Палец под сантиметр', num: true, unit: 'см' },
    { key: 'foot', label: 'Длина стопы', hint: 'Встань на лист, отметь пятку и самый длинный палец', num: true, unit: 'см' },
  ]},
  { id: 'jewelry', title: 'Украшения', icon: 'star', color: '#FF9500', fields: [
    { key: 'ring', label: 'Размер кольца', hint: 'Нитка вокруг пальца, её длину раздели на 3,14: это диаметр в мм. Или размер с любимого кольца', ph: '17 или 17 мм' },
    { key: 'wrist', label: 'Обхват запястья для браслета', num: true, unit: 'см' },
    { key: 'chain', label: 'Длина цепочки', hint: 'Обычно 40–50 см', num: true, unit: 'см' },
    { key: 'metal', label: 'Металл', options: ['Золото', 'Белое золото', 'Серебро', 'Не ношу', 'Всё равно'] },
  ]},
  { id: 'tastes', title: 'Вкусы', icon: 'heart', color: '#FF2D55', fields: [
    { key: 'colors', label: 'Любимые цвета', ph: 'Бежевый, тёмно-синий' },
    { key: 'flowers', label: 'Любимые цветы', ph: 'Пионы, тюльпаны' },
    { key: 'scents', label: 'Ароматы и духи', ph: 'Свежие, ваниль, любимые духи' },
    { key: 'sweets', label: 'Сладости и вкусняшки', ph: 'Тёмный шоколад, фисташки' },
    { key: 'brands', label: 'Любимые магазины и бренды' },
    { key: 'style', label: 'Мой стиль', options: ['Спорт', 'Классика', 'Кэжуал', 'Уличный', 'Романтичный', 'Минимализм'] },
  ]},
  { id: 'nope', title: 'Не дарить', icon: 'x', color: '#8E8E93', fields: [
    { key: 'allergy', label: 'Аллергии и что нельзя', ph: 'Орехи, шерсть, лилии' },
    { key: 'dislike', label: 'Не люблю', ph: 'Мягкие игрушки, розовый' },
    { key: 'have', label: 'Уже есть, второй не нужен' },
    { key: 'never', label: 'Лучше никогда не дарить' },
  ]},
];
export const SHEET_KEYS = new Set(SHEET.flatMap(s => s.fields.map(f => f.key)));
export const sectionOf = (key: string) => SHEET.find(s => s.fields.some(f => f.key === key));
