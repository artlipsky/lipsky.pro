export interface Vowel {
  ka: string;
  ru: string;
}

export const VOWELS: readonly Vowel[] = [
  { ka: "ა", ru: "а" },
  { ka: "ე", ru: "э" },
  { ka: "ი", ru: "и" },
  { ka: "ო", ru: "о" },
  { ka: "უ", ru: "у" },
] as const;
