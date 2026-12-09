// Подбор сценария по описанию ситуации. Ключевые слова нужны для демо-режима и как запас, если модель недоступна.
const WORDS: Record<string, string[]> = {
  "rent-deposit": ["залог", "квартир", "аренд", "хозяй", "жиль", "съём", "съем", "кепіл", "пәтер", "жалға", "deposit", "landlord", "flat", "apartment", "rent"],
  "consumer-refund": ["возврат", "вернуть деньги", "товар", "магазин", "продав", "купил", "заказ", "акци", "сатушы", "тауар", "дүкен", "refund", "seller", "bought", "shop", "item"],
  "unpaid-internship": ["стаж", "практик", "оплат", "зарплат", "работа", "работа", "руковод", "начальник", "тағылым", "жұмыс", "еңбекақы", "intern", "unpaid", "salary", "boss", "manager"],
};

export function keywordMatch(text: string): string | null {
  const t = text.toLowerCase();
  let best: string | null = null;
  let top = 0;
  for (const [id, ws] of Object.entries(WORDS)) {
    const n = ws.filter((w) => t.includes(w)).length;
    if (n > top) [best, top] = [id, n];
  }
  return best;
}
