"use client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";

interface ChoiceFieldProps {
  label: string;
  visibleLabel?: boolean;
  disabled?: boolean;
  value: string;
  choices: readonly string[];
  onChange: (value: string) => void;
}

export function ChoiceField({
  label,
  visibleLabel,
  disabled,
  value,
  choices,
  onChange,
}: ChoiceFieldProps) {
  const items = choices.map((value) => ({ value, label: value || "Shared fields" }));
  return (
    <Select
      items={items}
      value={value}
      disabled={disabled}
      onValueChange={(next) => {
        if (typeof next === "string") onChange(next);
      }}
    >
      {visibleLabel && <SelectLabel className="cms-choice-label">{label}</SelectLabel>}
      <SelectTrigger aria-label={label} className="cms-choice-trigger">
        <SelectValue />
        <span aria-hidden="true">▾</span>
      </SelectTrigger>
      <SelectContent className="cms-choice-popup">
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
