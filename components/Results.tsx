"use client";

import { useMemo, useState } from "react";

function classNames(...xs: Array<string | false | null | undefined>) {
  return xs.filter(Boolean).join(" ");
}

export function Results(props: { messages: string[] }) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const normalized = useMemo(
    () => props.messages.map((m) => m.trim()).filter(Boolean),
    [props.messages],
  );

  return (
    <section className="w-full">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-zinc-900">Results</h2>
          <p className="text-sm text-zinc-600">
            Click copy, paste, and tweak one line for best replies.
          </p>
        </div>
        <button
          type="button"
          className="hidden rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-900 shadow-sm transition hover:bg-zinc-50 sm:inline-flex"
          onClick={async () => {
            const all = normalized.join("\n\n");
            await navigator.clipboard.writeText(all);
            setCopiedIndex(-1);
            window.setTimeout(() => setCopiedIndex(null), 1200);
          }}
        >
          {copiedIndex === -1 ? "Copied all" : "Copy all"}
        </button>
      </div>

      <div className="grid gap-3">
        {normalized.map((message, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="whitespace-pre-wrap text-[15px] leading-6 text-zinc-900">
                {message}
              </p>
              <button
                type="button"
                className={classNames(
                  "shrink-0 rounded-xl border px-3 py-2 text-sm font-medium shadow-sm transition",
                  copiedIndex === idx
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50",
                )}
                onClick={async () => {
                  await navigator.clipboard.writeText(message);
                  setCopiedIndex(idx);
                  window.setTimeout(() => setCopiedIndex(null), 1200);
                }}
              >
                {copiedIndex === idx ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

