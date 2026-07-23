import { Button } from "@heroui/react";
import { useEffect, useState } from "react";
import type { Champion } from "./storage";

const formatWinDate = (at: number | null, todayKey: string) => {
  if (at === null) return "";
  const date = new Date(at);
  if (date.toDateString() === todayKey) {
    return `Today at ${date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false })}`;
  }
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

interface Props {
  champions: Champion[];
  onReset: () => void;
  disabled: boolean;
}

export default function ChampionsList({ champions, onReset, disabled }: Props) {
  const [todayKey, setTodayKey] = useState(() => new Date().toDateString());

  // roll "Today at …" entries over to plain dates at midnight
  useEffect(() => {
    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const id = window.setTimeout(
      () => setTodayKey(new Date().toDateString()),
      nextMidnight.getTime() - now.getTime() + 1000,
    );
    return () => window.clearTimeout(id);
  }, [todayKey]);

  return (
    <div className="flex flex-col gap-2 w-full max-w-xs">
      <div className="flex justify-between items-center gap-2">
        <h2 className="font-medium text-lg">Previous Champions</h2>
        <Button
          onPress={onReset}
          isDisabled={disabled || champions.length === 0}
          size="sm"
          variant="ghost"
        >
          Reset
        </Button>
      </div>
      {champions.length === 0 ? (
        <p className="text-muted text-sm">No results yet — spin the wheel.</p>
      ) : (
        <ul className="w-full max-h-96 overflow-y-auto text-sm">
          {champions.map(({ name, at }, i) => (
            <li
              key={`${i}-${name}`}
              className="flex justify-between items-baseline gap-2 py-1 border-b border-border last:border-b-0"
            >
              <span>{name}</span>
              <span className="text-muted">{formatWinDate(at, todayKey)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
