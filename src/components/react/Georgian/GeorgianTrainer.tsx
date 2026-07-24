import { Button } from "@heroui/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { FONT_VARIANTS } from "./fonts";
import { VOWELS, type Vowel } from "./vowels";

const NEXT_DELAY_MS = 800;

const shuffle = <T,>(items: readonly T[]): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

export default function GeorgianTrainer() {
  const [current, setCurrent] = useState(0);
  const [fontIndex, setFontIndex] = useState(0);
  const [options, setOptions] = useState<Vowel[]>([...VOWELS]);
  const [wrong, setWrong] = useState<Set<string>>(new Set());
  const [solved, setSolved] = useState(false);
  const nextTimerRef = useRef<number | null>(null);

  const dealCard = useCallback((previousIndex: number | null) => {
    let next = Math.floor(Math.random() * VOWELS.length);
    while (next === previousIndex) next = Math.floor(Math.random() * VOWELS.length);
    setCurrent(next);
    setFontIndex((prev) => {
      let nextFont = Math.floor(Math.random() * FONT_VARIANTS.length);
      while (nextFont === prev) nextFont = Math.floor(Math.random() * FONT_VARIANTS.length);
      return nextFont;
    });
    setOptions(shuffle(VOWELS));
    setWrong(new Set());
    setSolved(false);
  }, []);

  // randomize only after hydration so the SSR output stays deterministic
  useEffect(() => {
    dealCard(null);
  }, [dealCard]);

  useEffect(() => {
    return () => {
      if (nextTimerRef.current !== null) window.clearTimeout(nextTimerRef.current);
    };
  }, []);

  const card = VOWELS[current];

  const answer = useCallback(
    (ru: string) => {
      if (solved || wrong.has(ru)) return;
      if (ru !== card.ru) {
        setWrong((prev) => new Set(prev).add(ru));
        return;
      }
      setSolved(true);
      nextTimerRef.current = window.setTimeout(() => {
        nextTimerRef.current = null;
        dealCard(current);
      }, NEXT_DELAY_MS);
    },
    [solved, wrong, card.ru, current, dealCard],
  );

  return (
    <section className="flex flex-col items-center gap-8 w-full">
      <div className="flex justify-center items-center bg-background-secondary border border-border rounded-3xl w-48 h-48">
        <span className="text-8xl" style={FONT_VARIANTS[fontIndex]}>
          {card.ka}
        </span>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {options.map(({ ru }) => {
          const isCorrect = solved && ru === card.ru;
          const isWrong = wrong.has(ru);
          return (
            <Button
              key={ru}
              onPress={() => answer(ru)}
              size="lg"
              variant="outline"
              className={`min-w-16 ${
                isCorrect
                  ? "bg-green-500 text-white border-green-500"
                  : isWrong
                    ? "bg-red-500 text-white border-red-500"
                    : ""
              }`}
            >
              {ru}
            </Button>
          );
        })}
      </div>
    </section>
  );
}
