export const planetLabels: Record<string, string> = {
  hexia: "Хэся",
  taffe: "Тафис",
  norvanya: "Норвания",
  pashah: "Пашах",
  npc: "Жители",
};

export const planetColors: Record<string, string> = {
  hexia: "violet",
  taffe: "sky",
  norvanya: "teal",
  pashah: "amber",
  npc: "slate",
};

export function planetLabel(p: string) {
  return planetLabels[p] || p || "Неизвестно";
}

export const articleCategories = ["Все", "Новости", "Полезное", "Информация", "Обновления"];

export function categoryColor(cat: string) {
  switch (cat) {
    case "Новости":
      return "sky";
    case "Полезное":
      return "mint";
    case "Информация":
      return "violet";
    case "Обновления":
      return "amber";
    default:
      return "slate";
  }
}
