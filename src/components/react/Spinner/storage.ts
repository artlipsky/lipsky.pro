export interface Champion {
  name: string;
  at: number | null;
}

const CHAMPIONS_KEY = "spinner-champions";
const NAMES_KEY = "spinner-names";

export const loadNamesText = (): string | null => {
  try {
    return localStorage.getItem(NAMES_KEY);
  } catch {
    return null;
  }
};

export const saveNamesText = (text: string) => {
  try {
    localStorage.setItem(NAMES_KEY, text);
  } catch {
    // storage unavailable — keep in-memory list only
  }
};

export const loadChampions = (): Champion[] => {
  try {
    const raw = localStorage.getItem(CHAMPIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry): Champion | null =>
        typeof entry === "string"
          ? { name: entry, at: null }
          : entry && typeof entry.name === "string"
            ? { name: entry.name, at: typeof entry.at === "number" ? entry.at : null }
            : null,
      )
      .filter((entry): entry is Champion => entry !== null);
  } catch {
    return [];
  }
};

export const saveChampions = (champions: Champion[]) => {
  try {
    localStorage.setItem(CHAMPIONS_KEY, JSON.stringify(champions));
  } catch {
    // storage unavailable — keep in-memory list only
  }
};
