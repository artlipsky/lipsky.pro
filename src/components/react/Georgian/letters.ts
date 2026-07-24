export interface Letter {
  ka: string;
  ru: string;
}

export interface Level {
  id: string;
  label: string;
  letters: readonly Letter[];
}

const VOWELS: readonly Letter[] = [
  { ka: "ა", ru: "а" },
  { ka: "ე", ru: "э" },
  { ka: "ი", ru: "и" },
  { ka: "ო", ru: "о" },
  { ka: "უ", ru: "у" },
];

const CONSONANTS: readonly Letter[] = [
  { ka: "მ", ru: "м" },
  { ka: "ნ", ru: "н" },
  { ka: "რ", ru: "р" },
  { ka: "ს", ru: "с" },
  { ka: "ლ", ru: "л" },
  { ka: "ვ", ru: "в" },
  { ka: "ბ", ru: "б" },
  { ka: "დ", ru: "д" },
  { ka: "გ", ru: "г" },
];

export const LEVELS: readonly Level[] = [
  { id: "vowels", label: "Level 1 — Vowels", letters: VOWELS },
  { id: "consonants", label: "Level 2 — Top consonants", letters: CONSONANTS },
  { id: "mixed", label: "Level 3 — Vowels + consonants", letters: [...VOWELS, ...CONSONANTS] },
] as const;
