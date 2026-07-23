import { Button, Label, TextArea, TextField } from "@heroui/react";
import { DEFAULT_TEXT } from "./names";

interface Props {
  text: string;
  onTextChange: (text: string) => void;
  onReset: () => void;
  disabled: boolean;
}

export default function NamesEditor({ text, onTextChange, onReset, disabled }: Props) {
  return (
    <TextField
      value={text}
      onChange={onTextChange}
      isDisabled={disabled}
      className="flex flex-col gap-2 w-full max-w-xs"
    >
      <div className="flex justify-between items-center gap-2">
        <Label className="font-display text-lg">Team Members</Label>
        <Button
          onPress={onReset}
          isDisabled={disabled || text === DEFAULT_TEXT}
          size="sm"
          variant="ghost"
        >
          Reset
        </Button>
      </div>
      <TextArea rows={10} />
    </TextField>
  );
}
