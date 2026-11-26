import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";

const LENGTH = 6;

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  describedBy?: string;
}

/**
 * Six single-digit boxes (p7) backed by one string value. Handles typing,
 * backspace across boxes, arrow keys, and pasting / SMS-autofill of the full
 * code into any box.
 */
export function OtpInput({ value, onChange, invalid, disabled, autoFocus, describedBy }: OtpInputProps) {
  const { t } = useTranslation();
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  // Blanks are kept as spaces so clearing a middle box never shifts the
  // digits after it; the caller validates the trimmed value as /^\d{6}$/.
  const digits = Array.from({ length: LENGTH }, (_, i) => (value[i] ?? "").trim());
  const emit = (next: string[]) => onChange(next.map((c) => c || " ").join("").trimEnd());

  function focus(i: number) {
    refs.current[Math.max(0, Math.min(LENGTH - 1, i))]?.focus();
  }

  function setFrom(index: number, incoming: string) {
    const clean = incoming.replace(/\D/g, "");
    if (!clean) return;
    const next = digits.slice();
    for (let k = 0; k < clean.length && index + k < LENGTH; k++) next[index + k] = clean[k]!;
    emit(next);
    focus(Math.min(index + clean.length, LENGTH - 1));
  }

  function onKeyDown(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      e.preventDefault();
      const next = digits.slice();
      if (next[i]) {
        next[i] = "";
      } else if (i > 0) {
        next[i - 1] = "";
        focus(i - 1);
      }
      emit(next);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focus(i + 1);
    }
  }

  function onPaste(i: number, e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    setFrom(i, e.clipboardData.getData("text"));
  }

  return (
    <div className="fy-otp" role="group" aria-label={t("authUi.otp.group")} data-invalid={invalid}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className="fy-otp__cell"
          value={d}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={i === 0 ? LENGTH : 1}
          aria-label={t("authUi.otp.digit", { n: i + 1 })}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          disabled={disabled}
          autoFocus={autoFocus && i === 0}
          onChange={(e) => {
            const v = e.target.value;
            if (v === "") return;
            // The last typed char replaces the cell; a longer value (autofill) spreads.
            setFrom(i, v.length > 1 && i !== 0 ? v.slice(-1) : v);
          }}
          onKeyDown={(e) => onKeyDown(i, e)}
          onPaste={(e) => onPaste(i, e)}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  );
}
