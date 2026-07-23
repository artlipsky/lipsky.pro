import { Button } from "@heroui/react";
import { useCallback, useEffect, useRef, useState } from "react";
import ChampionsList from "./ChampionsList";
import { DEFAULT_TEXT } from "./names";
import { removeNameLine, toNames } from "./nameLines";
import NamesEditor from "./NamesEditor";
import { loadChampions, loadNamesText, saveChampions, saveNamesText, type Champion } from "./storage";
import Wheel from "./Wheel";

const SPIN_DURATION_MS = 5000;
const MIN_EXTRA_TURNS = 5;
const FADE_HOLD_MS = 500;
const WINNER_HOLD_MS = 1500;
const MAX_CHAMPIONS = 50;

export default function SpinnerStage() {
  const [text, setText] = useState(DEFAULT_TEXT);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [removingIndex, setRemovingIndex] = useState<number | null>(null);
  const [champions, setChampions] = useState<Champion[]>([]);
  const spinTimerRef = useRef<number | null>(null);
  const removeTimerRef = useRef<number | null>(null);

  const names = toNames(text);

  useEffect(() => {
    setChampions(loadChampions());
    const savedNames = loadNamesText();
    if (savedNames !== null) setText(savedNames);
  }, []);

  // skip the first run so the pre-hydration defaults never overwrite saved data
  const namesHydratedRef = useRef(false);
  useEffect(() => {
    if (!namesHydratedRef.current) {
      namesHydratedRef.current = true;
      return;
    }
    saveNamesText(text);
  }, [text]);

  const championsHydratedRef = useRef(false);
  useEffect(() => {
    if (!championsHydratedRef.current) {
      championsHydratedRef.current = true;
      return;
    }
    saveChampions(champions);
  }, [champions]);

  const resetNames = useCallback(() => setText(DEFAULT_TEXT), []);
  const resetChampions = useCallback(() => setChampions([]), []);

  const recordWin = useCallback((winner: string) => {
    setChampions((prev) => [{ name: winner, at: Date.now() }, ...prev].slice(0, MAX_CHAMPIONS));
  }, []);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) window.clearTimeout(spinTimerRef.current);
      if (removeTimerRef.current !== null) window.clearTimeout(removeTimerRef.current);
    };
  }, []);

  const busy = spinning || removingIndex !== null;

  const spin = useCallback(() => {
    if (busy || names.length === 0) return;

    const segCount = names.length;
    const segAngle = 360 / segCount;
    const targetIndex = Math.floor(Math.random() * segCount);
    const jitter = (Math.random() - 0.5) * segAngle * 0.7;
    const targetMod = (360 - (targetIndex * segAngle + segAngle / 2) + jitter + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;

    setSpinning(true);
    setRotation(rotation + MIN_EXTRA_TURNS * 360 + delta);

    // `busy` stays true through the whole hold + fade chain, so targetIndex
    // cannot be invalidated by edits before the delayed removal fires
    const winner = names[targetIndex];
    if (spinTimerRef.current !== null) window.clearTimeout(spinTimerRef.current);
    spinTimerRef.current = window.setTimeout(() => {
      spinTimerRef.current = null;
      recordWin(winner);
      if (removeTimerRef.current !== null) window.clearTimeout(removeTimerRef.current);
      removeTimerRef.current = window.setTimeout(() => {
        setSpinning(false);
        setRemovingIndex(targetIndex);
        removeTimerRef.current = window.setTimeout(() => {
          setText((prev) => removeNameLine(prev, targetIndex));
          setRemovingIndex(null);
          removeTimerRef.current = null;
        }, FADE_HOLD_MS);
      }, WINNER_HOLD_MS);
    }, SPIN_DURATION_MS + 50);
  }, [busy, rotation, names, recordWin]);

  const handleRemove = useCallback(
    (index: number) => {
      if (busy) return;
      setRemovingIndex(index);
      if (removeTimerRef.current !== null) window.clearTimeout(removeTimerRef.current);
      removeTimerRef.current = window.setTimeout(() => {
        setText((prev) => removeNameLine(prev, index));
        setRemovingIndex(null);
        removeTimerRef.current = null;
      }, FADE_HOLD_MS);
    },
    [busy],
  );

  return (
    <section className="flex md:flex-row flex-col md:items-start items-center gap-12 w-full md:justify-center">
      <NamesEditor text={text} onTextChange={setText} onReset={resetNames} disabled={busy} />
      <div className="flex flex-col items-center gap-12 order-first md:order-0 w-full max-w-md">
        <Wheel
          names={names}
          rotation={rotation}
          durationMs={SPIN_DURATION_MS}
          onSegmentClick={busy ? undefined : handleRemove}
          removingIndex={removingIndex}
          fadeMs={FADE_HOLD_MS}
        />
        {names.length === 0 && (
          <p className="text-muted text-sm">All spun! Add names or reset the list.</p>
        )}
        <Button onPress={spin} isDisabled={busy || names.length === 0} size="lg" variant="outline">
          Spin the Wheel
        </Button>
      </div>
      <ChampionsList champions={champions} onReset={resetChampions} disabled={busy} />
    </section>
  );
}
