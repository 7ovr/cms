"use client";
import { Select } from "@base-ui/react/select";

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
    <div>
      <Select.Root
        items={items}
        value={value}
        disabled={disabled}
        onValueChange={(next) => {
          if (typeof next === "string") onChange(next);
        }}
      >
        {visibleLabel && <Select.Label className="cms-choice-label">{label}</Select.Label>}
        <Select.Trigger aria-label={label} className="cms-choice-trigger">
          <Select.Value />
          <span aria-hidden="true">▾</span>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner
            className="cms-choice-positioner"
            alignItemWithTrigger={false}
            sideOffset={4}
          >
            <Select.Popup className="cms-choice-popup">
              <Select.List>
                {items.map((item) => (
                  <Select.Item key={item.value} value={item.value}>
                    <Select.ItemText>{item.label}</Select.ItemText>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}
