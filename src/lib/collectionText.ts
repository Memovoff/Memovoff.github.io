import type { Collection } from "./types";

/** Curated descriptions shown on collection hub and collection pages. */
export const collectionDescriptions: Record<string, string> = {
  furniture:
    "Полный каталог мебели Petit Planet: наборы, цвета, материалы и способы получения. Отмечайте собранные предметы и следите за прогрессом коллекции.",
  outfits:
    "Вся одежда Petit Planet с деталями: набор, цвет, материал, стиль и источник получения. Собирайте гардероб и отслеживайте, что уже есть в Универсопедии.",
  crops:
    "Все посевы и урожай игры: области выращивания, сроки созревания и количество урожаев. Планируйте ферму и отмечайте собранные культуры.",
  flowers:
    "Каталог цветов Petit Planet: качество, область, время созревания и способ получения. Следите, какие цветы уже удалось вырастить.",
  fish:
    "Все водные существа и рыба: места обитания, области, время и погода для ловли. Отмечайте пойманных существ и завершайте коллекцию.",
  insects:
    "Наземные существа и насекомые Petit Planet: где искать, в какое время и при какой погоде. Удобный трекер для коллекционеров.",
  "shore-dwellers":
    "Прибрежные обитатели: места встречи, области, время и погода. Каталог с отметками уже найденных существ.",
  recipes:
    "Все рецепты Petit Planet: посуда, тип блюда, качество и необходимые ингредиенты. Находите, что и как приготовить, и отмечайте изученные рецепты.",
};

export function collectionDescription(c: Collection) {
  return collectionDescriptions[c.slug] || c.description || "";
}

export function collectionItemName(item: { cells: string[] }) {
  return /^\d{3}$/.test(item.cells[0] || "") ? item.cells[1] || "" : item.cells[0] || "";
}

export function collectionItemNumber(item: { cells: string[] }) {
  return /^\d{3}$/.test(item.cells[0] || "") ? item.cells[0] : "";
}

export const collectionSteps: Record<string, string[]> = {
  furniture: ["Набор", "Цвет", "Материал", "Как получить"],
  outfits: ["Набор", "Цвет", "Материал", "Стиль", "Как получить"],
  crops: ["Область", "Срок созревания", "Кол-во урожаев"],
  flowers: ["Качество", "Область", "Созревание", "Как получить"],
  fish: ["Место", "Область", "Время", "Погода"],
  insects: ["Место", "Область", "Время", "Погода"],
  "shore-dwellers": ["Место", "Область", "Время", "Погода"],
};
