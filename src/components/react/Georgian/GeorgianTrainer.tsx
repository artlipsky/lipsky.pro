import { Button, ListBox, ListBoxItem, Select } from "@heroui/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { FONT_VARIANTS } from "./fonts";
import { LEVELS, type Letter } from "./letters";

const NEXT_DELAY_MS = 800;
const MAX_OPTIONS = 5;

const shuffle = <T,>(items: readonly T[]): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const randomIndexExcept = (count: number, except: number | null) => {
  let index = Math.floor(Math.random() * count);
  while (count > 1 && index === except) index = Math.floor(Math.random() * count);
  return index;
};

export default function GeorgianTrainer() {
  const [levelId, setLevelId] = useState(LEVELS[0].id);
  const [current, setCurrent] = useState(0);
  const [fontIndex, setFontIndex] = useState(0);
  const [options, setOptions] = useState<Letter[]>([...LEVELS[0].letters]);
  const [wrong, setWrong] = useState<Set<string>>(new Set());
  const [solved, setSolved] = useState(false);
  const nextTimerRef = useRef<number | null>(null);

  const level = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];

  const dealCard = useCallback((previousIndex: number | null, letters: readonly Letter[]) => {
    const next = randomIndexExcept(letters.length, previousIndex);
    setCurrent(next);
    setFontIndex((prev) => randomIndexExcept(FONT_VARIANTS.length, prev));
    // letters sharing the base Russian sound (тʰ/тʼ pairs) always make the cut,
    // otherwise the paired-stops cards would be answerable without knowing the pair
    const correct = letters[next];
    const rest = letters.filter((_, i) => i !== next);
    const paired = rest.filter((l) => l.ru[0] === correct.ru[0]);
    const others = shuffle(rest.filter((l) => l.ru[0] !== correct.ru[0]));
    const distractors = [...paired, ...others].slice(0, MAX_OPTIONS - 1);
    setOptions(shuffle([correct, ...distractors]));
    setWrong(new Set());
    setSolved(false);
  }, []);

  const clearNextTimer = useCallback(() => {
    if (nextTimerRef.current !== null) {
      window.clearTimeout(nextTimerRef.current);
      nextTimerRef.current = null;
    }
  }, []);

  // randomize only after hydration so the SSR output stays deterministic
  useEffect(() => {
    dealCard(null, LEVELS[0].letters);
  }, [dealCard]);

  useEffect(() => clearNextTimer, [clearNextTimer]);

  const changeLevel = useCallback(
    (id: string) => {
      const nextLevel = LEVELS.find((l) => l.id === id);
      if (!nextLevel || nextLevel.id === levelId) return;
      clearNextTimer();
      setLevelId(id);
      dealCard(null, nextLevel.letters);
    },
    [levelId, clearNextTimer, dealCard],
  );

  const card = level.letters[current];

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
        dealCard(current, level.letters);
      }, NEXT_DELAY_MS);
    },
    [solved, wrong, card.ru, current, level.letters, dealCard],
  );

  return (
    <section className="flex flex-col items-center gap-8 w-full">
      <Select
        aria-label="Level"
        value={levelId}
        onChange={(key) => changeLevel(String(key))}
        className="w-64"
      >
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {LEVELS.map(({ id, label }) => (
              <ListBoxItem key={id} id={id}>
                {label}
              </ListBoxItem>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
      <div className="flex justify-center items-center bg-background-secondary border border-border rounded-3xl w-48 h-48">
        <span className="text-8xl" style={FONT_VARIANTS[fontIndex]}>
          {card.ka}
        </span>
      </div>
      <div className="flex flex-wrap justify-center gap-3 max-w-md">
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
