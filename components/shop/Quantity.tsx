"use client";
import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

export function Quantity({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  const t = useTranslations("shop");
  const [blank, setBlank] = useState(false);
  return (
    <div className="flex w-fit items-center rounded-full border border-stone-300 dark:border-stone-600">
      <button
        type="button"
        aria-label={t("decrease")}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        className="p-3 disabled:opacity-30"
      >
        <Minus size={16} />
      </button>
      <input
        aria-label={t("quantity")}
        className="w-14 bg-transparent py-2 text-center tabular-nums"
        inputMode="numeric"
        pattern="[0-9]*"
        value={blank ? "" : value}
        onBlur={() => {
          if (blank) {
            setBlank(false);
            onChange(1);
          }
        }}
        onChange={(e) => {
          if (!/^\d*$/.test(e.target.value)) return;
          const next = Math.min(100000, Number(e.target.value));
          setBlank(!next);
          if (next) onChange(next);
        }}
      />
      <button
        type="button"
        aria-label={t("increase")}
        disabled={value >= 100000}
        onClick={() => onChange(value + 1)}
        className="p-3 disabled:opacity-30"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
