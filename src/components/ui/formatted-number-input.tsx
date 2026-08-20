"use client";

import { useRef, useState } from "react";
import { Input } from "./input";
import { cn } from "@/lib/utils";

function isDigit(ch: string) {
  return ch >= "0" && ch <= "9";
}

/** period-decimal raw value ("1234567.89") -> Indonesian display
 * ("1.234.567,89"). */
function toDisplay(raw: string): string {
  if (!raw) return "";
  const [intPart, decPart] = raw.split(".");
  const withDots = (intPart || "0").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return decPart !== undefined ? `${withDots},${decPart}` : withDots;
}

/** Whatever's currently in the field (mid-typing, with dots/comma already
 * applied) -> a clean period-decimal raw value. Typed "." is ignored (it's
 * reserved for the auto thousands separator); "," is the decimal mark. */
function sanitizeTyped(displayed: string): string {
  let v = displayed.replace(/\./g, "").replace(/[^0-9,]/g, "");
  const firstComma = v.indexOf(",");
  if (firstComma !== -1) {
    v = v.slice(0, firstComma + 1) + v.slice(firstComma + 1).replaceAll(",", "");
  }
  return v.replace(",", ".");
}

function digitsBeforeIndex(str: string, index: number) {
  let count = 0;
  for (let i = 0; i < index && i < str.length; i++) {
    if (isDigit(str[i])) count++;
  }
  return count;
}

function indexAfterDigitCount(str: string, n: number) {
  if (n <= 0) return 0;
  let count = 0;
  for (let i = 0; i < str.length; i++) {
    if (isDigit(str[i])) {
      count++;
      if (count === n) return i + 1;
    }
  }
  return str.length;
}

/** Plain-number input that keeps Indonesian-style thousands separators
 * ("1.234.567") live as you type, cursor included. The actual numeric value
 * (period-decimal) is submitted via a hidden input under `name`. */
export function FormattedNumberInput({
  name,
  defaultValue,
  placeholder,
  prefix,
  required,
  disabled,
  className,
}: {
  name: string;
  defaultValue?: number | string;
  placeholder?: string;
  prefix?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  const initial =
    defaultValue !== undefined && defaultValue !== null ? String(defaultValue) : "";
  const [raw, setRaw] = useState(initial);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="relative">
      {prefix && (
        <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-sm text-muted-foreground">
          {prefix}
        </span>
      )}
      <Input
        ref={inputRef}
        type="text"
        inputMode="decimal"
        value={toDisplay(raw)}
        onChange={(e) => {
          const el = e.target;
          const oldDisplay = el.value;
          const cursor = el.selectionStart ?? oldDisplay.length;
          const digitsBefore = digitsBeforeIndex(oldDisplay, cursor);

          const newRaw = sanitizeTyped(oldDisplay);
          const newDisplay = toDisplay(newRaw);
          const pos = indexAfterDigitCount(newDisplay, digitsBefore);

          // Set the DOM value + caret synchronously so the cursor lands in
          // the right spot before React's re-render (which will apply the
          // same string and leave the caret alone).
          el.value = newDisplay;
          el.setSelectionRange(pos, pos);
          setRaw(newRaw);
        }}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        className={cn(prefix && "pl-9", className)}
      />
      <input type="hidden" name={name} value={raw} />
    </div>
  );
}
